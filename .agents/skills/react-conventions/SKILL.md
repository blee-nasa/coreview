---
name: react-conventions
description: 'React conventions for CoReview. Use when creating, editing, renaming, or reviewing React components, pages, views, app components, context providers, TSX files, barrel exports, or component CSS. Covers desktop-only design, two-space indentation, component structure, page-owned widths, shared UI primitives, editable page copy, field autosave, loading states, accessible message reservations, badge mappings, and native nested CSS without Tailwind.'
---

# React Conventions

Apply these conventions to all React components, including pages, alternative views, app components, and context providers. Use `DocumentTable` as the reference for a styled component's file structure, stylesheet import, root class, and named export.

## Target Platform

- CoReview is a desktop-only application. Design and verify its UI for desktop browsers and desktop window sizes.
- Users commonly run CoReview in a half-screen window (roughly `900`–`960px` wide, taller than it is wide). Consider that width when making UI changes: layouts should collapse, wrap, or scroll within their own cards rather than overflow the page or crowd controls.
- Do not add mobile-specific layouts or run mobile viewport checks unless explicitly requested. Preserve existing responsive behavior unless the task requires changing it.

## Names and Functions

- Use two-space indentation in TSX, TypeScript, and CSS. Keep nested JSX consistently indented.
- Match each component's filename to its actual exported name and case: `DocumentTable.tsx`, not `document-table.tsx` or `documentTable.tsx`.
- Use PascalCase for component names, component folders, and matching TSX/CSS basenames. When referring to components in code or documentation, use their PascalCase names. Use SCREAMING_SNAKE_CASE for configuration constants and keys in JSON configuration files.
- Use arrow functions for components, providers, hooks, and component-local helpers and event handlers. Use `async` arrows for asynchronous handlers.
- Export components by name and expose folder-based components through `index.ts` barrels.
- These rules also apply outside the `components` directory. For example, use `App.tsx`, `AppProviders.tsx`, `AppRoutes.tsx`, and `SessionProvider.tsx`, not lowercase generic filenames.
- Do not write comments in TSX, TypeScript, or CSS, including prop JSDoc. Make the code explain itself instead: extract a named helper (`applyRefreshToUneditedFields`), name a constant or option for its purpose (`DEVISE_EMAIL_REGEXP`, `allowPastDatesFrom`), or introduce a named intermediate value (`hasFieldErrors`).

```tsx
export const DocumentTable = () => (
  <table className="DocumentTable">
    <tbody />
  </table>
);
```

## Pages and Views

- Suffix page component names with `Page`, and match their filenames, CSS basenames, folders, and root classes: `HomePage`, `UiPage`, `ProfilePage`, and `ChangelogPage`.
- Use `View` for alternative presentations of the same page. `DashboardView` and `LoginView` are alternatives rendered by `HomePage`, not separate pages.
- Keep those views colocated beneath the owning page and give styled views their own component folders and barrels.
- Give page-specific views and dialogs dedicated, PascalCase files colocated with their owning page so they are easy to locate. When a view or modal needs CSS, use a same-named directory with its TSX file, stylesheet, and barrel; keep unstyled ones as standalone TSX files.
- Keep a page's subcomponents as siblings of the page file by default. When a page has a large set of similar subcomponents, such as `UiPage`'s one-file-per-item examples, group them in a lowercase directory (`UiPage/examples/`) with an `index.ts` barrel and import them from that barrel.
- Update route elements and page barrels to use the current names without changing route URLs or page behavior.

## Component Structure

A component that needs CSS belongs in a same-named folder containing its TSX file, sibling CSS file, and barrel:

```text
components/
  DocumentTable/
    DocumentTable.tsx
    DocumentTable.css
    index.ts
pages/
  HomePage/
    HomePage.tsx
    HomePage.css
    index.ts
    DashboardView/
      DashboardView.tsx
      DashboardView.css
      index.ts
    LoginView/
      LoginView.tsx
      LoginView.css
      index.ts
```

- Import the sibling stylesheet from the component with `import "./DocumentTable.css";`.
- In the barrel, use `export { DocumentTable } from "./DocumentTable";`. Re-export associated public hooks, types, or constants when needed.
- Consumers of folder-based components should import through the component folder/barrel, rather than reaching into the implementation file.
- Default components without their own CSS to standalone PascalCase TSX files without a folder or barrel, such as `components/DocumentIcon.tsx`. Do not create empty CSS files or unnecessary folders for providers, contexts, or unstyled pages.
- Providers that do render styled UI, such as metadata errors or a toast stack, follow the same styled-component folder convention.
- Keep closely related table variants such as `DocumentTableSkeleton` colocated with `DocumentTable`, with their own sibling stylesheet when needed, and export them through the table's barrel.
- When UI work introduces a pattern that could be useful elsewhere, offer to extract it into a reusable component even if it has only one current use; do not wait for duplication before raising the option.

