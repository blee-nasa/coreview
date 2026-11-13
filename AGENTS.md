# AGENTS.md

Keep this file minimal: project-wide facts only. Put area-specific guidance in skills under `.agents/skills/`.

## Architecture in transition

CoReview is moving from a server-rendered Rails app to a React SPA frontend backed by a Rails REST API. The target is a 100% SPA frontend and a 100% REST API backend.

- `apps/spa/`: the React SPA, served from the root for everyone except users who opted out of CoReview 2.0. New frontend work goes here.
- `apps/rails/app/controllers/api/` and `api/openapi.yaml`: the REST API the SPA uses. New backend work goes here.
- `apps/rails/` views and non-API controllers: the legacy server-rendered UI. Small fixes are fine, but don't build new features here.
- `apps/react/`: an interim "React islands" implementation embedded in Rails views. It may occasionally be used or touched, but it is not the long-term direction.

When a change could go either way, prefer moving functionality toward the SPA and REST API.

## Versions

- The SPA's version comes from `package.json`. The legacy Rails UI (1.2.x line) shows a hard-coded version from `getVersion()` in `apps/react/src/api/applicationService/applicationService.ts`.
- When a patch affects the legacy Rails UI, bump that hard-coded 1.2.x version manually and rebuild the islands bundle (`bun --bun run build` in `apps/react`). It does not follow `package.json`.
- The root `CHANGELOG.md` tracks CoReview 2.0 and later. The legacy UI's changelog page shows `apps/rails/CHANGELOG.md`, which only gets entries for legacy 1.2.x changes, alongside the version bump.

## URLs and path prefixes

- The SPA's page paths are listed in a constrained block in `apps/rails/config/routes.rb`, which serves `spa#index` unless the signed-in user has `spa_opt_out`. Opted-out users fall through to the legacy routes, with redirects for 2.0-only pages. When adding an SPA page, add its path there too. Old `/_/` URLs redirect to the root.
- Deployments live under a path prefix, such as `https://<domain>/coreview_staging/` for the homepage. Never build root-absolute URLs like `/api/...` or `/documents/...`. In the SPA, build URLs with the helpers in `apps/spa/src/services/paths.ts` (`rootPath`, `apiUrl`, `railsUrl`, `redirectToRails`). In Rails, use route helpers.
