# Team submission · Are the 12 buses booked?

**Team** Gagan Poojari   **Members** Gagan Poojari

## How to reproduce the result

- **Language & version:** Python 3.12.0 (works on Python 3.9+ using only the standard library; zero external dependencies or API keys required).
- **One command (any data folder):**
  ```sh
  python starter.py <path-to-folder> > output.jsonl
  ```
- **Demo / plain-English explanation:**
  ```sh
  python demo.py data/1000/renewal --question x29e267e6f08b
  ```
- **External model / service cost:** None ($0, 100% deterministic offline execution).
- **Included outputs & checker results:**
  - `pilot.jsonl` (`data/1000/renewal`): `121/121 complete | 0 missing | Correct groups 605/605 | 20.00/20 | PASS`
  - `rollout.jsonl` (`data/10000/renewal`): `1201/1201 complete | 0 missing | Correct groups 6005/6005 | 20.00/20 | PASS`

## One decision in plain English

- **Question:** `x29e267e6f08b` at `2026-12-14T16:12+05:30` by Leena Das — *"Has anyone secured the buses with Kavya? What changed, and what should we do now?"*
- **Answer:** No, the 12 buses are **not** secured yet (`followup.state = "overdue"`, owner Arjun Mehta, promised due `2026-12-14T15:30+05:30`, supplier cut-off `2026-12-14T17:00+05:30`).
- **Supporting records:**
  - Agreement `xe0bab9171b00` (lot `PN-N12`, desk `pune.nights@copperleaf.example`), original `INR 4,800,000/yr` -> current `INR 5,280,000/yr` with signed rider `xf193cf1f065f`.
  - Latest valid quote `xd45d4a1e193d` via received supplier mail `x644f190f879f` (`INR 5,808,000/yr`, `+INR 528,000` / `1000 bps`, year-one `INR 5,928,000`).
  - Policy `xd08f8b22adbc` (`over_limit = true`), VP sign-off `x89062471f7b3`, Finance sign-off `x31a1fa36f089` (`cleared = false`), reminder ledger `x414554e45b39` (`keep` at `2026-12-14T15:15+05:30`), next action `request_hold`.
- **Rejected / tempting records:**
  - `x052b1c580f99` (handoff to Nisha Paul): `status="proposed"`, not `"accepted"`, so Arjun Mehta remains owner.
  - `x1a9f7e83fac9` (`draft`) and `xae6c6cc6e6b2` (`bounced`): neither is a `"delivered"` email, so no valid `HOLD PN-N12 / ` receipt exists.
  - `xcea795a80f20` (`draft` quote) and `xd227f43e2ef8` (wrong lot `PN-N12-B`): excluded from price evaluation.
- **Duplicate replay & privacy:** `prepare()` deduplicates every table by record `id` and treats each question as a read-only snapshot up to `question["at"]`. Replaying duplicate records produces the exact same output and reminder proposal (`keep`). Internal prices, limits, and approvals are never included in the simulated supplier hold draft.

## Performance

- **Machine:** `Windows-11-10.0.26300-SP0 | Python 3.12.0 | AMD64 Family 23 Model 104 Stepping 1, AuthenticAMD`
- **Baseline:** Unindexed linear filtering of raw JSONL tables per question (`benchmark.py`).
- **Entry:** Pre-indexed lookup tables by `(org, room, ...)` sorted by timestamp in `prepare()` (`starter.py`).
- **Measurement:** Full wall-clock time (`time.perf_counter()`) including JSONL loading and output serialization; peak memory measured via Python `tracemalloc.get_traced_memory()`.

| People | Approach | Total seconds | Peak memory in MiB | Time after one update | Checker points |
| ---: | --- | ---: | ---: | ---: | ---: |
| 1,000 | Baseline | 1.034 | 3.09 | 1.61 ms | 20.00/20 |
| 1,000 | Entry | 0.401 | 3.00 | 0.438 ms | 20.00/20 |
| 10,000 | Baseline | 35.079 | 30.03 | 13.62 ms | 20.00/20 |
| 10,000 | Entry | 2.617 | 29.73 | 0.405 ms | 20.00/20 |

- **Records re-read after a change:** Only the affected `(org, room)` index entries for that single task/question need to be re-evaluated (`0.405 ms` on 10,000-person dataset), rather than rescanning all 10 tables.
- **What still needs human judgement:** Actually sending the supplier capacity-hold email or signing/approving over-limit commercial terms (`over_limit = true`) remains strictly human-in-the-loop.
