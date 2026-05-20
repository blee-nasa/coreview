# AI Instructions

> **Single source of truth** for AI assistant context across all tools.
> - Claude Code reads this via `CLAUDE.md`
> - GitHub Copilot reads this directly

---

## Project

**DDTR Review (CoReview)** is a web application that facilitates peer review of documents — articles, journals, technical papers, etc. — for researchers at NASA Langley Research Center.

Typical users are scientists, engineers, and other researchers, as well as their managers. The developer is not a typical user.

The app is a Ruby on Rails application inherited from a predecessor, currently being migrated to a modern React-based single-page application (SPA), with Rails serving as a RESTful backend. The existing codebase contains legacy patterns and inconsistencies as a result of this transition — **do not infer conventions or style from existing code.** Treat all new work as if starting from a blank project.

## Architecture

- **Backend:** Ruby on Rails (RESTful API role, in progress)
- **Frontend:** React via `react-rails`, currently implemented as islands of React embedded in Rails/ERB views
  - React source lives in `react/src/` (repo root, outside `web/`)
  - The source is compiled into `web/app/assets/javascripts/react-bundle.js` by `react/scripts/build.js` via `npm run build` / `bun run build`
  - Islands will progressively grow until the app can be served as a full SPA
- **Database:** MariaDB
- **Styling:** Bootstrap (already in use); raw CSS is acceptable
- **Infrastructure:** Dockerized (Rails/Puma, MariaDB, phpMyAdmin)

## Folder Structure

- `web/` — the Rails application. This folder is mounted into the Docker image. It should only contain what Rails needs to run: app code, config, assets, gems, etc.
- `react/` — React source (`react/src/`). Compiled by `scripts/build.mjs` into `web/app/assets/javascripts/react-bundle.js`. Never edited directly by Rails.
- Anything that supports *development* but is not required to *run* the app (e.g., JS test suites, tooling config) lives **outside `web/`**, at the repo root.
- The Docker image provides a controlled environment for Rails: specific Ruby/Node versions, legacy dependencies, etc. It is not a general-purpose dev environment.
- `react/` could also be renamed — `react/scripts/build.js`, `react/tsconfig.json`, `react/vitest.config.js`, and any path aliases would need updating.

## Conventions

**Language:**
- TypeScript (`.ts`/`.tsx`) for all React source files in `react/src/`
- Types are being added incrementally — files may not yet be fully typed. This is expected and acceptable.
- **No `import`/`export` in files under `web/app/assets/`** — Sprockets requires JS files to be globally scoped scripts. ES6 module syntax will break the asset pipeline. This constraint does not apply to `react/src/` (those files are compiled to a bundle before Rails sees them).
- React source uses standard ES module `import`/`export` syntax.
- `react/scripts/build.mjs` (esbuild JS API via `npm run build` / `bun run build`) is the single build entrypoint for both development and production. It outputs `web/app/assets/javascripts/react-bundle.js`.
- **Every new component or view that needs to be used by Rails must be registered in `react/src/index.ts`** — imported and added to the `Object.assign(globalThis, { ... })` call. Without this, `react_component` calls in ERB will not find the component at runtime.
- Test files (`.test.ts`, `.test.tsx`) use `import` freely.

**TypeScript errors:**
- TypeScript errors are informative — treat them as real problems to fix, not obstacles to suppress.
- Do not silence errors with `as any`, `@ts-ignore`, `@ts-expect-error`, or non-null assertions (`!`) unless there is a documented reason why the type system genuinely cannot express the constraint.
- When a TS error points to a missing property or wrong type, fix the source definition — add the missing property, narrow the type, or correct the interface. Do not widen to `any`.
- `strict` is `true` in `tsconfig.json`. The codebase is being typed incrementally so not all files are fully clean yet — this is expected.
- When adding types to existing untyped code, add only what is needed for correctness at that callsite. Do not over-annotate.

**React state management:**
- Islands phase: component-local state (`useState`) only — shared state across islands is not feasible
- SPA phase: React Context providers (not Redux or other external state libraries)

**Style:** Bootstrap is the default. Raw CSS is fine. No preference to switch frameworks.

