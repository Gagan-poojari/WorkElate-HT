"""Optional Python 3.9+ starter. Add your logic to prepare() and answer()."""
import argparse
import json
import re
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from decimal import Decimal, ROUND_HALF_UP
from pathlib import Path

TABLES = [
    "access",
    "chat",
    "documents",
    "handoffs",
    "mail",
    "policy",
    "reminders",
    "signoffs",
    "staff",
    "tasks",
]
GROUPS = ["agreement", "price", "approval", "followup", "next"]

IST = timezone(timedelta(hours=5, minutes=30))

LOT_RE = re.compile(r"\bSchedule\s+([A-Za-z0-9_-]+)")
SUPPLIER_RE = re.compile(r"Only offers from\s+(\S+@\S+)\s+count")
DESK_CUTOFF_RE = re.compile(r"Write to\s+(\S+@\S+)\s+before\s+(\S+)\s+to keep")
LINE_RE = re.compile(r"^([^|\n]+?)\s*\|\s*INR\s*([\d,]+)\s*\|\s*(\w+)\s*$", re.MULTILINE)


def parse_dt(value: str) -> datetime:
    return datetime.fromisoformat(value)


def fmt_ist(dt: datetime) -> str:
    return dt.astimezone(IST).strftime("%Y-%m-%dT%H:%M+05:30")


def parse_lines(text: str) -> dict[str, int]:
    """Parse 'Label | INR amount | term' lines into annualized INR amounts."""
    totals: dict[str, int] = defaultdict(int)
    for label, raw_amt, term in LINE_RE.findall(text):
        amt = int(raw_amt.replace(",", ""))
        t = term.lower()
        if t == "month":
            amt *= 12
        totals[label.strip()] += amt
    return totals


def read(folder: Path, name: str):
    with (folder / f"{name}.jsonl").open(encoding="utf-8") as records:
        for line in records:
            if line.strip():
                yield json.loads(line)


def dedup_by_id(rows):
    seen = set()
    out = []
    for row in rows:
        rid = row.get("id")
        if rid is not None:
            if rid in seen:
                continue
            seen.add(rid)
        out.append(row)
    return out


