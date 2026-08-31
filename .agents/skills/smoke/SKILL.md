---
name: smoke
description: Smoke test the CoReview app in the browser - build the React bundle, sign in as the seeded admin, hit every page once, and record (not fix) any render or server errors.
---

# Smoke Test

Smoke test the running app end-to-end in the browser. Record issues; do not fix anything unless the user asks afterward.

If you run into any snags while using this skill, offer to improve the skill once completed. Snags are not just incorrect output, but also confusing prompts, missing information, commands that don't work in this environment, bloat, or anything else that makes the skill burn cycles or tokens unnecessarily.

## Procedure

### 1. Build and launch

- Build the React bundle so the current code is what gets served: `cd apps/react && bun run build`. The bundle lands in `apps/rails/app/assets/javascripts/react-bundle.js`, which is volume-mounted into the container — no restart needed.
- Check `docker ps` for the `rails`, `mariadb`, and `phpmyadmin` containers. If they aren't up, run `docker compose up -d` from the repo root and wait for mariadb's healthcheck.
- The app serves at http://localhost:3000.

### 2. Sign in

Navigate to http://localhost:3000 (redirects to `/user/sign_in`). Sign in with the seeded admin from `apps/rails/db/seeds.rb`:

- Email: `admin@test.dev`
- Password: `testpass`

### 3. Visit each page once

Hit each of these while signed in, confirming the main content renders (not just header/footer — an empty main region means a crashed React view):

- `/` (dashboard)
- `/documents/new`
- `/documents`
- `/documents/:id` (any seeded document)
- `/approved_docs`
- `/archived_docs`
- `/assignments`
- `/assignments/:id/edit` (the React AssignmentsView — the most refactor-sensitive page)
- `/user/invitation/new`
- `/users`
- `/subjects`
- `/groups`
- `/changelog` (React ChangelogView)
- `/user/edit`

### 4. Check the console

After the sweep, read the browser console for errors. Known pre-existing noise to ignore unless it changes: the `createRoot` import warning from `react-dom` (twice per page load). A React render crash shows up as "The above error occurred in the \<X\> component"; the underlying exception often isn't in the buffer, so diagnose it by reading the component's recent changes rather than hunting the console.

### 5. Report

List every issue found with: the page, what's broken, the error text, and whether it looks pre-existing or caused by the changes under test. Do not fix anything — report first and let the user decide.