**API calls:** Components do not make API calls directly. All fetch/API calls are handled by a service. If a component needs data from the API and no suitable service exists, create one.

**New components:** When asked to create a component without detailed requirements, generate a minimal shell only — correct name, valid TSX, no assumed functionality. Example:
```tsx
const TitleCard = () => (
  <div>Title Card</div>
)
```

**Testing:** Every code change must be accompanied by a unit test. Shell scripts are exempt - the project has no shell testing framework and deploy.sh is the only shell script.

**Rails test suites:** There are two separate test suites in the Rails app:
- **Minitest** (`web/test/`) — hooked into SimpleCov via `web/test/test_helper.rb`. Only tests in this suite contribute to the coverage report. Controller tests go here as `ActionDispatch::IntegrationTest` subclasses under `web/test/controllers/`.
- **RSpec** (`web/spec/`) — used for feature specs (Capybara), model specs, and policy specs. Does not feed SimpleCov. Follow existing patterns in `spec/features/`, `spec/models/`, `spec/policies/`.

When adding a Rails controller, always add a corresponding Minitest integration test in `web/test/controllers/` to ensure coverage is tracked.

As the app migrates to React, ERB views become thin wrappers (`react_component` calls only). View-level RSpec feature specs are not required for new React-backed pages — the React component tests and Minitest controller tests together provide sufficient coverage.

Every component must render meaningfully with no props passed in. The first test written for any new component must verify this, and it must be created at the same time as the shell component.

Test file conventions:
- `describe` blocks for components use the JSX tag name: `describe('<TitleCard />', ...)`
- `describe` blocks for services/hooks use the class or function name: `describe('ApplicationService', ...)`
- The no-props render test is always the first `it` block in a component's describe

Example:
```tsx
import React from 'react';
import { render } from '@testing-library/react';
import { TitleCard } from './TitleCard';

describe('<TitleCard />', () => {
  it('renders without props', () => {
    const { container } = render(<TitleCard />);
    expect(container).toBeTruthy();
  });
});
```

**Test-driven development:** This project follows a TDD workflow — failing test first, then implementation. Every code change ships with a test.

**Deviations from best practices:** If asked to implement something that breaks from standard conventions or well-established best practices, flag it to the developer. If there is a good reason for the deviation, ask whether it should be documented here in the AI instructions.

**General:** Conventions are being established fresh. Do not assume patterns based on existing legacy code.

## Tooling

- **Issue tracker:** GitLab (`https://gitlab.larc.nasa.gov/blee31/coreview`). The repo remote is GitLab, not GitHub — GitHub MCP tools will not work for this repo.
- **GitLab CLI:** Use `glab` to read issues, MRs, and other GitLab resources (e.g., `glab issue view 62`). `glab` is available in the shell.

## Workflow

- `main` — production code
- `staging` — staging server code
- Feature branches are cut from `staging` and merged back via MR
- The wiki lives at `wiki/` as a local-only, gitignored working copy of the GitLab wiki repo (`coreview.wiki.git`). It is not tracked by this repo. Push wiki changes from inside `wiki/` directly to its own remote.

**Release process:**
1. Cut a `release/x.y.z` branch from `staging`
2. Test and gather approvals against that branch
3. Merge into `main` and tag `vx.y.z`

**Versioning:** Semantic versioning. Version is the single source of truth in `package.json`. Increment rules:
- `MAJOR` — breaking change to an existing user workflow
- `MINOR` — new feature, backward-compatible
- `PATCH` — bug fix, no new features

**Changelog:** `CHANGELOG.md` at the repo root is the active log. It is user-facing — only user-visible changes (features, behavior-affecting bug fixes, UI changes) go here. Skip entries for infrastructure, tooling, Docker, CI, and internal refactors.
- PRs to `staging` that include user-visible changes must add at least one item under `[Unreleased]`
- When a release is cut, rename `[Unreleased]` to `[x.y.z] — YYYY-MM-DD`
- `CHANGELOG-ARCHIVE.md` is read-only legacy history (pre-v1.0.0) — do not modify it
- The app footer links to `/changelog`, which renders `ChangelogView`
- An MR template at `.gitlab/merge_request_templates/Default.md` prompts humans to update the changelog on every MR
