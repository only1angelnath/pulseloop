# Working with Claude

Claude does not remember the repo on its own. At the start of a session, share docs/HANDOFF.md, this
file and a code dump.

## Code dump
```bash
cd ~/pulseloop && git ls-files | grep -vE 'lock|\.gitkeep' | while read -r f; do echo "=== $f"; cat "$f"; done > ~/pulseloop-dump.txt
```
Check the file for secrets before sharing it.

## Rules for Claude
- Read the current code before writing any.
- Deliver bug fixes as corrected files, without a long explanation first.
- Check syntax and imports before delivering code.
- State the destination path of every delivered file, in a table.
- Write files with special characters using `python3 << 'PYEOF'`, not bash heredocs into files.
- Give terminal commands one at a time, with checkpoints between major steps.
- Update docs/HANDOFF.md at the end of the session.

## Never share
Recovery phrases, private keys, passwords, access tokens.

## Context to keep in mind
Both of us are new to Go and Gno. Explain Gno-specific behaviour when it matters.
