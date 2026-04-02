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

## Conventions

**Language:**
- JavaScript for all React code while in the react-rails islands phase
- TypeScript once the app transitions to a standalone SPA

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

**Deviations from best practices:** If asked to implement something that breaks from standard conventions or well-established best practices, flag it to the developer. If there is a good reason for the deviation, ask whether it should be documented here in the AI instructions.

**General:** Conventions are being established fresh. Do not assume patterns based on existing legacy code.

## Workflow

- `main` — production code
- `staging` — staging server code
- Feature branching and merge pipeline are being developed; defer to the developer on branch strategy until further notice

## Off-limits

- **No git or repo operations** — no committing, pushing, pulling, branching, or any other VCS actions. File edits only.
