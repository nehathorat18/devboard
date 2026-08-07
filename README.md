# DevBoard — CI/CD (GitHub Actions)

Automated pipeline that tests, builds, and deploys the frontend and backend on every push.

> **Branch:** `feat-githubactions` — adds GitHub Actions CI/CD for building, testing, and deploying the app.

---

## How It Works

```
push → CI (lint, build, test) → build & push Docker images → CD (deploy via Compose)
```

- **`ci.yml`** — runs on push to `feat-githubactions`. Lints, builds, and tests both `frontend` and `backend`, then builds and pushes their Docker images to Docker Hub.
- **`cd.yml`** — triggered by CI after both jobs succeed. Pulls the new images on a self-hosted server and redeploys with Docker Compose.

---

## Jobs

| Job        | What it does                                                          |
| ---------- | ---------------------------------------------------------------------- |
| `frontend` | Install deps → lint → build → test → build & push Docker image        |
| `backend`  | Set up Go → `go fmt` → `go vet` → test → build & push Docker image    |
| `deploy`   | Runs after both jobs succeed; calls `cd.yml` to deploy                |

---

## Required GitHub Secrets & Variables

Set these under **Settings → Secrets and variables → Actions**:

| Name                  | Type     | Purpose                          |
| ---------------------- | -------- | --------------------------------- |
| `DOCKERHUB_USERNAME`   | Variable | Docker Hub login / image namespace |
| `DOCKERHUB_TOKEN`      | Secret   | Docker Hub access token           |

---

## Setting Up a Self-Hosted Runner (for CD)

The `cd.yml` workflow deploys using `runs-on: self-hosted`, so you need a server registered as a runner.

1. **Go to runner settings**
   In your repo: **Settings → Actions → Runners → New self-hosted runner**, and pick your server's OS.

2. **Download and configure the runner** (commands shown by GitHub, example for Linux):
   ```bash
   mkdir actions-runner && cd actions-runner
   curl -o actions-runner.tar.gz -L <download-url-from-github>
   tar xzf actions-runner.tar.gz
   ./config.sh --url https://github.com/<user>/<repo> --token <token-from-github>
   ```

3. **Install Docker & Docker Compose** on the runner server, since the deploy step needs them.

4. **Run the runner as a service** (so it survives reboots/logout):
   ```bash
   sudo ./svc.sh install
   sudo ./svc.sh start
   ```

5. **Prepare the deploy folder**
   Make sure the repo (with `docker-compose.yml` and `.env.example`) is present on the server at the path the workflow checks out to — the CD job runs `cp .env.example .env` before deploying, so `.env.example` must exist in the repo.

6. **Verify**
   Push to `feat-githubactions` — the runner should pick up the `deploy` job automatically once CI passes. Check **Actions** tab and the runner's **Settings → Actions → Runners** page (status should show "Idle" between runs).

---

## Notes

- Both Docker images are tagged `:v2` — update the tag in the workflow as you version releases.
- The CD job assumes the self-hosted server already has network access to Docker Hub and the ports used by `docker-compose.yml`.