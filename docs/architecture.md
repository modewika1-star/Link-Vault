# Project architecture

## Application entry and routes

- main.jsx mounts the React application.
- app/routes.js is the central source for route paths.
- app/router.jsx maps registration, login, email verification, password recovery, protected workspace, logout, and not-found routes.
- layouts/ProtectedRoute.jsx verifies the current session with GET /auth/profile before rendering the workspace.

## Authentication

- layouts/AuthLayout.jsx provides the shared responsive authentication layout.
- components/auth/AuthComponents.jsx contains reusable fields, password visibility controls, buttons, and four-digit OTP inputs.
- pages/auth contains the five independent screens: login, register, OTP verification, forgot password, and reset password.
- services/authService.js owns the documented authentication endpoint calls.
- lib/axios.js reads VITE_API_URL, adds a bearer token only to the private profile request, and clears a rejected session only when that private endpoint returns an authorization error.
- features/auth/store/useAuthStore.js stores the real API session, supports Remember me, and coordinates account-scoped workspace state.

## Feature modules

- features/links owns bookmark and collection dialogs, cards, state, validation, and account-scoped browser persistence.
- features/settings owns theme and layout preferences.

## Data boundaries

The supplied backend API documents authentication and profile routes only. Bookmarks and collections remain browser-local. The account-scoped storage adapter keeps workspace data isolated by authenticated account and migrates the legacy shared key to the first account that signs in. The application does not claim cross-device bookmark synchronization.

The bookmark preview feature may request public page metadata from Microlink. The LinkVault bearer token is not sent to that external service.

## Styling and deployment

The existing Figma-inspired UI is retained. Tailwind CSS v4 is loaded through the Vite plugin, and shared visual values remain centralized in styles/design-tokens.css.