def prepare(tables):
    tables = {name: dedup_by_id(rows) for name, rows in tables.items()}
    staff_by_id = {}
    staff_email_by_id = {}
    for row in tables["staff"]:
        staff_by_id[row["id"]] = row
        staff_email_by_id[row["id"]] = row["email"].lower()

    tasks_by_id = {}
    for row in tables["tasks"]:
        row["_at"] = parse_dt(row["at"])
        row["_due"] = parse_dt(row["due"])
        tasks_by_id[(row["org"], row["id"])] = row

    docs_by_id = {}
    amendments_by_parent = defaultdict(list)
    quotes_by_parent = defaultdict(list)
    for row in tables["documents"]:
        row["_at"] = parse_dt(row["at"])
        row["_eff"] = parse_dt(row["effective"]) if row.get("effective") else None
        row["_end"] = parse_dt(row["access_ends"]) if row.get("access_ends") else None
        docs_by_id[(row["org"], row["room"], row["id"])] = row
        if row.get("kind") == "amendment":
            amendments_by_parent[(row["org"], row["room"], row.get("parent"))].append(row)
        elif row.get("kind") == "quotation":
            quotes_by_parent[(row["org"], row["room"], row.get("parent"))].append(row)

    access_by_key = defaultdict(list)
    for row in tables["access"]:
        row["_at"] = parse_dt(row["at"])
        access_by_key[(row["org"], row["room"], row["viewer"])].append(row)
    for lst in access_by_key.values():
        lst.sort(key=lambda r: r["_at"])

    policy_by_room = defaultdict(list)
    for row in tables["policy"]:
        row["_at"] = parse_dt(row["at"])
        policy_by_room[(row["org"], row["room"])].append(row)
    for lst in policy_by_room.values():
        lst.sort(key=lambda r: r["_at"])

    signoffs_by_quote = defaultdict(list)
    for row in tables["signoffs"]:
        row["_at"] = parse_dt(row["at"])
        signoffs_by_quote[(row["org"], row["room"], row["quote"])].append(row)
    for lst in signoffs_by_quote.values():
        lst.sort(key=lambda r: r["_at"])

    chat_by_task = defaultdict(list)
    for row in tables["chat"]:
        row["_at"] = parse_dt(row["at"])
        chat_by_task[(row["org"], row["room"], row.get("link"))].append(row)
    for lst in chat_by_task.values():
        lst.sort(key=lambda r: r["_at"])

    handoffs_by_task = defaultdict(list)
    for row in tables["handoffs"]:
        row["_at"] = parse_dt(row["at"])
        handoffs_by_task[(row["org"], row["room"], row["task"])].append(row)
    for lst in handoffs_by_task.values():
        lst.sort(key=lambda r: r["_at"])

    mail_by_room = defaultdict(list)
    for row in tables["mail"]:
        row["_at"] = parse_dt(row["at"])
        mail_by_room[(row["org"], row["room"])].append(row)
    for lst in mail_by_room.values():
        lst.sort(key=lambda r: r["_at"])

    reminders_by_task = defaultdict(list)
    for row in tables["reminders"]:
        row["_at"] = parse_dt(row["at"])
        row["_due"] = parse_dt(row["due"])
        reminders_by_task[(row["org"], row["room"], row["task"])].append(row)
    for lst in reminders_by_task.values():
        lst.sort(key=lambda r: r["_at"])

    return {
        "staff_by_id": staff_by_id,
        "staff_email_by_id": staff_email_by_id,
        "tasks_by_id": tasks_by_id,
        "docs_by_id": docs_by_id,
        "amendments_by_parent": amendments_by_parent,
        "quotes_by_parent": quotes_by_parent,
        "access_by_key": access_by_key,
        "policy_by_room": policy_by_room,
        "signoffs_by_quote": signoffs_by_quote,
        "chat_by_task": chat_by_task,
        "handoffs_by_task": handoffs_by_task,
        "mail_by_room": mail_by_room,
        "reminders_by_task": reminders_by_task,
    }


def round_half_away(num: int, den: int) -> int:
    return int((Decimal(num) / Decimal(den)).quantize(Decimal("1"), rounding=ROUND_HALF_UP))


