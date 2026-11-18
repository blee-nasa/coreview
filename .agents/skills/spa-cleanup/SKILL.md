---
name: spa-cleanup
description: 'Autonomous cleanup pass over the CoReview SPA (apps/spa/src): fix convention drift, remove comments by making code self-explanatory, DRY up duplicated logic, simplify, and make styling consistent. Use when the user asks to scan, clean up, tidy, refactor, or DRY the SPA codebase and to "address" what is found without per-finding approval.'
---

# SPA Cleanup

A whole-codebase pass that finds and fixes issues directly. Unlike `react-conventions-audit` (which asks before each fix), this applies changes and reports them at the end. If nothing worthwhile turns up, say so.

## Workflow

1. Read `.agents/skills/react-conventions/SKILL.md` fresh; it is the authority on conventions.
2. Confirm the working tree state (`git status`) so user edits aren't clobbered.
3. Run the scans below from `apps/spa/src` in the Bash terminal. Ignore the generated `services/api.ts`.
4. Read every candidate file before editing. Fix in batches by theme (helpers first, then call sites, then comments, then styling).
5. Verify (see below), then summarize: what changed per theme, any visible styling changes, and what was deliberately left alone.
6. Update this skill with new scans, helpers, or lessons from the session.

## Scans

- **Comments:** `grep -rnE '^\s*(//|/\*)|\{/\*|\s//\s' --include=*.ts --include=*.tsx --include=*.css .` Remove every comment. Where the comment carried meaning, encode it in names instead: extract a named helper (`applyRefreshToUneditedFields`, `isCoReviewUserId`), rename a constant (`DEVISE_EMAIL_REGEXP`, `ORIGINAL_DASHBOARD_COMPACT_KEY`), rename an option (`allowPastDatesFrom`), or introduce a named intermediate (`hasFieldErrors`, `localCalendarDate`). Prop JSDoc is removed outright unless a rename makes the prop clearer.
- **Convention checks:** run the checks in `react-conventions-audit` (indentation, structure, BEM, raw buttons/inputs, `fetch` outside services, `window.confirm`).
- **Class names:** `grep -rn 'join(" ")\|className={"\|className={\`' --include=*.tsx .` Use `cx` from `@services` for conditional classes and plain `className="x"` for static ones. Class names are short camelCase (`loggedOut`, not `logged-out`).
- **Inline styles:** `grep -rn 'style={{' --include=*.tsx .` Move static styles to the component's CSS. CSS custom-property hand-offs (`--badge-color`, `--columns`) and computed positions are fine.
- **Undefined CSS variables:** diff `var(--x)` uses against `--x:` definitions; remove or replace references to undefined variables, preserving current rendering.
- **Raw colors:** `grep -rnE '#[0-9a-fA-F]{3,6}\b|rgba?\(' --include=*.css . | grep -v theme/theme.css`; use theme tokens when a close one exists.
- **Duplicate keyframes/styles:** `grep -rn '@keyframes' .`; shared animations live in `theme/theme.css` (e.g. `pulse`).
- **Repeated logic:** grep for recurring idioms, e.g. `longest`, `instanceof Error`, `setTimeout`, `new Map(`, `subjects.find`, `Object.keys(... as`, `messagePlaceholder`.
- **Dead code:** `bunx tsc --noEmit -p . --noUnusedLocals --noUnusedParameters` (the project config doesn't enable these), plus grepping exported helpers for zero call sites.
- **Heading consistency:** compare `h1` rules across page CSS; pages use `font-size: 1.5rem; font-weight: 500` unless deliberately different (LoginView, ChangelogPage, UiPage).

## Shared helpers to reuse

- `@services`: `cx`, `longestText(...texts)` for message-slot placeholders, `errorMessage(error, fallback)`, `withErrorDetail(summary, error, separator?)`, `uniqueById(items)`, `isUnauthorized(error)`.
- `@contexts`: `useDebouncedValue(value, delayMs)`, `useLoadFailure`, `useDialogAction`.
- `@components/DocumentForm`: `findSubject(subjects, subjectId)`, `withUnusedOtherFieldsCleared(draft, subjectName)`.
- `MessageSlot` for any reserved message area; don't hand-roll `messagePlaceholder` grids.

## Boundaries

- Preserve behavior. Call out any visible change (e.g. a heading weight aligned to the rest) in the summary.
- Prefer extracting helpers with 3+ call sites, or 2 when the logic is subtle. Mention, but don't force, marginal extractions (e.g. the repeated compact-mode `Toggle`).
- Don't reformat whole files for taste; limit formatting edits to the convention rules.
- `tsconfig` targets ES2020 libs: avoid `Object.hasOwn` and other ES2022+ APIs.
- Page-level generic class names (`.content`, `.actions`) leak into nested shared components such as `MessageSlot` and `ConfirmDialog`; check for collisions when introducing shared components into a page.

## Verification

- `bunx tsc --noEmit -p .` and `bun run build` in `apps/spa`; `bun test` for the SPA tests.
- Re-run the comment scan; it should return nothing.
- Rails on :8473 serves the built bundle. Reload and check pages whose markup or CSS changed at desktop width, confirming reserved message areas keep their height and placeholders stay `aria-hidden`.
