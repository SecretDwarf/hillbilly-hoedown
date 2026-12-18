# First full demo: 65-hour run ledger

Window: 2026-12-18 16:52 to 2026-12-21 09:52 Mountain.
Queue: [1,904 one-pass tickets](hillbilly-hoedown-full-demo-one-pass.txt).
Target: 30 accepted per hour, not an automatic pass rate. No edits to main or public deployment.

Statuses: claimed (owner and lease expiry), staged (candidate verified but not integrated), accepted (integrated and verified), blocked (why and what unlocks it). A test or existing implementation can be adopted only with evidence for that exact pass line. Child and parent IDs are not both counted.

At each wake read this ledger and the current integration HEAD. Claim nonoverlapping unblocked work only. Use a short lease and exact paths. Read back GitHub blob SHA before updating; if another writer wins, re-read and only apply nonconflicting changes. No force push. Record evidence and preserve every prior entry. Stop new work at deadline; the final report reads the verified ledger, not estimates.

| Ticket | Status | Owner / lease until UTC | Candidate or integrated SHA | Evidence or blocker |
| --- | --- | --- | --- | --- |
