# Project architecture

## Application entry and routes

- `src/main.jsx` mounts the React application.
- `src/app/routes.js` is the central source for route paths.
- `src/app/router.jsx` maps authentication, workspace, logout, and not-found routes.
- The root route redirects to registration; the workspace is available at `/app`.

## Authentication UI

- `src/layouts/AuthLayout.jsx` provides the shared two-column responsive layout.
- `src/components/auth/AuthComponents.jsx` contains reusable fields, buttons, and page framing.
- `src/pages/auth/` contains the five independent screens: login, register, forgot password, OTP verification, and reset password.
- Formik manages the form state. The screens are a front-end preview only: no authentication provider, email delivery, or real OTP verification is connected.

## Feature modules

Feature code stays together under `src/features/`:

- `auth/store/` retains the browser demo-session state used by the workspace.
- `links/` owns bookmark and collection dialogs, cards, state, and validation.
- `settings/` owns the theme and layout preferences.

## Shared code

- `src/components/` contains UI pieces shared across pages.
- `src/lib/` contains the Axios client and small text-formatting helper.
- `src/styles/design-tokens.css` is the source of truth for the visual system.

## State and data

Zustand stores bookmarks, collections, the demo session, and appearance preferences. Persisted state uses localStorage, so data stays in the current browser.

The bookmark preview action calls Microlink through Axios to read public page metadata. No bookmark API or server-side database is currently connected.

## Styling and deployment

Tailwind CSS v4 is loaded through the Vite plugin. The authentication and workspace layouts use component CSS, with colors, sizing, spacing, typography, radii, and shadows shared through the central design-token file.

`vercel.json` rewrites application paths to the SPA entry point so nested routes can be opened or refreshed directly on Vercel.
