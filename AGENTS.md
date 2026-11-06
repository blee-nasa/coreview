# AGENTS.md

Keep this file minimal: project-wide facts only. Put area-specific guidance in skills under `.agents/skills/`.

## Architecture in transition

CoReview is moving from a server-rendered Rails app to a React SPA frontend backed by a Rails REST API. The target is a 100% SPA frontend and a 100% REST API backend.

- `apps/spa/`: the React SPA, served under `/_/`. New frontend work goes here.
- `apps/rails/app/controllers/api/` and `api/openapi.yaml`: the REST API the SPA uses. New backend work goes here.
- `apps/rails/` views and non-API controllers: the legacy server-rendered UI. Small fixes are fine, but don't build new features here.
- `apps/react/`: an interim "React islands" implementation embedded in Rails views. It may occasionally be used or touched, but it is not the long-term direction.

When a change could go either way, prefer moving functionality toward the SPA and REST API.

## URLs and path prefixes

- The SPA is served under `/_/` for now and will eventually move to `/`. Don't hard-code `/_/`; keep it confined to routing and serving config so the move is easy.
- Deployments live under a path prefix, such as `https://<domain>/coreview_staging/` for the homepage. Never build root-absolute URLs like `/api/...` or `/documents/...`. In the SPA, build URLs with the helpers in `apps/spa/src/services/paths.ts` (`rootPath`, `apiUrl`, `railsUrl`, `redirectToRails`). In Rails, use route helpers.
