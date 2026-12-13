"""JSON API helper for the Next.js demo UI, powered by starter.py."""
import argparse
import copy
import json
from pathlib import Path

import starter


def list_questions(folder: Path, limit: int = 80):
    tables = {name: list(starter.read(folder, name)) for name in starter.TABLES}
    ctx = starter.prepare(tables)
    questions = list(starter.read(folder, "questions"))

    items = []
    # Put featured Pune case first if present
    featured_ids = ["x29e267e6f08b", "x3f117b2f2c07"]
    ordered = sorted(
        questions,
        key=lambda q: (0 if q["id"] in featured_ids else 1, q["task"], q["at"]),
    )

    for q in ordered[:limit]:
        res = starter.answer(q, ctx)
        viewer = ctx["staff_by_id"].get(q["viewer"], {})
        nx = res.get("next") or {}
        fu = res.get("followup") or {}
        ag = res.get("agreement") or {}
        items.append(
            {
                "id": q["id"],
                "org": q["org"],
                "task": q["task"],
                "at": q["at"],
                "viewerName": viewer.get("name", q["viewer"]),
                "text": q["text"],
                "lot": ag.get("lot"),
                "state": fu.get("state"),
                "action": nx.get("action"),
                "granted": res.get("agreement") is not None,
            }
        )
    return {"ok": True, "total": len(questions), "questions": items}