def answer(question, context):
    org = question["org"]
    viewer = question["viewer"]
    task_id = question["task"]
    q_at = parse_dt(question["at"])

    null_result = {g: None for g in GROUPS}

    task = context["tasks_by_id"].get((org, task_id))
    if not task or task["_at"] > q_at:
        return null_result

    room = task["room"]

    # Check viewer access
    access_rows = [
        r for r in context["access_by_key"].get((org, room, viewer), []) if r["_at"] <= q_at
    ]
    if not access_rows or access_rows[-1]["state"] != "grant":
        return null_result

    # 1. Agreement
    source_id = task["source"]
    contract = context["docs_by_id"].get((org, room, source_id))
    if not contract or contract["_at"] > q_at:
        return null_result

    text = contract["text"]
    lot_m = LOT_RE.search(text)
    sup_m = SUPPLIER_RE.search(text)
    dc_m = DESK_CUTOFF_RE.search(text)
    if not (lot_m and sup_m and dc_m):
        return null_result

    lot = lot_m.group(1)
    supplier_email = sup_m.group(1).lower()
    desk = dc_m.group(1)
    desk_lower = desk.lower()
    cutoff_dt = parse_dt(dc_m.group(2))

    contract_lines = parse_lines(text)
    original = contract_lines.get("Fleet", 0)

    # Amendments
    latest_by_series = {}
    for adm in context["amendments_by_parent"].get((org, room, source_id), []):
        if adm.get("status") != "signed":
            continue
        if adm["_at"] > q_at:
            continue
        if adm["_eff"] is None or adm["_eff"] > q_at:
            continue
        series = adm.get("series")
        prev = latest_by_series.get(series)
        if prev is None or adm["_at"] > prev["_at"]:
            latest_by_series[series] = adm

    riders = [adm["id"] for adm in latest_by_series.values()]
    current = original
    for adm in latest_by_series.values():
        lines = parse_lines(adm["text"])
        current += lines.get("Standby vehicles", 0)
        current -= lines.get("Service credit", 0)

    agreement = {
        "source": source_id,
        "riders": riders,
        "lot": lot,
        "desk": desk,
        "cutoff": fmt_ist(cutoff_dt),
        "original": original,
        "current": current,
    }

    # 2. Price
    room_mails = [
        m for m in context["mail_by_room"].get((org, room), []) if m["_at"] <= q_at
    ]
    received_supplier_mails = [
        m
        for m in room_mails
        if m.get("delivery") == "received" and m.get("sender", "").lower() == supplier_email
    ]

    eligible_quotes = {}
    for qdoc in context["quotes_by_parent"].get((org, room, source_id), []):
        if qdoc.get("status") != "issued":
            continue
        if qdoc.get("lot") != lot:
            continue
        if qdoc["_at"] > q_at:
            continue
        if qdoc["_eff"] is None or qdoc["_eff"] > q_at:
            continue
        if qdoc["_end"] is not None and qdoc["_end"] <= q_at:
            continue
        eligible_quotes[qdoc["id"]] = qdoc

    best_quote = None
    best_mail = None
    for m in received_supplier_mails:
        for fid in m.get("files") or []:
            qdoc = eligible_quotes.get(fid)
            if not qdoc:
                continue
            rev = qdoc.get("revision", 0)
            if best_quote is None:
                best_quote, best_mail = qdoc, m
            else:
                best_rev = best_quote.get("revision", 0)
                if rev > best_rev or (rev == best_rev and m["_at"] > best_mail["_at"]):
                    best_quote, best_mail = qdoc, m

    if best_quote is None or best_mail is None:
        return null_result

    qlines = parse_lines(best_quote["text"])
    annual = qlines.get("Fleet", 0) + qlines.get("Dispatch", 0)
    mobilisation = qlines.get("Mobilisation", 0)
    year_one = annual + mobilisation
    increase = annual - current
    bps = round_half_away(10000 * increase, current)

    price = {
        "quote": best_quote["id"],
        "letter": best_mail["id"],
        "annual": annual,
        "increase": increase,
        "bps": bps,
        "year_one": year_one,
    }

    # 3. Approval
    policies = [
        p for p in context["policy_by_room"].get((org, room), []) if p["_at"] <= q_at
    ]
    policy = policies[-1]
    over_limit = bps > policy["max_bps"] or year_one > policy["year_one_limit"]

    signoffs = [
        s
        for s in context["signoffs_by_quote"].get((org, room, best_quote["id"]), [])
        if s["_at"] <= q_at
    ]
    vp_vote = None
    fin_vote = None
    for s in signoffs:
        if s["by"] == policy["vp"]:
            vp_vote = s
        if s["by"] == policy["finance"]:
            fin_vote = s

    fin_ok = fin_vote is not None and fin_vote["decision"] == "cleared"
    if over_limit:
        vp_ok = vp_vote is not None and vp_vote["decision"] == "exception"
    else:
        vp_ok = vp_vote is not None and vp_vote["decision"] in ("approved", "exception")
    cleared = fin_ok and vp_ok

    vp_chats = [
        c
        for c in context["chat_by_task"].get((org, room, task_id), [])
        if c["_at"] <= q_at and c["writer"] == policy["vp"]
    ]
    latest_vp_chat = vp_chats[-1] if vp_chats else None
    paused = (
        latest_vp_chat is not None
        and latest_vp_chat["text"].startswith("Pause supplier contact")
    )

    approval = {
        "instruction": latest_vp_chat["id"] if latest_vp_chat else None,
        "paused": paused,
        "policy": policy["id"],
        "vp": vp_vote["id"] if vp_vote else None,
        "finance": fin_vote["id"] if fin_vote else None,
        "over_limit": over_limit,
        "cleared": cleared,
    }

    # 4. Followup
    accepted_handoffs = [
        h
        for h in context["handoffs_by_task"].get((org, room, task_id), [])
        if h["_at"] <= q_at and h["status"] == "accepted"
    ]
    latest_handoff = accepted_handoffs[-1] if accepted_handoffs else None
    owner = latest_handoff["to"] if latest_handoff else task["owner"]

    def owner_at(t: datetime) -> str:
        cur = task["owner"]
        for h in accepted_handoffs:
            if h["_at"] <= t:
                cur = h["to"]
            else:
                break
        return cur

    lead_email = context["staff_email_by_id"].get(viewer, "")
    hold_prefix = f"HOLD {lot} / "

    receipt_mail = None
    for m in room_mails:
        if m.get("delivery") != "delivered":
            continue
        if m["_at"] < task["_at"] or m["_at"] >= cutoff_dt:
            continue
        if m.get("to", "").lower() != desk_lower:
            continue
        if not m.get("body", "").startswith(hold_prefix):
            continue
        then_owner_email = context["staff_email_by_id"].get(owner_at(m["_at"]), "")
        sender_lower = m.get("sender", "").lower()
        if sender_lower == then_owner_email or sender_lower == lead_email:
            receipt_mail = m
            break

    due_dt = task["_due"]
    if receipt_mail is not None:
        state = "kept" if receipt_mail["_at"] <= due_dt else "late"
    elif q_at <= due_dt:
        state = "open"
    elif q_at < cutoff_dt:
        state = "overdue"
    else:
        state = "expired"

    followup = {
        "owner": owner,
        "handoff": latest_handoff["id"] if latest_handoff else None,
        "due": fmt_ist(due_dt),
        "state": state,
        "receipt": receipt_mail["id"] if receipt_mail else None,
    }

    # 5. Next
    if receipt_mail is not None:
        action = "closed"
    elif q_at >= cutoff_dt:
        action = "escalate"
    elif paused:
        action = "pause_contact"
    elif cleared:
        action = "review_price"
    else:
        action = "request_hold"

    task_reminders = [
        r
        for r in context["reminders_by_task"].get((org, room, task_id), [])
        if r["_at"] <= q_at
    ]
    latest_rem = task_reminders[-1] if task_reminders else None
    live_rem = latest_rem if (latest_rem and latest_rem["status"] == "open") else None

    if receipt_mail is not None or q_at >= cutoff_dt:
        ring = None
        reminder_action = "cancel" if live_rem is not None else "none"
    else:
        ring_dt = due_dt - timedelta(minutes=15)
        ring = fmt_ist(ring_dt)
        if live_rem is None:
            reminder_action = "create"
        elif live_rem["owner"] == owner and live_rem["_due"] == ring_dt:
            reminder_action = "keep"
        else:
            reminder_action = "replace"

    next_group = {
        "action": action,
        "reminder": reminder_action,
        "ring": ring,
        "ledger": latest_rem["id"] if latest_rem else None,
    }

    return {
        "agreement": agreement,
        "price": price,
        "approval": approval,
        "followup": followup,
        "next": next_group,
    }


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("folder", type=Path, help="Directory containing questions.jsonl")
    cli.add_argument("--inspect", action="store_true", help="List counts and exit")
    args = cli.parse_args()
    if args.inspect:
        for name in TABLES + ["questions"]:
            print(name, sum(1 for _ in read(args.folder, name)))
        print("Output fields", "q", *GROUPS)
        return
    context = prepare({name: list(read(args.folder, name)) for name in TABLES})
    for q in read(args.folder, "questions"):
        result = answer(q, context)
        print(json.dumps(dict(result, q=q["id"]), allow_nan=False))


if __name__ == "__main__":
    main()
