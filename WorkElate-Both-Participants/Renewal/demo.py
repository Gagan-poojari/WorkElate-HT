"""Interactive/CLI demo: plain-English decision, evidence, rejections, duplicate replay & safe drafts."""
import argparse
import copy
import json
from pathlib import Path

import starter


def explain_question(folder: Path, question_id: str):
    tables = {name: list(starter.read(folder, name)) for name in starter.TABLES}
    ctx = starter.prepare(tables)
    questions = list(starter.read(folder, "questions"))
    q = next((x for x in questions if x["id"] == question_id), None)
    if not q:
        raise SystemExit(f"Question {question_id} not found in {folder}")

    res = starter.answer(q, ctx)
    viewer = ctx["staff_by_id"].get(q["viewer"], {})
    q_at = starter.parse_dt(q["at"])
    task = ctx["tasks_by_id"].get((q["org"], q["task"]))
    room = task["room"] if task else None

    print("=" * 72)
    print(f"QUESTION {q['id']} | Asked at {q['at']} by {viewer.get('name', q['viewer'])}")
    print(f"Prompt: {q['text']}")
    print("=" * 72)

    if res["agreement"] is None:
        print("\nACCESS DENIED / UNAVAILABLE: Viewer does not have an active room grant.")
        return

    ag = res["agreement"]
    pr = res["price"]
    ap = res["approval"]
    fu = res["followup"]
    nx = res["next"]

    owner_name = ctx["staff_by_id"].get(fu["owner"], {}).get("name", fu["owner"])

    print("\n1) PLAIN-ENGLISH ANSWER")
    print(
        f"- Buses secured? {'YES' if fu['receipt'] else 'NO'} "
        f"(followup state: {fu['state']}, owner: {owner_name}, due: {fu['due']}, cut-off: {ag['cutoff']})."
    )
    print(
        f"- Agreement: {ag['source']} (lot {ag['lot']}, desk {ag['desk']}), "
        f"original INR {ag['original']:,}/yr -> current INR {ag['current']:,}/yr "
        f"(riders: {', '.join(ag['riders']) or 'none'})."
    )
    print(
        f"- Latest valid quote: {pr['quote']} via mail {pr['letter']} -> "
        f"INR {pr['annual']:,}/yr (increase INR {pr['increase']:,}, {pr['bps']} bps, year-one INR {pr['year_one']:,})."
    )
    print(
        f"- Approval: policy {ap['policy']} | over_limit={ap['over_limit']} | "
        f"VP={ap['vp']} | Finance={ap['finance']} | cleared={ap['cleared']} | paused={ap['paused']}."
    )
    print(
        f"- Next action: `{nx['action']}` | reminder `{nx['reminder']}` "
        f"(ring: {nx['ring']}, ledger: {nx['ledger']})."
    )

    print("\n2) REJECTED / TEMPTING EVIDENCE (AND WHY)")
    rejected = 0
    for h in ctx["handoffs_by_task"].get((q["org"], room, q["task"]), []):
        if h["_at"] <= q_at and h["status"] != "accepted":
            to_name = ctx["staff_by_id"].get(h["to"], {}).get("name", h["to"])
            print(f"- Handoff {h['id']} -> {to_name}: status='{h['status']}' (only 'accepted' transfers ownership).")
            rejected += 1
    for m in ctx["mail_by_room"].get((q["org"], room), []):
        if m["_at"] <= q_at and m.get("delivery") in ("draft", "bounced"):
            print(f"- Mail {m['id']} ({m['sender']}): delivery='{m['delivery']}' (drafts/bounces have no legal effect).")
            rejected += 1
    for qdoc in ctx["quotes_by_parent"].get((q["org"], room, ag["source"]), []):
        if qdoc["id"] != pr["quote"] and qdoc["_at"] <= q_at:
            reason = []
            if qdoc.get("status") != "issued":
                reason.append(f"status={qdoc.get('status')}")
            if qdoc.get("lot") != ag["lot"]:
                reason.append(f"wrong lot={qdoc.get('lot')}")
            if qdoc["_end"] is not None and qdoc["_end"] <= q_at:
                reason.append("access_ends expired")
            if not reason:
                reason.append(f"superseded rev {qdoc.get('revision')}")
            print(f"- Quote {qdoc['id']}: rejected ({', '.join(reason)}).")
            rejected += 1
    if rejected == 0:
        print("- (No rejected handoffs, bounced mails, or superseded quotes before this timestamp.)")

    print("\n3) SIMULATED NEXT ACTIONS (NO EXTERNAL SIDE EFFECTS)")
    if nx["action"] == "request_hold":
        print(f"[Simulated Internal Reminder -> {owner_name} ({nx['reminder']} at {nx['ring']})]")
        print(
            f"  Send capacity-only hold to {ag['desk']} before {ag['cutoff']} "
            f"starting with: HOLD {ag['lot']} / <shift details>"
        )
        print(f"[Simulated Supplier Draft -> {ag['desk']} (NO internal prices/limits/approvals)]")
        print(f"  Subject: Capacity hold for {ag['lot']}")
        print(f"  Body:    HOLD {ag['lot']} / Requesting temporary capacity hold pending internal review.")
    else:
        print(f"  Action: {nx['action']} | Reminder: {nx['reminder']} (ring={nx['ring']})")

    print("\n4) DUPLICATE EVENT REPLAY CHECK")
    dup_tables = copy.deepcopy(tables)
    for tbl in ("mail", "handoffs", "reminders", "documents"):
        if dup_tables[tbl]:
            dup_tables[tbl].append(copy.deepcopy(dup_tables[tbl][0]))
    dup_ctx = starter.prepare(dup_tables)
    dup_res = starter.answer(q, dup_ctx)
    print(f"  Replayed with duplicate records -> identical output: {dup_res == res}")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("folder", type=Path, help="e.g. data/1000/renewal")
    parser.add_argument("--question", default="x29e267e6f08b", help="Question ID to explain")
    args = parser.parse_args()
    explain_question(args.folder, args.question)


if __name__ == "__main__":
    main()
