# UniFy

UniFy is a Next.js (React) starter app that demonstrates a small UI system, theming, and a Postgres + Prisma data layer. It includes Tailwind CSS themes, UI primitives (button, table, dropdown), a theme toggle, and a simple Prisma-backed example that lists universities.

## Key files

- App layout & fonts: [src/app/layout.tsx](src/app/layout.tsx)
- Home UI: [src/app/page.tsx](src/app/page.tsx)
- Data page (Prisma): [src/app/data/page.tsx](src/app/data/page.tsx)
- Theme toggle: [src/components/ui/theme-toggle.tsx](src/components/ui/theme-toggle.tsx)
- Theme provider: [src/providers/theme-provider.tsx](src/providers/theme-provider.tsx)
- Prisma client wrapper: [src/lib/prisma.ts](src/lib/prisma.ts)
- Tailwind theme: [src/styles/tailwind-theme.css](src/styles/tailwind-theme.css)
- Prisma schema & seed: [prisma/schema.prisma](prisma/schema.prisma), [prisma/seed.ts](prisma/seed.ts)
- Docker & compose: [DOCKERFILE](DOCKERFILE), [compose.yml](compose.yml)
- npm scripts & deps: [package.json](package.json)
- PR template: [.github/PR_Template.md](.github/PR_Template.md)

## Prerequisites

- Node.js (recommended same major used in Docker: Node 24.x) or at least Node 18+ for local dev.
- npm (comes with Node) or use the included Docker workflows.
- Postgres (local install or Docker). The project expects a Postgres instance reachable at DATABASE_URL.
- (Optional) Docker & Docker Compose if you want to run via containers.
- Environment variables configured in a .env file (see example below).

Example .env (create at project root)

```env
DATABASE_URL=postgresql://user:password@localhost:5432/unify_db
PG_PORT=5432
APP_PORT=3000
```

## Local development — step by step

1. Clone the repo and open project root.
2. Install dependencies:

```bash
npm install
```

3. Generate Prisma client:

```bash
npm run prisma:generate
```

4. Create / migrate the database (development):

```bash
npm run prisma:migrate:dev
```

This runs Prisma migrate dev which will create the `Universities` table based on prisma/schema.prisma.

5. Seed the database (optional):

```bash
npm run prisma:seed
```

The seed script is at [prisma/seed.ts](prisma/seed.ts) and inserts sample universities.

6. Start the dev server:

```bash
npm run dev
```

Open http://localhost:3000 — the UI pages are at the root and `/data` (the Prisma-backed page).

**Docker (recommended for matching runtime)**

- Development using compose (uses the `dev` service, mounts code, runs prisma migrate & next dev):

```bash
npm run docker:dev
# or using docker compose directly:
docker compose -f compose.yml up dev
```

- Production build & run with Dockerfile:

```bash
docker build -t unify:prod .
docker run -e DATABASE_URL="postgresql://..." -p 3000:3000 unify:prod
```

The container entrypoint will run `prisma generate` and `prisma migrate deploy` if DATABASE_URL is set (see [docker-entrypoint.sh](docker-entrypoint.sh)).

## What this project includes / expectations

- Next.js 16 app (React 19) with server components where appropriate.
- Tailwind CSS v4, including a custom theme file ([src/styles/tailwind-theme.css](src/styles/tailwind-theme.css)) and global imports ([src/styles/globals.css](src/styles/globals.css)).
- UI primitives in [src/components/ui/\*](src/components/ui) (button, table, dropdown).
- Theme toggling via [next-themes] — provider in [src/providers/theme-provider.tsx](src/providers/theme-provider.tsx) and control [src/components/ui/theme-toggle.tsx](src/components/ui/theme-toggle.tsx).
- Prisma setup using a generated client at [src/generated/prisma](src/generated/prisma) (generator configured in [prisma/schema.prisma](prisma/schema.prisma)). The app uses a Postgres adapter (@prisma/adapter-pg).

## Common tasks / useful scripts (from package.json)

- Start dev server: `npm run dev`
- Build: `npm run build`
- Start production: `npm run start`
- Lint: `npm run lint`
- Prisma generate: `npm run prisma:generate`
- Prisma migrate dev: `npm run prisma:migrate:dev`
- Prisma seed: `npm run prisma:seed`
- Docker/compose helpers: `npm run docker:dev`, `npm run docker:prod`, etc.

## Environment & DB notes

- Ensure DATABASE_URL points to a PostgreSQL database. Local Postgres or the Docker `db` service in compose.yml both work.
- The Docker dev service will run `npx prisma migrate dev` automatically on start (see `compose.yml`).

## How to contribute

- Branch naming:

  - feature branches: `feature/feature-name`
  - bugfix branches: `fix/fix-name`
  - chores: `chore/chore-name`

- Commit message convention (example you provided):

  - `feature(feature-name): added new feature that...` (use past perfect tense in commit description)
  - Keep subject concise and use imperative/past-perfect tense for the extended message if needed.

- PRs:

  - Use the provided PR template: [.github/PR_Template.md](.github/PR_Template.md)
  - Request at least one reviewer, include testing steps, and ensure no console warnings.

- Coding style:
  - Follow TypeScript strictness (tsconfig.json has strict enabled).
  - Use the existing UI primitives in [src/components/ui](src/components/ui) when possible.
  - Use the `cn` helper from [src/lib/utils.ts](src/lib/utils.ts) for className merging.
  - Run linter before opening PR: `npm run lint`

## Testing & QA

- There are no automated tests configured in the repository by default. Add unit tests and integrate with the existing structure if needed.
- Manual testing: run dev server and verify UI pages:
  - Home: `/`
  - Data (Prisma-backed list): `/data`

## Troubleshooting

- Prisma client errors: run `npm run prisma:generate`.
- DB connection errors: ensure DATABASE_URL is correct and Postgres is running (or use Docker).
- Tailwind/CSS not updating: ensure PostCSS / tailwind plugin installed and that your editor respects PostCSS config ([postcss.config.mjs](postcss.config.mjs)).

## Extras / Notes

- This project includes a Docker-based entrypoint that will attempt to wait for Postgres, run `prisma generate`, and apply migrations before starting (see [docker-entrypoint.sh](docker-entrypoint.sh)).
- The Prisma client is created in [src/lib/prisma.ts](src/lib/prisma.ts) and uses `@prisma/adapter-pg` with a global cache for dev reload safety.

## Questions / custom conventions

- I included your branch & commit conventions above. If you want to enforce additional rules (PR size, labels, required checks, or a specific license), tell me and I will add them.
- If you want a badge section (CI, coverage, DockerHub), provide the endpoints and I will add badges.
