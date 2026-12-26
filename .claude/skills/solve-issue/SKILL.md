---
name: solve-issue
description: >
  Pick up an already-filed GitHub issue in gcode-tpgen and work it through: fetch the
  issue, sync `main`, create a branch named after this repo's `<type>/issue-<n>`
  convention, summarize the issue as working context, implement the fix (Biome, tests,
  fixtures, build). Use when the user says to work on, solve, fix, or pick up a specific
  issue number. Never commits, pushes, or opens a PR itself; it hands back a suggested
  commit message and PR title/body and leaves committing, pushing, and opening the PR to
  the user.
---

# Solving a filed issue

Second half of this repo's workflow: an issue already exists (see `investigate-issue`
for the first half); this works it through to a ready-to-commit fix.

Expects an issue number as input (e.g. `/solve-issue 12`). If none was given, ask.

## 1. Fetch the issue

```bash
gh issue view <n> --json number,title,body,labels,url
```

Read the body fully — it usually contains exact file:line links and, often, a
suggested fix already scoped out.

## 2. Sync and branch

- `git status` — if the working tree isn't clean, stop and ask before doing anything
  that could discard work.
- `git fetch origin main`
- Pick a branch type prefix (`fix/issue-<n>`, `feat/issue-<n>`, `chore/issue-<n>`,
  `docs/issue-<n>`): derive it from the issue title's conventional prefix (`feat:` /
  `feat(scope):` → `feat`, `fix:` → `fix`, …), falling back to labels (`bug` → `fix`,
  `enhancement` → `feat`, `documentation` → `docs`). Default to `fix` when genuinely unclear.
- `git switch --no-track -c <type>/issue-<n> origin/main`. Always use `--no-track`: a
  branch that tracks `origin/main` makes a plain `git push` land on `main`, which triggers
  a release and deploy. Afterwards, `git status -sb` must show no upstream.

## 3. Hand off with context, then implement

Summarize for the work ahead: the issue's core claim, the exact files/lines it points
at, and any suggested fix already in the body. Then implement it:

- Follow CLAUDE.md (new-mode checklist, generator parity, fixtures).
- To regenerate a fixture: call `generateGcode` with the exact arguments from its test
  case, write the result to `src/lib/gcode/__tests__/fixtures/<name>.gcode`, then run
  that test file to confirm it passes.
- If the change adds or changes behavior a user sees, update the mode's text in
  `src/components/mode-description.tsx` and the README if it's mentioned there.
- Format only the touched files with `npx biome check --write <paths>` (`npm run check`
  rewrites the whole repo), then run `npm run lint`, `npm test`, and `npm run build`
  (static export) before calling it done.

## 4. When the fix is ready

Do not run `git commit`, `git push`, or `gh pr create` — the user commits and pushes
themselves. Stop once the code (and tests) are ready, and hand back a suggestion:

- A commit message following this repo's convention: `type(scope): description`
  (semantic-release, see `.releaserc.json`: `feat:` → minor, `fix:` / `perf:` → patch,
  breaking change → major; other types such as `refactor:`, `test:`, `docs:`, `chore:`
  trigger no release).
- A PR title/body suggestion for when they do push: title reusing the same convention,
  body including `closes #<n>`. PRs target `main`.
