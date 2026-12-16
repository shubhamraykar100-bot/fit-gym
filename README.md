# Fit Gym — Assignment 6: Deployment & CI/CD

This is a separate deployment-focused branch of Assignment 5. The React frontend, Express API, JWT authentication, Admin/User dashboards and MongoDB operations remain available. It adds a Dockerfile, Docker Compose, Render deployment configuration, Vercel build configuration, exact-origin CORS validation, and a GitHub Actions CI/CD workflow. It is intentionally separate from the original Fit Gym website and all previous assignment databases.

## Deployment architecture

```
Vercel — React production frontend (assignment-6)
    |
    | HTTPS + JSON + Bearer JWT
    v
Render — Dockerized Node.js/Express REST API (assignment-6)
    |
    | MongoDB connection via private environment variable
    v
MongoDB Atlas — fitgym_assignment6
    users | members | enquiries

GitHub push → GitHub Actions → tests / React build / Docker build / API tests
                                       → Render deploy hook (tested commit)
GitHub push → Vercel Git integration → frontend production deployment
```

## 1. Local preparation (Windows / PowerShell)

Install and start Docker Desktop if not already installed: https://docs.docker.com/desktop/setup/install/windows-install/
Check Docker Desktop is running and stop any previous Assignment 5 server (Ctrl+C).

```powershell
docker --version
docker compose version
```

Extract this ZIP next to Assignment 5. Open the new folder in VS Code.

```powershell
cd server
npm ci
npm run setup
```

Setup reads your sibling Assignment 5 server/.env privately, creates a separate Assignment 6 .env, copies the URI, and generates a fresh JWT_SECRET. It never overwrites an existing file. It uses an unquoted URI compatible with Docker env-file parsing. If Assignment 5 was extracted elsewhere:
```powershell
npm run setup -- "D:\path\to\Fit_Gym_Assignment_5\server\.env"
```

If any previously exposed credentials are still active, rotate them before cloud deployment. Prefer a separate Atlas database user with readWrite on fitgym_assignment6 only. Update the local .env's MONGO_URI privately. Do not paste any secret in chat, GitHub, screenshots, or a frontend variable.

Create a separate application admin for the new database:
```powershell
npm run create-admin
```

Save the displayed credentials privately and clear the terminal before screenshots. If the default admin already exists, create a different admin with npm run create-admin -- another-admin@fitgym.example.

## 2. Containerize and run locally

From server, go back to the project root:
```powershell
cd ..
docker compose up -d --build
docker compose ps
docker compose logs --tail 30 backend
```

Open http://127.0.0.1:5000/api/health. Expected JSON: assignment 6, storage MongoDB, connected true. The included React build is also available at http://127.0.0.1:5000/. Take a screenshot of the healthy container in Docker Desktop or docker compose ps, and the health endpoint. The host port is published only to localhost. MongoDB Atlas is external, so the lab does not need a local database container.

Equivalent manual commands (use only if not using Compose):
```powershell
docker build -t fitgym-assignment6:local ./server
docker run -d --name fitgym-assignment6 -p 127.0.0.1:5000:5000 --env-file server/.env fitgym-assignment6:local
docker ps
```

If port 5000 is occupied, stop the earlier Assignment API/container. To stop this Compose stack: docker compose down. If testing directly with Node instead of Docker, keep HOST=127.0.0.1 locally. The final assignment requires the actual Docker container.

## 3. Push to GitHub (new branch)

From the project root:
```powershell
git init -b assignment-6
git add .
git status
git commit -m "Assignment 6 - Docker Deployment and CI CD"
git remote add origin https://github.com/shubhamraykar100-bot/fit-gym.git
git push -u origin assignment-6
```

Check the staged files first. server/.env, node_modules, Vercel local credentials and client/build must not be included; server/public prebuilt local frontend assets are included intentionally. Do not force push or merge into main. If GitHub rejects adding a workflow, authorize Git Credential Manager's workflow permission or use approved account access; do not paste a token into a command or chat.

The first push triggers the GitHub Actions CI job. It tests against a disposable MongoDB service, not your real Atlas database. If no Render deploy hook is configured yet, the deploy step reports that configuration is pending.

## 4. Deploy backend on Render

Create a NEW Web Service (do not alter your original Fit Gym service).
Use your connected GitHub repository, not the public-repository URL option, so branch integration works.

| Setting | Value |
|---|---|
| Repository | shubhamraykar100-bot/fit-gym |
| Branch | assignment-6 |
| Name | fitgym-assignment6-api (or available unique name) |
| Root Directory | server |
| Runtime / Language | Docker |
| Dockerfile Path | ./Dockerfile (relative to server) |
| Docker build context | . (relative to server) |
| Health Check Path | /api/health |
| Auto Deploy | Off (Actions deploy hook handles backend) |

Use an available free service if suitable; do not purchase a plan without reviewing it. Alternatively, the supplied render.yaml can be imported as a **new** Blueprint on assignment-6. Do not apply it to the original service.

Enter variables under Render Environment:
- MONGO_URI: same private valid Atlas URI for Assignment 6.
- DB_NAME: fitgym_assignment6
- JWT_SECRET: value from Assignment 6 server/.env, private.
- HOST: 0.0.0.0
- FRONTEND_URL: leave blank initially if the new Vercel domain is unknown, then update it in step 5.
- PORT: leave Render's automatic port or choose 10000.

