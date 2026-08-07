# DevBoard

A simple project/task tracker — React frontend, Go backend, PostgreSQL database, all containerized.

> **Branch:** `feat-docker` — basic single-stage Docker setup for local development.

---

## Tech Stack

React (Vite) · Go · PostgreSQL 16 · Docker Compose

---

## Prerequisites

- [Docker](https://www.docker.com/products/docker-desktop/) (includes Docker Compose)

No need to install Node, Go, or Postgres locally — everything runs in containers.

---

## Quick Start (Docker Compose)

```bash
git clone <your-repo-url>
cd <repo-folder>
git checkout feat-docker

cp .env.example .env
docker compose up --build
```

Open **http://localhost:8080**.

| Service  | Address                      |
| -------- | ----------------------------- |
| Frontend | http://localhost:8080         |
| Backend  | http://localhost:8081/health  |
| Postgres | localhost:5432                |

Stop:

```bash
docker compose down       # add -v to also wipe the database
```

---

## Manual Setup (optional, for understanding how it works)

<details>
<summary>Click to expand</summary>

```bash
# 1. Create a shared network
docker network create devboard-net

# 2. Build images
docker build -t devboard-frontend ./frontend
docker build -t devboard-backend ./backend

# 3. Run Postgres
docker run -d --name postgres --network devboard-net \
  -e POSTGRES_USER=devboard -e POSTGRES_PASSWORD=devboard -e POSTGRES_DB=devboard \
  -v "$PWD/init/postgres":/docker-entrypoint-initdb.d:ro -p 5432:5432 postgres:16-alpine

# 4. Run backend
docker run -d --name backend --network devboard-net \
  -e PORT=8080 \
  -e POSTGRES_URL="postgres://devboard:devboard@postgres:5432/devboard?sslmode=disable" \
  -p 8081:8080 devboard-backend

# 5. Run frontend
docker run -d --name frontend --network devboard-net -p 8080:5173 devboard-frontend
```

Container names matter here: the backend looks for the database as `postgres`, and the frontend looks for the API as `backend`. This only works because all three share the `devboard-net` network — which Compose handles for you automatically.

</details>

---

## Project Structure

```
.
├── docker-compose.yml
├── .env.example
├── backend/          # Go API
├── frontend/         # React app
└── init/postgres/    # DB schema + seed data
```

---

## Notes

- Dockerfiles are currently **single-stage** (simple, dev-friendly). Optimized multi-stage builds are available on the `feat-k8s` branch.