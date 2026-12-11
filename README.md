# Velo Frontend

React 19 + strict TypeScript frontend for the Velo tech event booking platform.

## Features

- Vite development/build setup and lazy-loaded React routes.
- Tailwind CSS v4 light SaaS theme with violet branding.
- Authentication and role-based route protection.
- TanStack Query caching, Axios API client, and normalized errors.
- React Hook Form + Zod validation.
- Event discovery/details, user dashboard/profile, organizer tools, admin console, loading states, toast notifications, and dialogs.

## Development

```bash
cp .env.example .env
npm install
npm run dev
```

## Verification

```bash
npm run build
npm run lint
npm run preview
```

## Environment Variables

Copy `frontend/.env.example` to `frontend/.env`.

| Variable | Options / format | When to use |
|---|---|---|
| `VITE_API_BASE_URL` | Absolute API URL; default `http://localhost:5000/api/v1` | Use local backend URL during development and deployed backend URL in staging/production. |
| `VITE_APP_NAME` | Non-empty string; default `Velo` | Change for custom branding or tenant-specific deployments. |

Vite exposes only variables prefixed with `VITE_`; restart the dev server after changing `.env`.
