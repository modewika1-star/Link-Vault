<div align="center">

# 🔐 LinkVault | Personal Bookmark Manager

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_Project-2563EB?style=for-the-badge&logo=vercel&logoColor=white)](https://link-vault85.vercel.app/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=20232A)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

**Save useful links, organize collections, and access your workspace through a real API-backed authentication flow.**

</div>

## ✨ Overview

LinkVault is a responsive bookmark manager for saving, organizing, searching, and revisiting useful links. It combines a focused bookmark workspace with account registration, email verification, sign-in, and password recovery connected to the Link Vault Authentication API.

## 🚀 Workspace features

- Create, edit, favorite, and delete bookmarks.
- Organize saved links into named collections.
- Search, filter, and sort the bookmark library.
- Switch between grid and list layouts.
- Manage theme and workspace preferences.
- Responsive desktop and mobile interface.

## 🔐 Authentication flow

Five authentication pages are connected to the API through a shared Axios service layer and Yup validation.

| Flow | Endpoint | Behavior |
| --- | --- | --- |
| Register | `POST /auth/signup` | Creates an unverified account and sends a verification code. |
| Verify OTP | `POST /auth/verify-otp` | Verifies the email using a four-digit code. |
| Resend OTP | `POST /auth/resend-otp` | Shows remaining attempts and handles the one-hour 429 block. |
| Login | `POST /auth/login` | Saves the access token and opens the protected workspace. |
| Forgot password | `POST /auth/forgot-password` | Requests a password-reset code. |
| Reset password | `POST /auth/reset-password` | Validates the reset code and updates the password. |

The protected workspace checks the signed-in user through `GET /auth/profile`. Logging out removes the stored token and user profile.

### Validation and user feedback

- Required fields and valid email format.
- Password minimum 8 characters, one uppercase, one lowercase, one number, and one allowed special character from `@$!%*?&`.
- Matching password confirmation and exactly four numeric OTP digits.
- OTP resend limit of five attempts, with the API's remaining-attempt count displayed.
- A 429 response displays the backend message and disables resend during the one-hour block.
- Loading states, disabled submit buttons, and clear API success/error messages.

### Session behavior

- Default sign-in stores credentials in `sessionStorage`.
- **Remember me** stores credentials in `localStorage`.
- Axios adds a Bearer token to protected requests.
- Protected routes verify the profile before showing the workspace.
- Logout clears both storage locations.

## 🧰 Tech stack

| Area | Tools |
| --- | --- |
| UI | React 19, Tailwind CSS 4, React Icons |
| Build | Vite 8 |
| Routing | React Router 7 |
| Forms | Formik, Yup |
| API | Axios |
| State | Zustand |
| Quality | Node.js test runner, Oxlint |
| Deployment | Vercel |

## ⚙️ Getting started

### Requirements
- Node.js 22.12+
- npm

### Install
```bash
git clone https://github.com/modewika1-star/Link-Vault.git
cd Link-Vault
npm ci
```

### Configure the API

The API URL is read from an environment variable and is not hardcoded in the Axios service.

```powershell
Copy-Item .env.example .env
```

Your local `.env` should contain:
```env
VITE_API_URL=https://linkvault-opal-ten.vercel.app
```

Do not commit `.env`. The repository contains `.env.example` as a safe template.

### Run and verify
```bash
npm run dev
npm test
npm run lint
npm run build
```

## 🗂️ Project structure
```text
src/
├── app/                       # Route definitions and router
├── components/auth/           # Reusable authentication form components
├── features/
│   ├── auth/
│   │   ├── store/             # Persisted account session
│   │   └── validation/        # Yup auth schemas
│   ├── links/                 # Bookmark and collection workspace
│   └── settings/              # Theme and layout preferences
├── layouts/                   # Shared layout and protected route
├── lib/                       # Axios client and helpers
├── pages/auth/                # Register, OTP, login, forgot, and reset
└── services/authService.js    # Authentication API requests
tests/                         # Validation, API service, session, and app tests
```

## 💾 Data and scope notes

The supplied API reference documents authentication and profile endpoints, but does not define bookmark or collection CRUD endpoints. Bookmark and collection state therefore remains in browser storage through Zustand/localStorage; it is not synchronized to a server or across devices. Authentication is API-backed, while cloud bookmark sync is outside this assignment's API scope.

## 🔗 Links
- [Repository](https://github.com/modewika1-star/Link-Vault)
- [Live application](https://link-vault85.vercel.app/)
- [Authentication API](https://linkvault-opal-ten.vercel.app)

---

<div align="center">Created by <a href="https://7ijazi.vercel.app/"><strong>7ijazi</strong></a> · Made in 2026</div>


## 🔒 Security and backend limitations

- The API returns a JWT access token in the login response. The application stores it in sessionStorage by default, or localStorage only when Remember me is selected. Browser JavaScript can access either store; this is not an HTTP-only cookie session.
- The documented API does not provide a refresh-token endpoint. When the private profile request returns 401 or 404, the local session is cleared and sign-in is required again.
- Bearer authorization is attached only to GET /auth/profile. Public authentication requests and third-party Microlink metadata requests do not receive the LinkVault token.
- Google authentication requires a valid Google ID token and configured client ID. GitHub OAuth is not documented by this backend. Neither provider is represented as a working sign-in option in this application.
- The backend collection documents authentication and profile only. Bookmarks and collections remain device-local; account-scoped browser keys prevent one signed-in account from reading another account's local workspace, but do not provide cloud sync.
