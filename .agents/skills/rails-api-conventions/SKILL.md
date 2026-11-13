---
name: rails-api-conventions
description: 'Rails API conventions for CoReview. Use when creating, editing, or reviewing REST endpoints under apps/rails/app/controllers/api, their routes, or api/openapi.yaml. Covers ActionController::API controllers, authentication via Warden, CSRF tokens, JSON error shapes, the OpenAPI spec and generated SPA types, and ETag/conditional GET caching that backs the SPA cache. Companion to react-conventions.'
---

# Rails API Conventions

These endpoints serve the React SPA in `apps/spa`. The SPA side of the contract, including how fetched data is cached, is described in the `react-conventions` skill. Keep the two in sync.

## Controllers and Routes

- Put SPA endpoints in the `Api` namespace (`apps/rails/app/controllers/api/`) and route them inside `namespace :api` in `config/routes.rb`. Use `resources`/`resource` with `only:`, and add collection or member routes rather than ad hoc paths.
- Subclass `ActionController::API`, not `ApplicationController`, so HTML-only filters and layouts don't apply.
- Use camelCase keys in JSON responses (`pendingAssignment`, `csrfToken`) because the SPA consumes them directly. Whitelist model attributes with `as_json(only: ...)` or explicit hashes; never render whole records.
- When a presenter or service builds paths, pass it the controller (`DocumentDetail.new(document, user, self)`) and call route helpers on that. `Rails.application.routes.url_helpers` outside a request omits the deployment's path prefix.

## Authentication, CSRF, and Errors

- Include the `ApiAuthentication` concern. It sets `@user` from `request.env['warden']&.user` (responding `401` with `{ error: 'Not signed in' }` when missing), includes `RequestForgeryProtection`, and rescues `InvalidAuthenticityToken` into a JSON `422`.
- Authorize per record with the existing Pundit-style policies (`DocumentPolicy`, `AssignmentPolicy`) and respond with an `{ error: ... }` body. Respond `404` when the user may not view the record, so its existence isn't revealed; reserve `403` for actions on records the user can see.
- For state-changing actions, call `protect_from_forgery with: :exception, only: [...]` limited to those actions.
- Return `csrfToken: form_authenticity_token` in the GET response that the SPA uses before it mutates, and have the SPA send it back as `X-CSRF-Token`.
- Every error body is `{ error: String }` with a user-presentable message, so the SPA can display it.

## Caching and Conditional GET

The SPA renders cached responses immediately and always refetches in the background. The backend's job is to make that refetch cheap when nothing changed.

- Wrap read endpoints that back cached SPA pages in `stale?` (or `fresh_when`) with an ETag, and do the check **before** building the payload, so an unchanged request returns `304` without running the expensive queries:

  ```ruby
  return unless stale?(etag: [user, session_etag, dashboard_fingerprint])
  ```

- Don't set `public: true` or a positive `max-age` on per-user data. The default `Cache-Control: max-age=0, private, must-revalidate` makes the browser revalidate with `If-None-Match` every time. The browser turns a `304` back into the cached `200`, so SPA services need no ETag code.
- Build the ETag from everything the response depends on:
  - **Records:** pass ActiveRecord objects directly; their cache key includes `updated_at`.
  - **CSRF token:** if the body embeds a `csrfToken`, include `session_etag` from the `SessionEtag` concern, so a cached token never outlives the session that issued it.
  - **Collections spanning many tables:** use a cheap aggregate fingerprint, such as `COUNT(*)` and `MAX(updated_at)` per table. For tables without timestamps (`events`, `users_roles`), use counts and sums of ids or other columns. See `Api::DocumentsController#dashboard_fingerprint`.
- When an endpoint starts reading a new table or association, add it to the fingerprint (e.g. `DASHBOARD_MODELS`). A missing dependency means users see stale data until something else changes.
- Writes that skip `updated_at` don't change record or `MAX(updated_at)` fingerprints: `update_column`/`update_columns` without `updated_at`, and attachment purges such as redaction. Fingerprint those columns or attachment rows directly, as `Api::DocumentsController#detail_fingerprint` does.
- Add a version marker to the ETag (`'dashboard-v2'`) and bump it whenever the response shape changes. Otherwise a `304` makes the browser reuse a cached body with the old shape.
- Don't include time-varying values (current time, freshly masked CSRF tokens) in the ETag; they defeat caching. Don't let anything else in the response vary between requests with an unchanged ETag.
- Leave mutation responses (`PATCH`, `DELETE`, `POST`) uncached. The SPA writes their results into its cache itself.
- Mutations on a record that backs a cached SPA page return `{ notice, document }` with the refreshed record, so the SPA can update without refetching. Return `document: null` when the user can no longer view the record afterwards, such as a reviewer completing a review.

## OpenAPI Spec and SPA Types

- Document every endpoint, request body, response (including `304` for conditional GETs and error statuses), and schema in `api/openapi.yaml`.
- Regenerate the SPA types after spec changes with `bun run generate:api` in `apps/spa` (also run by `bun run build`), and update the matching service function in `apps/spa/src/services/`.

## Verification

1. Confirm Rails loads without errors (check the Rails container logs in the dev stack).
2. Exercise the endpoint while signed in, for example from the SPA's browser page with `fetch(path, { cache: "no-store" })`. Check the status, response shape, and error cases.
3. For cached endpoints, confirm the first request returns `200` with an `ETag`, a repeat with `If-None-Match` returns `304`, and changing an underlying record returns `200` with a new ETag.
4. Run `bun run build` in `apps/spa` to check the regenerated types still compile.
