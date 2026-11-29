# Modułownik — frontend

React + TypeScript + Vite single-page app for **Modułownik**, a community
platform for student dormitories. Talks to the
[`modulownik-backend`](../modulownik-backend) API.

## Stack

- React 19, React Router 7, TanStack Query, Zustand, Axios, lucide-react
- Vite (SWC) + TypeScript

## Features

- Public landing page → register → **email verification** → **onboarding**
  (campus → dorm → floor → module → room).
- Session that survives reloads (token + `initialize`), forgot/reset password.
- The app: dashboard, feed, events, marketplace, chat, module space (chores,
  shopping, finances), leaderboard, community modules, notifications, profile,
  settings.
- **Moderation**: admin panel (`/admin`) for bans and reports; report/block
  actions on posts and marketplace listings.
- **Account**: export all personal data as JSON and delete the account from
  Settings.
- Legal: privacy policy and terms.

## Local development

```bash
npm ci
npm run dev      # http://localhost:5173
```

Point the API at a running backend with `VITE_API_URL` (defaults to
`http://localhost:3000/api`):

```bash
VITE_API_URL=http://localhost:3000/api npm run dev
```

## Scripts

```bash
npm run dev         # dev server
npm run build       # tsc -b && vite build
npm run lint        # eslint (must pass)
npm run typecheck   # tsc --noEmit
npm run preview     # preview the production build
```

## Production / deployment

- `Dockerfile` builds the SPA and serves it with nginx, built with
  `VITE_API_URL=/api` so the browser calls the same origin.
- `nginx/default.conf` adds CSP, HSTS, `X-Content-Type-Options`,
  `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, proxies `/api/` to
  the backend, and derives the real client IP from `CF-Connecting-IP`.
- Exposure steps (tunnel, firewall, Cloudflare Access) are documented in the
  backend's [`docs/EXPOSURE.md`](../modulownik-backend/docs/EXPOSURE.md).
