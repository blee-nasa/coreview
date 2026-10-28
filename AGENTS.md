# CoReview

This project is **CoReview** - a document review collaboration tool used by researchers and their managers at NASA Langley, to facilitate the review process in a way that adheres to STRIVES standards.

## Rails, React islands, and the SPA

The main app in `apps/rails/` is a **Ruby on Rails** application being converted into a single-page **React** app served by Rails, with Rails itself becoming a REST API under `api/`. React lives in two places:

- `apps/react/` holds **islands**: components mounted into existing Rails views with `react_component`, built by esbuild into the Sprockets pipeline. This is how React gets into pages that are still server-rendered.
- `apps/spa/` is the **SPA** itself: Vite, React Router, and path aliases (`@app`, `@pages`, `@contexts`, `@services`, `@components/*`). Rails serves its shell at `/_/` and every path beneath it, so deep links survive a refresh; the client router owns navigation from there. It reads the session and data from the `api/` namespace using the same Devise cookie as the Rails pages. Login still happens through the Rails frontend.

When servicing an issue touches a Rails page, consider converting it. Whole pages belong in the SPA; islands are for React inside pages that stay server-rendered for now. The end state is the SPA absorbing every page and `apps/react/` going away.

## Running the app

- `bun run start` brings up Rails, MariaDB, Keycloak, and nginx with Docker Compose in dev mode. nginx is the only published port and serves Rails at http://localhost:8473 and Keycloak at http://localhost:8473/kc. Plain `docker compose up -d` runs production mode unless the gitignored `.env` (copied from `.env.example`) sets dev mode.
- `bun run build` (or `bun run build:watch`) compiles `apps/react/` into the bundle Rails serves. Rebuild after any React change; a page that renders empty where an island belongs means the bundle is stale.
- `bun run build:spa` (or `bun run build:spa:watch`) compiles `apps/spa/` into the Rails public dir, served at http://localhost:8473/_/. Rebuild after any SPA change.
- Seeded dev accounts, all with password `testpass`: `admin@test.dev` (admin), `test@test.dev` (author), `manager@test.dev` (manager), `reviewer@test.dev` (reviewer).
- `REACT_DEBUG` in `apps/react/.env` outlines every React island in blue after a rebuild. The `react-debug` skill toggles it.
- Docker is dev only. Production runs under Phusion Passenger/Apache from `~/Rails/<app>/current`, a symlink to `releases/<version>/apps/rails` inside a full clone of the release branch. Files at the repo root (`api/openapi.yaml`, `CHANGELOG.md`) are reached by Compose mounts in dev and by symlinks the deploy script creates in production. See the Deployment section of `README.md`.

## API contract

- `api/openapi.yaml` at the repo root is the single source of truth for every endpoint under `api/`. Adding or changing an endpoint starts there.
- Rails request tests call `assert_response_schema_confirm(<status>)` (the `committee` gem, wired in `test_helper.rb`) so a response that drifts from the schema fails the suite. Rails reads the file from `/api`, which Compose mounts from the repo root.
- The SPA's types come from the schema: `bun run generate:api` writes `apps/spa/src/services/api.ts`, and the SPA `build` and `test` scripts run it first. Never edit `api.ts` by hand; import types from it (`components["schemas"]["Metadata"]`).
- Swagger UI for the spec is served at http://localhost:8473/api/docs, no login needed. Use "Try it out" to hit the running app.
- Rails tests run in the container: `bun run test:rails`. There is no local Ruby. A `docker compose restart rails` takes about 90 seconds before the server answers.

## Changelog

- Mark changelog entries for changes intended to be merged into `develop/*` branches as `UNRELEASED`.
- Set the changelog date when a `develop/*` branch is merged into a `release/*` branch.
- Treat individual pushes or merges to a `release/*` branch as hotfixes, each with its own version number and date.

## React conventions

- Write components as function declarations (`export function NavBar() {}`), not arrow functions assigned to consts. Declarations read as components at a glance, take generics without the `<T,>` workaround, and match the React docs. The arrow components in `apps/react/` are legacy; don't imitate them, and don't convert them to match new code unless you're already editing that component.
- A component or module gets its own folder with a barrel (`index.ts`) as soon as it has a test. Implementation, test, and barrel sit side by side.
- Test titles read as sentences: the `describe` names the unit (`<Footer />`, `getVersion`) and each `it` starts with a verb. A module exporting several functions gets a nested `describe` per function, so a test reads `getVersion > returns the version from the root package.json`, never `it("getVersion returns ...")`.
- Styling in `apps/spa/` is Tailwind, with tokens from `src/theme/theme.css` (NASA palette, `error`/`warning`/`info`/`success`, Public Sans body, Inter headings, DM Mono). Never hard-code a color; add a token if one is missing.
- Up to three Tailwind classes go inline in `className`. More than three move to a `classes` object at the bottom of the component file, one key per element, each an array of classes joined with a space. Components accept an optional `className` and append it after their own classes so callers can override. See `components/nav-bar/nav-bar.tsx`.
- File and folder names in `apps/spa/` are kebab-case (`nav-bar/nav-bar.tsx`), even for components. The PascalCase files in `apps/react/` are legacy; don't imitate them.

## Committing

- Changes to `AGENTS.md` go on a branch named `agents/<topic>` cut from the default branch. Commit them and open a PR as the `coreview-bot` identity (see the `bot-identity` skill). If the bot identity is not set up, stop and ask the user to provide the app's `.pem` key in `.secrets/` before committing.
- For any other change, stop before committing and let the user decide.
