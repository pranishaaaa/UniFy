# UniFy setup guide

How to get UniFy running on your machine. [README.md](README.md) has the project overview and describes the AI service.

## Prerequisites

- Node.js 24 (the version the Docker image uses)
- PostgreSQL, installed locally or through Docker
- Optional: the [unify-recommendation](../unify-recommendation) service, for recommendations and the "Describe" search

## Steps

### 1. Install dependencies

```bash
npm ci
```

### 2. Configure environment variables

Copy `.env.example` to `.env`. Set `DATABASE_URL` for your Postgres, and give `JWT_SECRET` a long random value.

### 3. Start the database

With Docker:

```bash
docker compose up db -d
```

Or create an empty database called `unify` on your own Postgres.

### 4. Create the tables

```bash
npm run prisma:generate
npm run prisma:migrate:deploy
```

### 5. Load the catalog and demo accounts

```bash
npm run prisma:seed
```

This replaces everything in the database, so it stops if it finds accounts that aren't demo accounts. If you seeded this database before and have registered test accounts since, run it once with `SEED_ALLOW_RESET=true`.

### 6. Start the app

```bash
npm run dev
```

Visit http://localhost:3000.

## Checks

```bash
npm run lint
npm run test
npx tsc --noEmit
npm run build
```

`npm run build` needs `DATABASE_URL` to be set, but doesn't connect to it.

## Troubleshooting

- **`Cannot resolve environment variable: DATABASE_URL`**: there is no `.env` yet. See step 2.
- **Cannot find module `@/generated/prisma`**: run `npm run prisma:generate`. Repeat it after every change to `prisma/schema.prisma`.
- **Authentication errors from Postgres**: check that Postgres is running, that the credentials in `.env` are right and that the database exists.
- **Recommendations or "Describe" are unavailable**: check that the AI service runs at `FASTAPI_BASE_URL` and uses the same API key. The server log has the reason.