## API Services

- Keep API requests behind functions in the service layer. Pages and components should call a service rather than use `fetch` directly; add or extend a service function when the UI needs an endpoint.
- Build service functions on `requestJson` (`services/request.ts`), which sends JSON or `FormData`, adds the CSRF header, and throws `HttpError` with the server's `{ error }` message and status.

## Caching Fetched Data

- Cache page-level GET results in `CacheProvider` via `useCache()`, as `ProfilePage` and `DashboardView` do. The cache is in memory only and scoped to the signed-in user; it is cleared on sign-out. Never persist cached responses to `localStorage` or `sessionStorage`.
- Seed state from the cache in the `useState` initializer so cached data renders immediately with no loading state, then always refetch on mount and replace the state. Write state back to the cache in an effect whenever it changes, so local edits (saves, deletes) stay cached.
- Show a load error only when there is no cached data to fall back on.
- Mutation endpoints that return `{ notice, document }` replace the page state with `document` and show `notice` as a success toast. When `document` is null, the user can no longer view the record: clear its cache entry and navigate back to the list.
- When a refresh lands on an editable form, update only fields whose drafts still match the previously saved value, and ignore the refresh once a save has started.
- Rails endpoints backing cached data should use `stale?`/`fresh_when` with an ETag so the browser's HTTP cache revalidates and unchanged results return `304`. Include `session_etag` (from the `SessionEtag` concern) in the ETag when the response embeds a `csrfToken`. Services need no ETag handling; the browser converts `304` into the cached `200`. Backend details are in the `rails-api-conventions` skill.

## Shared UI and Configuration

- Add examples of new reusable components and new component features or states to `UiPage`. Interactive examples must be safe to try without deleting or modifying stored data.
- Use Lucide icons for icon-only actions, with an accessible label and a tooltip. Reuse `DocumentIcon` for document-type icons; missing or unknown types default to Lucide's `FileText`. Forward standard Lucide props rather than inventing a separate icon API.
- Use `ConfirmDialog` for destructive confirmations instead of `window.confirm`. Preserve Cancel/Escape handling, focus restoration, disabled controls while pending, and inline errors that allow retry.
- Drive confirm dialogs' target, pending state, and inline error with `useDialogAction` from `@contexts`; it expires the session on 401.
- Reuse the shared building blocks before writing new markup: `ActionList`/`ActionListItem` (a column of icon actions with dividers, optional destructive variant and tooltip), `DataTable` (column-config tables with skeleton and empty states), `DetailList` (label/value grids), `DocumentHeader`, `SectionHeading`, `Timeline`, `Skeleton` for loading placeholders, and `MessageSlot` for reserved form messages.
- Build document metadata forms from `DocumentForm` with `useDocumentDraft` and `useDocumentFormData` (all from `@components/DocumentForm`), as `NewDocumentPage` and `EditDocumentPage` do; `editing` hides the file upload and locks the subject.
- Use `Badge` for pill UI. Domain wrappers such as `DocumentStatusBadge`, `DocumentTypeBadge`, `DocumentRoleBadge`, and `VersionTagBadge` map backend strings to frontend labels and colors through editable configuration objects looked up with `badgeFor`. Preserve a neutral fallback for unknown values.
- Show multiple roles as separate inline badges rather than one combined badge. Keep their labels and colors configurable independently of backend strings.
- Keep dashboard section titles and empty-state messages in `DASHBOARD_CONFIG` at the top of `DashboardView`, rather than embedding them in JSX.
- Keep page-owned UI strings in a PascalCase-named JSON configuration file colocated with the owning page. Group strings by page and modal, use SCREAMING_SNAKE_CASE keys, and import the relevant sections where needed. Include field labels, hints, action labels, dialog copy, loading/saving/success messages, and client-side errors; derive placeholders from these strings rather than duplicating copy.

## Forms, Loading, and Autosave

