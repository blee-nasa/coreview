# CoReview

This project is **CoReview** - a document review collaboration tool used by researchers and their managers at NASA Langley, to facilitate the review process in a way that adheres to STRIVES standards.

## Rails with expanding React Islands

While the main app in `apps/rails/` is a **Ruby on Rails** application, this project is in the process of being converted to a modern, single-page **React** application.  React code lives in `apps/react/`. If some amount of conversion from Rails to React can be done in the process of servicing an issue/ticket, it should be considered. The end-state of the application is intended to be a React SPA, served by the Rails backend, which has been fully converted to a REST API.

## Running the app

- `bun run start` brings up Rails, MariaDB, and phpMyAdmin with Docker Compose. Rails serves at http://localhost:3000, phpMyAdmin at http://localhost:8080.
- `bun run build` (or `bun run build:watch`) compiles `apps/react/` into the bundle Rails serves. Rebuild after any React change; a page that renders empty where an island belongs means the bundle is stale.
- Seeded dev accounts, all with password `testpass`: `admin@test.dev` (admin), `test@test.dev` (author), `manager@test.dev` (manager), `reviewer@test.dev` (reviewer).
- `REACT_DEBUG` in `apps/react/.env` outlines every React island in blue after a rebuild. The `react-debug` skill toggles it.
