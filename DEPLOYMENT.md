# Deploying UniFy

UniFy is three parts: this web app, its Postgres database, and the AI service ([unify-recommendation](../unify-recommendation)). Both apps ship as Docker images. This guide uses **Railway**, which runs all three in one project.

Why not Vercel for everything: chat and notifications keep connections open for as long as a page is, and the AI service needs about 1 GB of memory.

## 1. Push both repositories to GitHub

CI builds both Docker images. Wait until it is green.

## 2. Create the project on Railway

Use the Hobby plan or higher: the free plan allows 0.5 GB of memory per service, which is too little for the AI service.

1. **New project → Deploy PostgreSQL.** Keep the name `Postgres`.
2. **Add → GitHub repo → UniFy.** Name the service `web`.
3. **Add → GitHub repo → unify-recommendation.** Name it `ai`. Do not give it a public domain.

Create four secrets, each with `openssl rand -hex 32` (the admin password is your own choice, 16 to 32 characters).

**Variables for `web`**

| Name | Value |
| --- | --- |
| `DATABASE_URL` | `${{Postgres.DATABASE_URL}}` |
| `JWT_SECRET` | secret 1 |
| `FASTAPI_BASE_URL` | `http://${{ai.RAILWAY_PRIVATE_DOMAIN}}:8000` |
| `FASTAPI_API_KEY` | secret 2 |
| `RECOMMENDER_DB_PASSWORD` | secret 3 |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | your first admin account |
| `PORT` | `3000` |

**Variables for `ai`**

| Name | Value |
| --- | --- |
| `ENVIRONMENT` | `production` |
| `PORT` | `8000` |
| `DATABASE_URL` | `postgresql://unify_recommender:${{web.RECOMMENDER_DB_PASSWORD}}@${{Postgres.PGHOST}}:${{Postgres.PGPORT}}/${{Postgres.PGDATABASE}}` |
| `API_KEY` | `${{web.FASTAPI_API_KEY}}` |

## 3. Deploy `web` first, then `ai`

Before each release of `web`, Railway runs `prisma migrate deploy` and `npm run setup:production` (see `railway.json`). The first time, this adds 2,577 universities and about 119,500 programmes, creates the admin and creates the AI service's read-only login. Later runs only add what is missing.

`ai` cannot start before that login exists. If it was deployed too early, redeploy it.

Then open `web` → Settings → Networking → **Generate domain**.

## 4. Check

- `https://<your domain>/api/health` answers `{"status":"ok"}`.
- Sign up as a student. The dashboard shows "Popular starting points".
- Search for something with "Describe", or save preferences. The recommendations become personal.
- Log in as the admin, then remove `ADMIN_PASSWORD` from the variables.

## Good to know

- **Never run `npm run prisma:seed` on a live database.** It is for development: it deletes everything and creates accounts whose shared password is in this repository.
- **University accounts from the catalogue cannot be logged in to.** A university that joins signs up with its own account.
- **Backups:** switch on backups for the Postgres volume in Railway before you have real users.
- **Retraining:** once students are active, follow "Retrain" in the AI service's README and redeploy `ai`.

## Another host

Any host that runs Docker works. Build `DOCKERFILE` here and `Dockerfile` in unify-recommendation, give the AI service 2 GB of memory, set the variables above, and run `npx prisma migrate deploy && npm run setup:production` before the first start.
