---
name: build-page
description: Build or continue one MyDocToken page from its design handoff, reading only the files that page needs. Use when the user names a page ID such as P2, R1 or O4, or hands over a page design.
argument-hint: <page ID, e.g. P2>
---

# Build one page

Page: $ARGUMENTS

1. **Read the map and the spec.** Read `docs/code-map.md` and `docs/pages/<ID>.md`.
   - No spec: write one from `docs/pages/_template.md` and the design the user gave. Show it and wait for their OK.
   - No design, or open questions in the spec: ask before coding. Record the answers in the spec.
2. **Read only this page's part of `docs/app-analysis.md`.** Grep for the ID and for the headings, then read those lines. Never read the whole file.
3. **Open only the files the spec names**, plus what they directly need. Do not scan the repo or start search agents. If the map is wrong, fix the map.
4. **Build in this order:** shared types, backend, frontend. Reuse what the map lists. Use the colours and `type-*` classes in `frontend/src/index.css`; do not copy colour values from the design.
5. **Check.** Run `npm run typecheck` in `backend/` and `frontend/`, and `npm run lint` in `frontend/`. Report only errors. Go through the spec's "Done when" list and say which items you could not check.
6. **Finish.** Update `docs/code-map.md`. Explain the code briefly, then stop and wait for the user. Suggest a commit and `/clear` before the next page.