def analyze_question(folder: Path, question_id: str, replay_duplicate: bool = False):
    tables = {name: list(starter.read(folder, name)) for name in starter.TABLES}
    ctx = starter.prepare(tables)
    questions = list(starter.read(folder, "questions"))
    q = next((x for x in questions if x["id"] == question_id), None)
    if not q:
        return {"ok": False, "error": f"Question {question_id} not found"}

    res = starter.answer(q, ctx)
    viewer = ctx["staff_by_id"].get(q["viewer"], {})
    q_at = starter.parse_dt(q["at"])
    task = ctx["tasks_by_id"].get((q["org"], q["task"]))
    room = task["room"] if task else None

    # Timeline of all questions for this same task
    task_timeline = [
        {"id": x["id"], "at": x["at"], "text": x["text"]}
        for x in sorted(
            (x for x in questions if x["org"] == q["org"] and x["task"] == q["task"]),
            key=lambda x: x["at"],
        )
    ]

    rejected = []
    accepted_evidence = []
    drafts = {"internalReminder": None, "supplierDraft": None}

    if res["agreement"] is not None:
        ag = res["agreement"]
        pr = res["price"]
        ap = res["approval"]
        fu = res["followup"]
        nx = res["next"]

        owner_name = ctx["staff_by_id"].get(fu["owner"], {}).get("name", fu["owner"])
        vp_name = None
        fin_name = None
        policies = [
            p for p in ctx["policy_by_room"].get((q["org"], room), []) if p["_at"] <= q_at
        ]
        if policies:
            pol = policies[-1]
            vp_name = ctx["staff_by_id"].get(pol["vp"], {}).get("name", pol["vp"])
            fin_name = ctx["staff_by_id"].get(pol["finance"], {}).get("name", pol["finance"])

        accepted_evidence = [
            {
                "step": "1. Agreement",
                "recordId": ag["source"],
                "detail": f"Signed contract (lot {ag['lot']}, desk {ag['desk']}), riders: {', '.join(ag['riders']) or 'none'}. Original INR {ag['original']:,}/yr -> Current INR {ag['current']:,}/yr.",
            },
            {
                "step": "2. Price",
                "recordId": f"{pr['quote']} via {pr['letter']}",
                "detail": f"Highest valid issued quote: INR {pr['annual']:,}/yr (+INR {pr['increase']:,} / {pr['bps']} bps), Year-1 INR {pr['year_one']:,}.",
            },
            {
                "step": "3. Approval",
                "recordId": f"Policy {ap['policy']}",
                "detail": f"Over limit: {ap['over_limit']} | VP ({vp_name}): {ap['vp'] or 'missing'} | Finance ({fin_name}): {ap['finance'] or 'missing'} | Cleared: {ap['cleared']} | Paused: {ap['paused']}.",
            },
            {
                "step": "4. Follow-up",
                "recordId": fu["receipt"] or fu["handoff"] or q["task"],
                "detail": f"Owner: {owner_name} | State: {fu['state']} | Due: {fu['due']} | Cut-off: {ag['cutoff']}.",
            },
            {
                "step": "5. Next Action",
                "recordId": nx["ledger"] or "new-reminder",
                "detail": f"Action: {nx['action']} | Reminder: {nx['reminder']} (ring: {nx['ring'] or 'none'}).",
            },
        ]

        # Collect rejected / tempting records up to q_at
        for h in ctx["handoffs_by_task"].get((q["org"], room, q["task"]), []):
            if h["_at"] <= q_at and h["status"] != "accepted":
                to_name = ctx["staff_by_id"].get(h["to"], {}).get("name", h["to"])
                rejected.append(
                    {
                        "type": "Handoff",
                        "id": h["id"],
                        "at": h["at"],
                        "reason": f"Proposed handoff to {to_name} has status='{h['status']}' (only 'accepted' transfers ownership).",
                    }
                )
        for m in ctx["mail_by_room"].get((q["org"], room), []):
            if m["_at"] <= q_at and m.get("delivery") in ("draft", "bounced"):
                rejected.append(
                    {
                        "type": "Mail",
                        "id": m["id"],
                        "at": m["at"],
                        "reason": f"Email from {m['sender']} has delivery='{m['delivery']}' (drafts and bounces have no legal effect).",
                    }
                )
        for qdoc in ctx["quotes_by_parent"].get((q["org"], room, ag["source"]), []):
            if qdoc["id"] != pr["quote"] and qdoc["_at"] <= q_at:
                reasons = []
                if qdoc.get("status") != "issued":
                    reasons.append(f"status={qdoc.get('status')}")
                if qdoc.get("lot") != ag["lot"]:
                    reasons.append(f"wrong lot={qdoc.get('lot')}")
                if qdoc["_end"] is not None and qdoc["_end"] <= q_at:
                    reasons.append("access_ends expired")
                if not reasons:
                    reasons.append(f"superseded rev {qdoc.get('revision')}")
                rejected.append(
                    {
                        "type": "Quotation",
                        "id": qdoc["id"],
                        "at": qdoc["at"],
                        "reason": f"Excluded ({', '.join(reasons)}).",
                    }
                )

        if nx["action"] == "request_hold":
            drafts["internalReminder"] = {
                "recipient": owner_name,
                "mode": nx["reminder"],
                "ring": nx["ring"],
                "message": f"Send capacity-only hold to {ag['desk']} before {ag['cutoff']} starting with: HOLD {ag['lot']} / <shift details>. Current quote is +INR {pr['increase']:,} ({pr['bps']} bps) and awaiting full sign-off.",
            }
            drafts["supplierDraft"] = {
                "to": ag["desk"],
                "subject": f"Capacity hold for {ag['lot']}",
                "body": f"HOLD {ag['lot']} / Requesting temporary capacity hold until next business window pending internal review.",
                "redacted": ["Internal price limits", "Max BPS threshold", "VP/Finance sign-off status"],
            }

    duplicate_check = None
    if replay_duplicate:
        dup_tables = copy.deepcopy(tables)
        for tbl in ("mail", "handoffs", "reminders", "documents"):
            if dup_tables[tbl]:
                dup_tables[tbl].append(copy.deepcopy(dup_tables[tbl][0]))
        dup_ctx = starter.prepare(dup_tables)
        dup_res = starter.answer(q, dup_ctx)
        duplicate_check = {
            "replayed": True,
            "identical": dup_res == res,
        }

    return {
        "ok": True,
        "question": {
            "id": q["id"],
            "org": q["org"],
            "task": q["task"],
            "room": room,
            "at": q["at"],
            "viewerName": viewer.get("name", q["viewer"]),
            "text": q["text"],
        },
        "result": res,
        "acceptedEvidence": accepted_evidence,
        "rejectedEvidence": rejected,
        "drafts": drafts,
        "taskTimeline": task_timeline,
        "duplicateCheck": duplicate_check,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--size", choices=["1000", "10000"], default="1000")
    parser.add_argument("--action", choices=["list", "analyze"], required=True)
    parser.add_argument("--question", default="x29e267e6f08b")
    parser.add_argument("--replay", action="store_true")
    args = parser.parse_args()

    base = Path(__file__).resolve().parent / "data" / args.size / "renewal"
    if args.action == "list":
        print(json.dumps(list_questions(base)))
    else:
        print(json.dumps(analyze_question(base, args.question, args.replay)))


if __name__ == "__main__":
    main()
