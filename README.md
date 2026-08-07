# DevBoard

A simple project/task tracker — React frontend, Go backend, PostgreSQL database, all containerized.

> **Branch:** `feat-docker` — basic single-stage Docker setup for local development.

<img width="1907" height="962" alt="booom" src="https://github.com/user-attachments/assets/227d5fb0-bcc1-42f6-945f-9254db688906" />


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

Quick sanity check that the backend and database are wired up correctly:

<img width="1917" height="442" alt="dbrunning2" src="https://github.com/user-attachments/assets/40cd8006-b3cf-48d1-ae03-b306c8363102" />


Stop:

```bash
docker compose down       # add -v to also wipe the database
```

---

## Manual Setup (optional, for understanding how it works)

<details>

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

Containers up and running:

<img width="1306" height="277" alt="finalcontainers" src="https://github.com/user-attachments/assets/d24fc061-87e5-4bfb-8317-a5f73d7ab932" />


Frontend before any project data is added:

<img width="1907" height="902" alt="frontend-UI" src="https://github.com/user-attachments/assets/44fd3873-0c0a-4d82-b5f3-4364d90fb923" />

Frontend, backend, DB in same network:

<img width="932" height="500" alt="networkinspect" src="https://github.com/user-attachments/assets/6023429f-de5c-4961-b4e0-4f24d762c57e" />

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
