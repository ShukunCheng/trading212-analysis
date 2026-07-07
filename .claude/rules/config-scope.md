# Rule: repo-only Claude Code configuration

All Claude Code configuration for this project lives **inside the repository**. Never create or
modify anything in the user/global scope.

- Allowed: `./CLAUDE.md`, `./.claude/**`, `./.mcp.json`, nested per-directory `CLAUDE.md` files.
- Forbidden: `~/.claude/CLAUDE.md`, `~/.claude/settings.json`, `~/.claude/skills/`, `~/.claude.json`,
  or anything else under `~/.claude/`.
- A convention that would normally go to global/user memory goes in `./CLAUDE.md` instead.
- Auto-memory is disabled via `CLAUDE_CODE_DISABLE_AUTO_MEMORY=1` in `.claude/settings.json`,
  because it would write under `~/.claude/projects/…` (outside the repo).
- `.claude/settings.json` is committed (shared). `.claude/settings.local.json` is personal and is
  gitignored — keep machine-specific overrides there.
