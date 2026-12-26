---
name: investigate-issue
description: >
  Investigate a suspected bug or gap in the gcode-tpgen codebase and file a GitHub issue
  for it, in this repo's issue format (Context/Impact/Suggested fix, code links to
  specific lines on `main`, labels from the existing label set). Use when the user
  reports something broken, asks to "look into" or "investigate" a problem, or wants a
  finding or feature idea turned into a tracked issue. Investigation and filing only — it
  does not fix the code; use solve-issue to pick up work on an already-filed issue.
---

# Investigating and filing an issue

This repo's workflow is: investigate first, file a GitHub issue, then a separate pass
(see `solve-issue`) checks out a branch and fixes it. Stay in investigate-only mode
here — don't edit code, don't open a PR.

## 1. Investigate

- Trace the actual root cause by reading the code, not by guessing from the symptom.
  Note exact file paths and line ranges as you go.
- Identify which layer is affected: a generator under `src/lib/gcode/generators/`, the
  header/dispatch in `src/lib/gcode/index.ts`, the G-code parser/preview, `src/lib/modes.ts`,
  or the UI components (`toolpage.tsx`, `mode-params.tsx`, …).
- For generator behavior, say whether it's a porting bug or inherited from the original
  [vector76/gcode_tpgen](https://github.com/vector76/gcode_tpgen).
- If you're not confident you've found the real cause, say so in the issue rather than
  presenting a guess as settled fact.

## 2. Draft the issue, matching existing conventions

Skim a couple of recent issues for tone/format before drafting:
`gh issue list --limit 10 --state all`, then `gh issue view <n>` on one or two.

**Title:** conventional-commit style, as recent issues use, e.g.
`feat(surfacing): add zig-zag (bidirectional) toolpath option` or
`fix(ruler): ...`.

**Body**, in Markdown, using only the sections that actually apply:

- `## Context` or `## Description` — what's wrong and why. Link the exact lines with a
  permalink: `https://github.com/<owner>/<repo>/blob/main/<path>#L<start>-L<end>` (get
  owner/repo from `gh repo view --json nameWithOwner` rather than hardcoding it), plus the
  relevant snippet in a fenced code block.
- `## Impact` — the concrete, triggerable consequence (e.g. wrong G-code on the machine,
  broken preview), not just "this seems wrong".
- `## Suggested fix` or `## Proposed fix` — a concrete direction, if you have one worth
  proposing; omit the section entirely if you don't. For a new mode, list the places from
  CLAUDE.md's "Adding a new mode" checklist it will touch.
- `## Notes` / `## Related` — cross-links to related files/issues, or how the issue was
  found.

**Labels:** pick only from the repo's existing labels (`gh label list`), e.g. `bug`,
`enhancement`, `documentation`. Don't invent new ones, and never set `released` (the
release bot adds it). This is a personal repo, so there are no GitHub issue types;
`solve-issue` derives the branch prefix from the labels and title.

## 3. Confirm, then file

Show the user the drafted title, body, and labels before creating anything — filing a
GitHub issue is a visible, shared action, so it needs explicit confirmation first.

Once confirmed:

```bash
gh issue create --title "..." --body "$(cat <<'BODY'
...
BODY
)" --label "..."
```

Report back the issue number/URL that `gh issue create` returns.
