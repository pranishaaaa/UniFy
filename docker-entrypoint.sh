#!/bin/sh
set -e

# Uses Node because the slim image has no netcat.
wait_for_postgres() {
  echo "Waiting for Postgres..."
  node -e '
    const net = require("node:net");
    const { hostname, port } = new URL(process.env.DATABASE_URL);
    const connect = () => {
      const socket = net.connect(Number(port || 5432), hostname);
      socket.once("connect", () => process.exit(0));
      socket.once("error", () => setTimeout(connect, 1000));
    };
    connect();
  '
  echo "Postgres is reachable."
}

if [ -n "$DATABASE_URL" ]; then
  wait_for_postgres

  echo "Applying migrations (prisma migrate deploy)..."
  npx prisma migrate deploy
else
  echo "DATABASE_URL not set; skipping migrations."
fi

exec "$@"