- Use the shared `TextField` and `Button` components for forms instead of recreating their markup and styles.
- Keep form fields mounted while their data loads. Render empty, disabled fields and disable unavailable actions rather than replacing the form with loading text alone. Keep fields visible and disabled on load failure, and report the failure through the retry-toast pattern below rather than an inline load-error notice.
- Use `TextField`'s `loading` prop for loading inputs. It disables the input and pulses the input itself without changing its dimensions. Ordinary disabled inputs remain static, and `prefers-reduced-motion: reduce` disables the pulse.
- For field-autosave forms such as `ProfilePage`, save on blur or Enter. Prevent Enter from submitting the whole form, respect IME composition, validate the field, send only changed fields, and avoid duplicate Enter/blur requests.
- Serialize autosave requests and compare responses with the latest draft before applying them. Preserve newer typing, retain failed edits for retry, and apply server-normalized values only when the user has not changed that field again. Wait for queued saves before password changes or account cancellation.
- Show saving/saved feedback and use `TextField`'s `isValid` state for successful saves or validation errors. Clear stale feedback when a field is edited. Announce status with `role="status"` and failures with `role="alert"`; do not claim the whole form is saved while any current draft remains unsaved or invalid.
- `ProfilePage` saves ordinary profile details without a password. Keep new password, confirmation, and current-password verification inside the Change Password modal. Keep Change Password, Log Out, and Delete Account as an `ActionList` in the separate Account card beside the profile card, with account deletion opening an in-app `ConfirmDialog`. `ChangePasswordModal` (`@components/ChangePasswordModal`) owns the password form, validation, and request; `ProfilePage` passes `beforeSave` to wait for queued field saves, and `SettingsPage` reuses it under Account.
- Reuse `ConfirmDialog` for both primary modal actions and destructive confirmations, configuring its role, button variant, and labels. Disabling a focused button while pending can move focus to the document body; restore focus inside the dialog when busy ends if focus was lost, so Escape and retry still work. Restore focus to the trigger on close.

## Load Failures and Retry Toasts

- Prefer a persistent error toast with a "Try again" action for page-level fetch failures, not a nearly empty failure view. Keep the normal page structure visible: retain table skeletons or empty, disabled form fields when no data is available, and preserve cached content when a refresh fails. Keep field-validation and mutation errors near the relevant field or dialog.
- Use `useLoadFailure(message, retryLabel)` from `@contexts` for page-load failures. It returns `attempt` (include it in fetch-effect dependencies) and `reportLoadFailure(error)`, which expires the session on 401 or shows a persistent error toast with a shared `Button` retry action and returns its dismiss function. The retry action sits in the toast's right-side action slot immediately before dismiss.
- Retry must make a fresh request. Use the dismissal function returned by `addToast` to remove only that failure toast on retry or page cleanup; do not clear unrelated toasts. Fetch again when the page is entered, even if the previous attempt failed.
- Preserve HTTP status codes in service errors. Treat `401 Unauthorized` as session expiry, not a retryable load failure: request server logout, clear the local session and its cache, redirect to login, and show an info toast asking the user to sign in again. Let it use the default auto-dismiss timing rather than making it persistent; page cleanup must not remove it during the redirect.

## Message Space Reservation

- Reserve space for inline messages, field statuses, and modal errors using the longest configured string for that slot, not arbitrary fixed heights or widths. Include field-label prefixes when sizing validation messages.
- Render the placeholder text in a non-selectable, invisible `div` with `aria-hidden="true"`, `visibility: hidden`, `user-select: none`, and `pointer-events: none`. Do not use `display: none` or the `hidden` attribute, which would remove its layout contribution.
- Layer the placeholder and actual message in the same CSS grid cell (`grid-area: 1 / 1`) with matching typography and wrapping. Keep the placeholder invisible and excluded from the accessibility tree even when a real message is present; only real messages receive live status/alert roles.
- Derive reservation strings from the editable configuration so copy changes update the reserved space. Allow unexpectedly long server errors or multiple errors to remain readable rather than clipping them to the placeholder's size.

## Page Widths and Dashboard Layout

- Keep the app shell uncapped. Apply width limits in the pages that need them rather than adding dashboard exceptions to the shell.
- Existing `UiPage`, `ProfilePage`, and `ChangelogPage` use a `64rem` maximum width. `LoginView` keeps its narrower `32rem` maximum. Do not automatically impose these limits on new pages.
- Dashboard table cards span the available desktop width. Align dashboard section headings and empty-state text within a centered `64rem` column without constraining the cards.
- Give dashboard section headings the same CSS size, weight, and spacing, even when their semantic heading levels differ.
- Render dashboard empty states in full-width `Card` components matching the table cards, using the shared `EmptyState` component. Do not nest cards.
- Use `useDocumentDeletion` (from `@components/DeleteDocumentModal`) for document delete confirmation; render its `deleteModal` and pass `requestDelete`/`deletingId` to `DocumentTable`.
- Join conditional class names with `cx` from `@services`. The global theme provides the `:focus-visible` outline; components override only `outline-offset` or color when needed.

## Document Tables

