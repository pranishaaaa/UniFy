# UniFy

UniFy is a Next.js (React) web app for finding, comparing and applying to universities, with a Postgres + Prisma data layer. Recommendations and the "Describe" search come from a separate Python service, [unify-recommendation](../unify-recommendation).

## Key files

- App layout & fonts: [src/app/layout.tsx](src/app/layout.tsx)
- Home page: [src/app/(marketing)/page.tsx](<src/app/(marketing)/page.tsx>)
- University search: [src/app/(frontend)/(user)/universities/page.tsx](<src/app/(frontend)/(user)/universities/page.tsx>)
- AI service client: [src/lib/fastapi.ts](src/lib/fastapi.ts)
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

Copy [.env.example](.env.example) to `.env` and fill it in. `DATABASE_URL` and `JWT_SECRET` are required.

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

This applies every migration in prisma/migrations.

5. Seed the database (optional):

```bash
npm run prisma:seed
```

[prisma/seed.ts](prisma/seed.ts) **replaces everything in the database** with the files in [prisma/data](prisma/data). It refuses to run when `NODE_ENV` is `production` or when the database has accounts that aren't demo accounts, unless `SEED_ALLOW_RESET=true`.

- Universities and programs are real. They come from official open data and are built by `catalog_pipeline` in unify-recommendation. Values the source doesn't publish are empty.
- Students and their preferences, applications, favorites and searches are simulated, and their accounts have `isDemo` set.

The public pages cache catalog totals for an hour, so they can lag behind a new seed.

6. Start the dev server:

```bash
npm run dev
```

Open http://localhost:3000.

## AI service

Set `FASTAPI_BASE_URL`, `FASTAPI_API_KEY` and `FASTAPI_API_KEY_HEADER` to the values the service uses. Without the service, keyword search and everything else keep working, and the pages say that recommendations are unavailable.

| Route | Who | What |
| --- | --- | --- |
| `POST /api/recommendations` | Student, Admin | `{ topN?, filters?: { country?, degreeType?, field?, maxTuitionUsd? } }`. Admins also send `studentId`. |
| `GET /api/universities/semantic-search` | Everyone | `q`, `limit`, `searchType`, `country`, `degreeType`, `field`. Returns universities, best match first. |
| `GET`, `POST`, `DELETE /api/search-history` | Student | Lists, adds to and clears your own history. |

These routes answer 503 when the service can't be reached and 502 when it answers with an error.

A signed-in student's searches are stored in `SearchHistory`: the last 100, without repeats. Students can clear them on the Universities page.

The service reads this database with its own login, which can't see names, contact details, messages or passwords. Create it after running the migrations, with psql 14 or newer:

```bash
RECOMMENDER_DB_PASSWORD='<long random value>' \
  psql "postgresql://postgres@localhost:5432/unify" -f prisma/sql/recommender-readonly-role.sql
```

**Docker (recommended for matching runtime)**

- Development using compose (uses the `dev` service, mounts code, runs prisma migrate & next dev):

```bash
npm run docker:dev
# or using docker compose directly:
docker compose -f compose.yml up dev
```

- Production build & run with Dockerfile:

```bash
docker build -f DOCKERFILE -t unify:prod .
docker run -e DATABASE_URL="postgresql://..." -p 3000:3000 unify:prod
```

To put UniFy online, see [DEPLOYMENT.md](DEPLOYMENT.md).

The container entrypoint waits for Postgres and runs `prisma migrate deploy` if DATABASE_URL is set (see [docker-entrypoint.sh](docker-entrypoint.sh)).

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
- Test: `npm run test`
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

## Troubleshooting

- Prisma client errors: run `npm run prisma:generate`.
- DB connection errors: ensure DATABASE_URL is correct and Postgres is running (or use Docker).
- Tailwind/CSS not updating: ensure PostCSS / tailwind plugin installed and that your editor respects PostCSS config ([postcss.config.mjs](postcss.config.mjs)).

## Extras / Notes

- This project includes a Docker-based entrypoint that will attempt to wait for Postgres and apply migrations before starting (see [docker-entrypoint.sh](docker-entrypoint.sh)).
- The Prisma client is created in [src/lib/prisma.ts](src/lib/prisma.ts) and uses `@prisma/adapter-pg` with a global cache for dev reload safety.
