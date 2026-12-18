# First full demo: 65-hour run ledger

Window: 2026-12-18 16:52 to 2026-12-21 09:52 Mountain.
Queue: [1,904 one-pass tickets](hillbilly-hoedown-full-demo-one-pass.txt).
Target: 30 accepted per hour, not an automatic pass rate. No edits to main or public deployment.

Statuses: claimed (owner and lease expiry), staged (candidate verified but not integrated), accepted (integrated and verified), blocked (why and what unlocks it). A test or existing implementation can be adopted only with evidence for that exact pass line. Child and parent IDs are not both counted.

At each wake read this ledger and the current integration HEAD. Claim nonoverlapping unblocked work only. Use a short lease and exact paths. Read back GitHub blob SHA before updating; if another writer wins, re-read and only apply nonconflicting changes. No force push. Record evidence and preserve every prior entry. Stop new work at deadline; the final report reads the verified ledger, not estimates.

| Ticket | Status | Owner / lease until UTC | Candidate or integrated SHA | Evidence or blocker |
| --- | --- | --- | --- | --- |
| P01.01 | accepted | Harvey | 46af8f86 | `git merge-base --is-ancestor 84dcad4 HEAD` succeeded on clean cloud clone. |
| P01.02 | accepted | Harvey | 46af8f86 | Empty `git status --porcelain`; `git rev-parse HEAD` recorded 46af8f86befbed4b986c39f0cbc125fa954c3fdf. |
| P02.01 | accepted | Harvey | 46af8f86 | Node check found 44 ordered canonical IDs and 44 unique names in the parent book. Alias and directory checks are separate. |
| G24-LINK.03 | claimed | Creek candidate worker / 2026-12-19 00:25 UTC | 46af8f86 | Owns Creek pilot, home receipt seam and focused tests only. Related R09.03 reserved until candidate reconciliation; no land. |
| R09.03 | claimed | Creek candidate worker / 2026-12-19 00:25 UTC | 46af8f86 | Same candidate as G24-LINK.03; do not start overlapping work. Record each pass line separately. |
