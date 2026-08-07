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

<img width="1222" height="452" alt="dbrunning1" src="https://github.com/user-attachments/assets/3d725844-a162-48b4-81bd-1101587016c7" />
<img width="1917" height="442" alt="dbrunning2" src="https://github.com/user-attachments/assets/44b819a8-a6b7-4958-a195-3e4b48bc23b5" />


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
<img width="1306" height="277" alt="finalcontainers" src="https://github.com/user-attachments/assets/a38fc70d-9bc9-4060-a5b1-dcb1bafe5872" />
<img width="1907" height="902" alt="frontend-UI" src="https://github.com/user-attachments/assets/2faebdd7-8982-4583-89f4-2d43711e253c" />
<img width="932" height="500" alt="networkinspect" src="https://github.com/user-attachments/assets/8464830a-999a-4722-80ad-8470230cf60b" />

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
