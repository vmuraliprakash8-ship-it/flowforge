# FlowForge – Workflow Automation Platform

FlowForge is a portfolio project for designing and managing business workflows. It uses Angular 19, standalone components, strict TypeScript, Angular Material, and SCSS.

## Getting started

Use Node.js 22.22.3 or newer on the 22.x line and npm. From the project root:

```bash
npm ci
npm start
```

Open `http://localhost:4200/` to view the app. Unauthenticated visits are redirected to the sign-in page.

## Demo sign-in

- Email: `admin@flowforge.dev`
- Password: `FlowForge!2026`

Authentication is a frontend-only mock. It stores a demo session marker in `sessionStorage` and is not suitable for production authorization.

## Current foundation

- Responsive application shell with sidebar, top navigation, and route-aware breadcrumbs.
- Lazy-loaded routes, protected app shell, login, profile, workflow management, and form builder pages.
- Typed workflow REST services for list, get, create, update, and delete, backed by an HTTP-interceptor mock API with persistent browser storage.
- Workflow listing with search, status filtering, pagination, create/edit/delete dialogs, and explicit loading, empty, and retryable error states.
- Reusable dynamic form builder with preview, required validation, and JSON configuration export.
- Drag-and-drop workflow editor with typed nodes, visual connections, structural validation, and save/load through the mock API.
- Angular Material theme and asynchronous animations.
- Strict TypeScript and template checking.

Workflow management and workflow-builder configuration use typed HTTP services and an interceptor-backed mock REST API. The mock API persists data in browser storage, so a backend can replace the interceptor without moving API calls into components. Dashboard data remains local mock data.

## Commands

```bash
npm start                   # Run the development server
npm run build               # Create a production build
npm test -- --watch=false   # Run unit tests once
```

## Source layout

- `src/app/core/` — app-wide authentication, layout, and infrastructure.
- `src/app/features/` — feature-owned pages and functionality.
- `src/app/shared/` — reusable UI and cross-feature pages.
- `src/styles.scss` — global design tokens and styles.