- Allow only the document title column to wrap; keep other columns on one line. Match faint side borders to the between-row separators.
- Render titles as plain text and make rows with a document destination clickable and keyboard navigable. Delete and assignment actions, including their cell padding, must not trigger row navigation.
- Show `DocumentTableSkeleton` inside cards while dashboard documents load, matching the relevant table columns. Use non-interactive placeholders, an accessible loading status, and reduced-motion-aware animation. Replace skeletons only when data loads successfully; on failure, keep them visible and show a persistent retry toast.
- `DataTable` and `DocumentTable` scroll horizontally, which clips absolutely positioned descendants. Position menus or popovers inside table cells with `position: fixed` from the trigger's bounding rect, and close them on scroll and resize, as `VersionTagPicker` does.

## Plain, Nested CSS

- Do not use Tailwind. Express styling in ordinary `.css` files, not utility-class strings or JavaScript `classes` objects containing utility lists.
- Do not reintroduce Tailwind dependencies, Vite plugins, imports, `@theme`, `@utility`, or `@apply` directives.
- Keep shared fonts, design tokens, and base/reset styles in the global theme stylesheet using standard CSS such as `:root` custom properties.
- The main component class matches its name exactly in PascalCase, such as `.DocumentTable`, `.UiPage`, or `.LoginView`. This is the component-level CamelCase convention discussed in this session.
- Scope child styles with native CSS nesting under that root. Use short local classes such as `.item`, `.rowEnd`, `.labelRow`, and `.actions`, not BEM-style prefixes such as `.UiPage__item`.
- When the element itself is a sufficient selector, target it directly within the component root. For example, use nested `h1`, `h2`, and `h3` selectors instead of redundant `.h1`, `.heading`, or `.UiPage__h3` classes.
- Use short variant/state classes, scoped beneath the owning component. For states on the current element, use selectors such as `&.primary`, `&.open`, or `&.visible`, not `.Button--primary` or `.ToastProvider__item--visible`.
- Keep hover, focus, disabled, validation, and transition styles scoped to their owning elements. Update both CSS selectors and JSX class expressions together, including dynamically constructed classes.
- Nest media queries within the owning component. Use `&` to target the current root within a nested query; repeating `.Footer` there would target a descendant instead of the root.
- Every shortened class must have the intended component root as its ancestor. For components with sibling panels or overlays, use an appropriate root wrapper when needed rather than leaving generic selectors global. Preserve refs, focus management, `inert`, ARIA attributes, and stacking behavior.
- Shared components render inside the page's DOM, including `ConfirmDialog`, so a page rule such as `.DocumentPage .actions` also styles a dialog's `.actions`. Scope page rules for generic class names under the element that owns them (`.top .actions`), not directly under the page root.

```tsx
import "./UiPage.css";

export const UiPage = () => (
  <div className="UiPage">
    <h1>UI Primitives</h1>
    <div className="item">
      <h3>Buttons</h3>
    </div>
  </div>
);
```

```css
.UiPage {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  h1 {
    font-size: 1.5rem;
  }

  h3 {
    font-size: 1.125rem;
  }

  .item {
    padding: 1rem;
  }
}

.Button {
  &.primary {
    background: var(--color-nasa-blue);
  }
}

.Footer {
  @media (max-width: 40rem) {
    & {
      flex-wrap: wrap;
    }
  }
}
```

## Refactoring and Verification

1. Read the current files before editing, especially when the user has made concurrent changes. Preserve their edits and existing behavior.
2. Rename related files, folders, stylesheet imports, exported symbols, barrel exports, consumer imports, route elements, root/child selectors, and JSX class expressions consistently. Do not leave duplicate old implementations or stale imports.
3. Ensure casing is correct on disk as well as in imports. Windows can hide case mismatches that fail TypeScript checks or builds on case-sensitive systems.
4. Run a focused build after changes. Use this machine's Bun runtime for JavaScript commands (`bun`, `bun run`, and `bunx`), not an assumed `node`, `npm`, or `npx` installation.
5. For styling changes, check the affected UI in the browser at desktop window sizes, including a half-screen width (about `900px`). Check wrapping and overflow as well as relevant variants, disabled and validation states, drawer focus/keyboard behavior, toast transitions, and reduced-motion styles. Mobile checks are not required unless explicitly requested.
6. Preserve the CSS property actually being animated. Drawer and toast movement use the individual `translate` property, so their transitions must include `translate`, not only `transform`.
7. For form feedback changes, compare field and button positions across loading, loaded, saving, saved, and configured error states. Verify placeholder text is absent from the accessibility tree and cannot be selected, loading inputs actually pulse, ordinary disabled inputs remain static, reduced motion is respected, and Escape still works after a pending request fails.
