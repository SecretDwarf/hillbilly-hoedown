# Windows candidate smoke replay

**Ticket:** P10.01  
**Candidate commit:** `8a0646e8f4303c64374a60dc27b787a5cdf453f3`  
**Verified runtime:** Windows PowerShell, Node.js v26.13.0.

Run the block below from the Hoedown repository in PowerShell after fetching the
playtest branch if this commit is not already available. It creates a separate
detached checkout and leaves the current working checkout unchanged. Tests may bind
localhost; they do not need a public listener or a physical phone.

```powershell
$sha='8a0646e8f4303c64374a60dc27b787a5cdf453f3'
$worktree=Join-Path ([IO.Path]::GetTempPath()) ('hoedown-smoke-'+[guid]::NewGuid().ToString('N'))
git worktree add --detach $worktree $sha
if($LASTEXITCODE -ne 0){throw 'Cannot create the candidate checkout.'}
Push-Location -LiteralPath $worktree
try {
    if((git rev-parse HEAD).Trim() -ne $sha){throw 'Unexpected build revision.'}
    node --version
    $tests=@(Get-ChildItem -LiteralPath '.\tests' -Filter '*.test.mjs' | ForEach-Object FullName)
    node --test --test-reporter=tap @tests tools/demo-roster/board.test.mjs tools/goose-cam-lan/room.test.mjs dist/art-prototype/course-workshop/model.test.mjs
    if($LASTEXITCODE -ne 0){throw 'Smoke suite failed.'}
} finally { Pop-Location }
```

Observed on replay: **228 tests, 228 passed, 0 failed**. A different revision is not
the same replay; check the printed SHA before comparing results.
