---
description: Scan the working tree / diff for anything resembling an API key or secret
---

This is a BYOK tool — no secret should ever be committed. Before committing, scan for accidentally
included secrets and report findings.

1. Grep the working tree and the staged diff (exclude `node_modules`, `dist`, `dev-dist`) for
   key-like patterns: long base64/hex tokens, `APCA-`, `Authorization`, `Bearer `, `api_key`,
   `secret`, `token=`, and Trading212/Alpaca key shapes.
2. Confirm `.env`, `.env.local`, and `.claude/settings.local.json` are gitignored and untracked
   (`git status --ignored`, `git ls-files`).
3. Report any matches with file + line. If nothing is found, say so explicitly. Treat any real hit
   as blocking until cleared.
