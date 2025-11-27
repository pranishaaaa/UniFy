set -e

command -v nc >/dev/null 2>&1 || { echo "nc not found — make sure netcat is available in the image"; }

wait_for_postgres() {
  echo "Waiting for Postgres to be ready at ${DATABASE_URL:-unknown} ..."
  
  hostport=$(echo "$DATABASE_URL" | sed -n 's#.*@\(.*\):\([0-9]*\)/.*#\1:\2#p')
  host=$(echo "$hostport" | cut -d: -f1)
  port=$(echo "$hostport" | cut -d: -f2)

  if [ -z "$host" ] || [ -z "$port" ]; then
    echo "Cannot parse host/port from DATABASE_URL, skipping wait."
    return 0
  fi

  while ! (nc -z "$host" "$port"); do
    echo "Postgres ($host:$port) not ready; sleeping 1s..."
    sleep 1
  done

  echo "Postgres is reachable at $host:$port"
}

if [ -n "$DATABASE_URL" ]; then
  wait_for_postgres

  echo "Generating Prisma client..."
  npx prisma generate
  echo "Applying migrations (prisma migrate deploy)..."
  npx prisma migrate deploy
else
  echo "DATABASE_URL not set; skipping prisma generate/migrate."
fi

exec "$@"
