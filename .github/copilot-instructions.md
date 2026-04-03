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
  - React source lives in `web/app/assets/javascripts/react`
  - Islands will progressively grow until the app can be served as a full SPA
- **Database:** MariaDB
- **Styling:** Bootstrap (already in use); raw CSS is acceptable
- **Infrastructure:** Dockerized (Rails/Puma, MariaDB, phpMyAdmin)

## Folder Structure

- `web/` — the Rails application. This folder is mounted into the Docker image. It should only contain what Rails needs to run: app code, config, assets, gems, etc.
- Anything that supports *development* but is not required to *run* the app (e.g., JS test suites, tooling config) lives **outside `web/`**, at the repo root.
- The Docker image provides a controlled environment for Rails: specific Ruby/Node versions, legacy dependencies, etc. It is not a general-purpose dev environment.
- `web/` could be renamed if needed — Docker references (and any other references) would need updating.

## Conventions

**Language:**
- JavaScript for all React code while in the react-rails islands phase
- TypeScript once the app transitions to a standalone SPA
- **No `import`/`export` in source files** — Sprockets requires JS files to be globally scoped scripts. ES6 module syntax will break the asset pipeline. This applies to all files under `web/app/assets/javascripts/`.
- To make source files testable, add a CommonJS export guard at the bottom of each file:
  ```js
  if (typeof module !== "undefined") {
    module.exports = { MyClass };
  }
  ```
- To approximate ES6 imports (for testability and to make dependencies explicit), add a CommonJS require guard at the top of each file that has dependencies:
  ```js
  if (typeof require !== "undefined") {
    var { MyService } = require('../api/My.service');
  }
  ```
  Use `var` — not `const`/`let` — so the binding is function-scoped and visible throughout the file. In production, Sprockets provides these as globals; the guard loads them explicitly in the test environment.
- Both guards are temporary scaffolding. When the app transitions to a standalone SPA, they become proper `import`/`export` statements.
- Test files (`.test.js`, `.test.jsx`) are never processed by Sprockets and may use `import`/`require` freely.

**React state management:**
- Islands phase: component-local state (`useState`) only — shared state across islands is not feasible
- SPA phase: React Context providers (not Redux or other external state libraries)

**Style:** Bootstrap is the default. Raw CSS is fine. No preference to switch frameworks.

**API calls:** Components do not make API calls directly. All fetch/API calls are handled by a service. If a component needs data from the API and no suitable service exists, create one.

**New components:** When asked to create a component without detailed requirements, generate a minimal shell only — correct name, valid JSX, no assumed functionality. Example:
```jsx
const TitleCard = () => (
  <div>Title Card</div>
)
```

**Testing:** Every code change must be accompanied by a unit test.

Every component must render meaningfully with no props passed in. The first test written for any new component must verify this, and it must be created at the same time as the shell component. Example:
```jsx
import { render } from '@testing-library/react';
import { TitleCard } from './TitleCard.jsx';

describe('TitleCard', () => {
  it('renders without props', () => {
    const { container } = render(<TitleCard />);
    expect(container).toBeTruthy();
  });
});
```

**Deviations from best practices:** If asked to implement something that breaks from standard conventions or well-established best practices, flag it to the developer. If there is a good reason for the deviation, ask whether it should be documented here in the AI instructions.

**General:** Conventions are being established fresh. Do not assume patterns based on existing legacy code.

## Workflow

- `main` — production code
- `staging` — staging server code
- Feature branches are cut from `staging` and merged back via MR

**Release process:**
1. Cut a `release/x.y.z` branch from `staging`
2. Test and gather approvals against that branch
3. Merge into `main` and tag `vx.y.z`

**Versioning:** Semantic versioning. Version is the single source of truth in `package.json`. Increment rules:
- `MAJOR` — breaking change to an existing user workflow
- `MINOR` — new feature, backward-compatible
- `PATCH` — bug fix, no new features

**Changelog:** `CHANGELOG.md` at the repo root is the active log.
- Every PR to `staging` must add at least one item under `[Unreleased]`
- When a release is cut, rename `[Unreleased]` to `[x.y.z] — YYYY-MM-DD`
- `CHANGELOG-ARCHIVE.md` is read-only legacy history (pre-v1.0.0) — do not modify it
- The app footer links to the GitLab repo changelog via `ENV['CHANGELOG_URL']`; there is no in-app changelog view
- An MR template at `.gitlab/merge_request_templates/Default.md` prompts humans to update the changelog on every MR

## Off-limits

- **No git or repo operations** — no committing, pushing, pulling, branching, or any other VCS actions. File edits only.
