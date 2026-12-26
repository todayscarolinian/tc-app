# Getting started

## Prerequisites

- Node.js 24 or later
- npm 11 (the repo pins `npm@11.19.1` in `packageManager`)
- Access to the TC Firebase project and a Herald API key, from a maintainer

## Install

```sh
git clone https://github.com/todayscarolinian/tc-app.git
cd tc-app
npm install
```

`npm install` also runs `lefthook install`, which sets up the pre-commit,
commit-msg and pre-push hooks. See [contributing.md](./contributing.md) for the
branch and commit rules they enforce.

## Workspaces

| Workspace                    | What it is                                | Dev port |
| ---------------------------- | ----------------------------------------- | -------- |
| `apps/tc-web`                | Public site and staff CMS (Next.js)       | 3003     |
| `packages/ui`                | Shared theme, fonts and shadcn components | —        |
| `packages/oxlint-config`     | Shared Oxlint presets                     | —        |
| `packages/typescript-config` | Shared `tsconfig` bases                   | —        |

## Run tc-web

1. Copy the env template:

   ```sh
   cp apps/tc-web/.env.example apps/tc-web/.env
   ```

2. Fill in `apps/tc-web/.env`:
   - **Firebase** (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`,
     `FIREBASE_PRIVATE_KEY`, `FIREBASE_STORAGE_BUCKET`): required. Both `dev`
     and `build` read Firestore. Generate a service account key in Firebase
     Console > Project Settings > Service Accounts. Keep the private key on
     one line with literal `\n` sequences, as the template shows.
   - **Herald** (`HERALD_INTERNAL_API_KEY`, `NEXT_PUBLIC_HERALD_AUTH_URL`,
     `NEXT_PUBLIC_HERALD_CORE_URL`): needed for `/staff`, which redirects to
     the Herald login. The public site works without a running Herald. See
     `apps/tc-web/src/lib/herald/README.md`.
   - **`NEXT_PUBLIC_SITE_URL`**: leave as `http://localhost:3003` locally.
   - **GA4** (`GA4_*`, `NEXT_PUBLIC_GA_MEASUREMENT_ID`) and
     **`ENABLE_ANALYTICS`**: optional. Leave analytics off locally.

3. Start the dev server:

   ```sh
   npm run dev --workspace tc-web
   ```

   Open <http://localhost:3003>.

Never commit `.env` files or service account JSON. `apps/tc-web/.gitignore`
ignores both.

## Common tasks

Run these from the repo root. Add `--filter=tc-web` to target one workspace.

```sh
npx turbo run build
npx turbo run lint
npx turbo run check-types
npx turbo run test
```

## Further reading

- Repo-wide decisions: [`docs/adr/`](../adr/)
- tc-web decisions and architecture: [`apps/tc-web/docs/`](../../apps/tc-web/docs/)
  — its ADRs are numbered separately from the root ones