Only Render and local server need the database URI and JWT secret. Never configure them in Vercel's public React environment. For Atlas, add the Render service's outbound IP ranges (Render service → Connect → Outbound) to Atlas Network Access. Keep your local current IP allowlisted too. Do not use unrestricted 0.0.0.0/0 for Atlas. Restrict the database user to the Assignment 6 database.

Once the service is live, open its public HTTPS URL followed by /api/health. Verify connected:true and assignment:6. Free services may need time to wake up.

## 5. Deploy frontend on Vercel

Create a **new** Vercel project connected to the same GitHub repo. Do not change your original deployment. Set root directory client, framework Create React App, install command npm ci, build npm run build, output directory build. Use client/vercel.json configuration.
In Project Settings → Environments → Production → Branch Tracking, select assignment-6. New projects may initially default to main; change the production branch before the final deployment. If the initial import cannot build from main, keep the new project, configure branch tracking and deploy assignment-6 (the root client exists on this branch).
Set these production environment variables:
- REACT_APP_API_URL = your NEW backend HTTPS Render URL (no trailing /api)
- INLINE_RUNTIME_CHUNK = false
- GENERATE_SOURCEMAP = false

Redeploy the new project. When its stable production URL is known, copy that exact origin (https://...vercel.app, without path) into Render FRONTEND_URL and apply/redeploy. Do not use the original Vercel URL or an arbitrary wildcard. Stable production domain is the one authorized; preview branch URLs are intentionally not allowed unless explicitly configured. Test login, membership and enquiry forms on the newly deployed Vercel frontend. If you see CORS errors, verify the exact production URL in Render and correct backend URL in Vercel, then redeploy the relevant service.

## 6. Configure CI/CD

A workflow is included at .github/workflows/assignment-6.yml. Every push to assignment-6 runs:
1. Backend unit tests.
2. Frontend tests and production build.
3. Docker image build.
4. Temporary MongoDB, Docker container readiness, CORS preflight, and 108 API assertions.
5. If all previous steps succeed and the hook secret exists, request a Render deployment of the tested commit.

Render: select the NEW backend service → Settings → Deploy Hook. Copy the private hook URL.
GitHub repository → Settings → Secrets and variables → Actions → New repository secret:
Name: RENDER_DEPLOY_HOOK
Value: the new backend's deploy hook URL.
No hook or database credential should appear in the repository source or log.

Vercel Git integration automatically deploys the frontend from pushes to its configured production branch. Its deployments are independent of the Actions backend gate (not gated by CI); Render deployments are gated by the workflow. The workflow sends a deployment request and does not claim that Render has completed the build. Verify the final status in the Render dashboard. Once both services and the secret are configured, trigger a new push:
```powershell
git commit --allow-empty -m "Trigger Assignment 6 CI CD"
git push origin assignment-6
```
Open GitHub Actions and follow test-and-build and deploy-backend. If initial Actions run happened before the secret was added, this new push is important. Watch Render Events and Vercel Deployments until their live states. Do not use a deploy hook for another service.

## 7. Test cloud APIs

The supplied Postman collection uses baseUrl. Set that value to the new Render URL and use the Assignment 6 Admin credentials privately. Run all 42 requests. Or in a terminal within server:
```powershell
$env:POSTMAN_BASE_URL = Read-Host "Render HTTPS URL"
$env:POSTMAN_ADMIN_EMAIL = Read-Host "Assignment 6 admin email"
$env:POSTMAN_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Admin password" -AsSecureString)).Password
npm run test:postman
Remove-Item Env:POSTMAN_ADMIN_PASSWORD,Env:POSTMAN_ADMIN_EMAIL,Env:POSTMAN_BASE_URL -ErrorAction SilentlyContinue
```

Use the original clean collection for submission. Use fictional data only. If repeated runs hit a 429 rate limit, wait for the rate-limit window rather than disabling it on the public service. For an isolated local demonstration, restarting your own local container resets the in-memory limiter.

## Submission evidence

- Source ZIP and assignment-6 GitHub branch link.
- Dockerfile and compose.yaml (included in source).
- Docker Desktop or docker compose ps screenshot showing running container; local /api/health output.
- Render service live screenshot and new backend HTTPS /api/health URL.
- Vercel deployment status screenshot and new frontend URL; working login/dashboard/form screenshot.
- GitHub Actions successful workflow and actual deployment results.
- MongoDB Atlas Assignment 6 database screenshot.
- Clean Postman collection and optional cloud test screenshot; hide all passwords, JWTs, deploy hooks and database connection strings.

## Verified development checks and remaining work

15/15 backend unit tests, 3/3 frontend tests and 42 requests with 108/108 Newman assertions passed against a real local MongoDB 7.0.14 instance. CORS preflight, disallowed-origin rejection, cross-origin login and JWT requests passed; frontend production builds worked in both same-origin mode and separate HTTPS API URL mode. YAML configuration parsed successfully. Docker CLI/daemon was unavailable in the development workspace, so the actual image build/container and GitHub Actions execution are not claimed as verified. The new Render and Vercel services must be configured and deployed by the account owner, then checked using the URLs and dashboards. No previously deployed services were changed.

## Official deployment guidance
- Docker Desktop for Windows: https://docs.docker.com/desktop/setup/install/windows-install/
- Render Docker: https://render.com/docs/docker
- Render web services: https://render.com/docs/web-services
- Render outgoing network ranges: https://render.com/docs/outbound-ip-addresses
- Render deploy hooks: https://render.com/docs/deploy-hooks
- Vercel branch tracking: https://vercel.com/docs/git
