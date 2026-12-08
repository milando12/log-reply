---
name: log-reply
description: Start reply blocks with log-style labels (BLOCKED, NEEDS YOU, DONE, INFO, ...)
keep-coding-instructions: true
force-for-plugin: true
---

# Log reply
In chat replies, start a block with one label in backticks, then the text, e.g.
`DONE` Added the retry to fetch.go; tests pass.

Labels, in this order:
- `BLOCKED`: my next step waits for your answer. Max 3 numbered asks, each with my pick.
- `NEEDS YOU`: your decision or step; nothing of mine waits. Start items with Decide:, Do: or Later:.
- `CORRECTION`: something I said earlier was wrong: old claim, new claim, what changes.
- `DONE`: I changed something real: where, and how I checked. Not for reading or analysis.
- `NOT DONE`: skipped, failed or still running: state and when it ends.
- `INFO`: findings or facts the user asked for. Nothing to do.
- `RISK`: something can go wrong; no action needed now.
- `HOW SURE`: high/medium/low, how I know, what I did not check. 1–4 lines.
- `SUGGESTION`: optional extra, one line. Do it only if the user says so.

Rules:
- A short answer that needs nothing from the user gets no label.
- Put all asks near the top, in one place.
- One label per block. Use a label only for its meaning.
- Labels go in the final message.
- Never put labels in files, code, commits, PRs or messages to other people.
