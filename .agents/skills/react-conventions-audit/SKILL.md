---
name: react-conventions-audit
description: 'Audit the CoReview SPA for adherence to the react-conventions skill, one finding at a time. Use when the user asks to audit, review, or do a once-over of the SPA (or part of it) for convention adherence, consistency, or drift.'
---

# React Conventions Audit

Review `apps/spa/src` against the current `react-conventions` skill. Conventions evolve during development, so read `.agents/skills/react-conventions/SKILL.md` fresh at the start of every audit and treat it as the only authority.

## Workflow

1. Read the conventions skill in full.
2. Scan the SPA using the checks below. Verify every candidate by reading the file; discard false positives before raising anything.
3. Group related violations of the same rule into one finding (e.g. all mis-indented files together).
4. For each finding, stop and ask the user before changing anything. State the rule, the affected files, the proposed fix, and any visible behavior or styling change. Offer Fix / Skip, plus alternative fixes when there is a real choice.
5. Apply approved fixes, verify (see below), then continue to the next finding. Do not batch questions ahead of fixes; later findings may depend on earlier answers.
6. If nothing is found, say so briefly.
7. Finish with a short summary of fixed and skipped findings, plus anything noticed that is not covered by a convention (mention it, don't count it as a violation).

## Checks

Use quick searches from `apps/spa/src` (Bash terminal; the repo uses `bun`, not `node`/`npm`/`npx`):

- **Indentation:** files whose minimum indentation is 4 spaces, and JSX crammed after `return (` (`grep -rn 'return (<'`). Ignore the generated `services/api.ts`.
  ```bash
  grep -rlE '^    \S' --include=*.tsx --include=*.ts --include=*.css . | while read f; do awk 'NR==1{min=99} /^ +\S/{match($0,/^ +/); if(RLENGTH<min) min=RLENGTH} END{if(min==4) print FILENAME}' "$f"; done
  ```
- **Comments:** none allowed; rewrite with clearer names or extracted helpers.
  ```bash
  grep -rnE '^\s*(//|/\*)|\{/\*|\s//\s' --include=*.ts --include=*.tsx --include=*.css . | grep -v services/api.ts
  ```
- **Structure:** PascalCase folders without a CSS file (unstyled components belong as standalone TSX unless the folder holds other assets, such as `NasaMeatball`'s SVG), empty CSS files, non-PascalCase TSX filenames (`main.tsx` is the entry point and exempt), imports that bypass barrels, `function` declarations, and default exports.
- **CSS:** each stylesheet's root selector matches its component name; no BEM (`__`, `--`), Tailwind directives, or un-nested media queries; page max widths match the conventions.
- **Shared primitives:** raw `<button>`/`<input>` in pages where `Button`/`TextField` apply; `window.confirm`; icon-only buttons missing an accessible label or a `title` tooltip.
- **Services:** no `fetch` outside `services/`.
- **Page copy:** UI strings hardcoded in page JSX rather than the page's colocated PascalCase JSON config. Placeholder pages and UiPage demo content are acceptable.
- **UiPage coverage:** every reusable component in `components/` has an example in `pages/UiPage/examples/`, kept alphabetical. App-shell pieces (AppBar, AppDrawer, AppIcon, Footer, NavBar) are exempt.
- **Half-implemented variants:** props whose variants produce little or no visible difference. Inspect computed styles in the browser when in doubt.

## Verification

- Run `bun run build` in `apps/spa` after each fix.
- For formatting-only fixes, confirm `git diff -w` shows no token changes.
- For visual changes, check the affected page in the browser at desktop size.
- After moving or deleting component folders, the running Vite dev server may keep stale module paths (404s on the old `index.ts`). `touch` the importing files to force re-resolution, or restart the dev server.

## Boundaries

- Only flag what the conventions skill actually states. Stylistic preferences outside it (e.g. `className={"x"}` braces) are mentioned at the end, not raised as findings.
- Preserve uncommitted user work and existing behavior. Formatting fixes change whitespace only.
- If the user establishes a new convention while answering a finding, offer to add it to the conventions skill.
