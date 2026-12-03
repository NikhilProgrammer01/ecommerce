# .phoneship

- `active-plan` — the path of the approved plan for the current task. The agent writes it after green flag #1, and the lock hook reads it.
- `lint-baseline.txt` — the lint warning count that new work may not exceed. CI creates it the first time.
