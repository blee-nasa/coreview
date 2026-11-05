---
name: react-conventions
description: 'React conventions for CoReview. Use when creating, editing, renaming, or reviewing React components, pages, views, app components, context providers, TSX files, barrel exports, or component CSS. Covers PascalCase filenames, arrow functions, Page/View naming, sibling stylesheets, and native nested CSS without Tailwind.'
---

# React Conventions

Apply these conventions to all React components, including pages, alternative views, app components, and context providers. Use `DocumentTable` as the reference for a styled component's file structure, stylesheet import, root class, and named export.

## Names and Functions

- Match each component's filename to its actual exported name and case: `DocumentTable.tsx`, not `document-table.tsx` or `documentTable.tsx`.
- Use PascalCase for component names, component folders, and matching TSX/CSS basenames.
- Use arrow functions for components, providers, hooks, and component-local helpers and event handlers. Use `async` arrows for asynchronous handlers.
- Export components by name and expose folder-based components through `index.ts` barrels.
- These rules also apply outside the `components` directory. For example, use `App.tsx`, `AppProviders.tsx`, `AppRoutes.tsx`, and `SessionProvider.tsx`, not lowercase generic filenames.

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
- Consumers should import through the component folder/barrel, rather than reaching into the implementation file.
- Components without styles can remain single PascalCase TSX files. Do not create empty CSS files or unnecessary folders for providers, contexts, or unstyled pages.
- Providers that do render styled UI, such as metadata errors or a toast stack, follow the same styled-component folder convention.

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
5. For styling changes, check the affected UI in the browser at desktop and mobile sizes. Check responsive wrapping and overflow as well as relevant variants, disabled and validation states, drawer focus/keyboard behavior, toast transitions, and reduced-motion styles.
6. Preserve the CSS property actually being animated. Drawer and toast movement use the individual `translate` property, so their transitions must include `translate`, not only `transform`.
