"""Benchmark Baseline (unindexed scan) vs Entry (indexed) on 1,000 and 10,000."""
import json
import platform
import time
import tracemalloc
from pathlib import Path

import starter


def run_entry(folder: Path):
    tracemalloc.start()
    t0 = time.perf_counter()
    tables = {name: list(starter.read(folder, name)) for name in starter.TABLES}
    ctx = starter.prepare(tables)
    questions = list(starter.read(folder, "questions"))
    out = [
        json.dumps(dict(starter.answer(q, ctx), q=q["id"]), allow_nan=False)
        for q in questions
    ]
    total_s = time.perf_counter() - t0
    _, peak_bytes = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    # Measure single-question re-evaluation after one record update
    sample_q = questions[0]
    t1 = time.perf_counter()
    _ = json.dumps(dict(starter.answer(sample_q, ctx), q=sample_q["id"]), allow_nan=False)
    update_s = time.perf_counter() - t1

    return total_s, peak_bytes / (1024 * 1024), update_s, len(out)


def run_baseline(folder: Path):
    """Unindexed baseline: filters raw tables linearly per question."""
    tracemalloc.start()
    t0 = time.perf_counter()
    tables = {name: list(starter.read(folder, name)) for name in starter.TABLES}
    questions = list(starter.read(folder, "questions"))
    out = []
    for q in questions:
        org = q["org"]
        task_id = q["task"]
        task = next(
            (t for t in tables["tasks"] if t["org"] == org and t["id"] == task_id),
            None,
        )
        room = task["room"] if task else None
        # Simulate linear filtering of room records before answering
        scoped = {
            "staff": [r for r in tables["staff"] if r["org"] == org],
            "tasks": [task] if task else [],
            "access": [
                r for r in tables["access"] if r["org"] == org and r["room"] == room
            ],
            "documents": [
                r for r in tables["documents"] if r["org"] == org and r["room"] == room
            ],
            "policy": [
                r for r in tables["policy"] if r["org"] == org and r["room"] == room
            ],
            "signoffs": [
                r for r in tables["signoffs"] if r["org"] == org and r["room"] == room
            ],
            "chat": [r for r in tables["chat"] if r["org"] == org and r["room"] == room],
            "handoffs": [
                r for r in tables["handoffs"] if r["org"] == org and r["room"] == room
            ],
            "mail": [r for r in tables["mail"] if r["org"] == org and r["room"] == room],
            "reminders": [
                r for r in tables["reminders"] if r["org"] == org and r["room"] == room
            ],
        }
        ctx = starter.prepare(scoped)
        out.append(
            json.dumps(dict(starter.answer(q, ctx), q=q["id"]), allow_nan=False)
        )
    total_s = time.perf_counter() - t0
    _, peak_bytes = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    # Baseline update cost: re-runs linear scan for 1 question
    q0 = questions[0]
    t1 = time.perf_counter()
    org = q0["org"]
    task_id = q0["task"]
    task = next(
        (t for t in tables["tasks"] if t["org"] == org and t["id"] == task_id), None
    )
    room = task["room"] if task else None
    scoped = {
        "staff": [r for r in tables["staff"] if r["org"] == org],
        "tasks": [task] if task else [],
        "access": [r for r in tables["access"] if r["org"] == org and r["room"] == room],
        "documents": [
            r for r in tables["documents"] if r["org"] == org and r["room"] == room
        ],
        "policy": [r for r in tables["policy"] if r["org"] == org and r["room"] == room],
        "signoffs": [
            r for r in tables["signoffs"] if r["org"] == org and r["room"] == room
        ],
        "chat": [r for r in tables["chat"] if r["org"] == org and r["room"] == room],
        "handoffs": [
            r for r in tables["handoffs"] if r["org"] == org and r["room"] == room
        ],
        "mail": [r for r in tables["mail"] if r["org"] == org and r["room"] == room],
        "reminders": [
            r for r in tables["reminders"] if r["org"] == org and r["room"] == room
        ],
    }
    ctx0 = starter.prepare(scoped)
    _ = json.dumps(dict(starter.answer(q0, ctx0), q=q0["id"]), allow_nan=False)
    update_s = time.perf_counter() - t1

    return total_s, peak_bytes / (1024 * 1024), update_s, len(out)


def main():
    print(f"Machine: {platform.platform()} | Python {platform.python_version()} | {platform.processor()}")
    for size in ("1000", "10000"):
        folder = Path("data") / size / "renewal"
        b_s, b_mem, b_upd, n = run_baseline(folder)
        e_s, e_mem, e_upd, _ = run_entry(folder)
        print(
            f"[{size} | {n} questions] "
            f"Baseline: {b_s:.3f}s, {b_mem:.2f} MiB, upd {b_upd*1000:.2f} ms | "
            f"Entry: {e_s:.3f}s, {e_mem:.2f} MiB, upd {e_upd*1000:.3f} ms"
        )


if __name__ == "__main__":
    main()
