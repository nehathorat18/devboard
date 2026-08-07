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

## Results

**CI job passing** — lint, build, and test steps all succeed before the image is pushed:

<img width="1881" height="856" alt="1ci-completed" src="https://github.com/user-attachments/assets/3743ae86-e1f9-4b21-b4d2-e0e4bc55c1a3" />


**Images pushed to Docker Hub:**

<img width="1837" height="871" alt="2-dockerhub" src="https://github.com/user-attachments/assets/a2737e36-61af-429e-9f7f-2af25c2a89e1" />
<img width="1856" height="882" alt="3-dockerhub" src="https://github.com/user-attachments/assets/4b6eedc4-ef78-4dfa-a7f9-d071b40ff64e" />


**Full pipeline (CI → CD) completed successfully:**

<img width="1887" height="492" alt="4-cicdpipelinecompleted" src="https://github.com/user-attachments/assets/70858c04-4c7d-43ad-a135-8f95c9044276" />


**Containers running on the self-hosted server after deploy:**

<img width="1897" height="252" alt="5" src="https://github.com/user-attachments/assets/574c76ac-c0b3-4538-9fdb-7ad3092c9425" />


**The app, live:**

<img width="1887" height="957" alt="6 done" src="https://github.com/user-attachments/assets/c4cdf571-a382-446b-80cf-01605ea38a80" />


---

## Notes

- Both Docker images are tagged `:v2` — update the tag in the workflow as you version releases.
- The CD job assumes the self-hosted server already has network access to Docker Hub and the ports used by `docker-compose.yml`.
