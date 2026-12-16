# Fit Gym — Assignment 7: Complete Full Stack Application

**Student:** Shubham Santosh Raykar · M.Tech Computer Engineering · PCCOE

A gym-management application built using React, Node.js, Express, MongoDB Atlas, JWT, Docker and GitHub Actions. This is a new, isolated branch of Assignment 6, with a membership approval workflow, enquiry resolution and admin analytics. Assignment 1–6 and the original website are not altered.

## Features and user roles

| User | Administrator |
| --- | --- |
| Register and sign in, with JWT-authenticated session | Sign in with a pre-created admin account |
| Apply for Basic, Standard or Premium membership | Review, approve, pause, resume or cancel memberships |
| Track own membership status | Search by exact email in the API, filter by plan/status |
| Submit enquiries and see admin replies | Reply to enquiries and resolve them |
| View own records, sign out | Manage records using edit/delete, view analytics and totals |

Membership workflow: **pending → active → paused → active**, with cancellation from pending, active or paused. Cancellation is terminal; a customer may submit a new membership request. Enquiry workflow: open, in progress, resolved; a nonblank reply is required to resolve. This application tracks membership requests and statuses, not attendance, payments, billing, or automated expiry.

## System architecture

```mermaid
flowchart TD
  U[User / Administrator] --> F[React UI - Vercel]
  F -->|HTTPS / JSON / Bearer JWT| B[Express REST API - Render Docker]
  B --> A[JWT verification and role middleware]
  A --> M[(MongoDB Atlas - fitgym_assignment7)]
  G[GitHub assignment-7] --> C[GitHub Actions tests and Docker build]
  C -->|Assignment 7 deploy hook only| B
  G -->|Vercel Git integration| F
```

### Database design
Three collections in a separate database: `fitgym_assignment7`.
- **users**: _id, name, unique email, private passwordHash, role (admin/user), createdAt, updatedAt.
- **members**: _id, optional ownerId referencing users, name, email, phone, plan (basic/standard/premium), status (pending/active/paused/cancelled), statusChangedAt, createdAt, updatedAt.
- **enquiries**: _id, optional ownerId referencing users, name, email, message, status (open/in-progress/resolved), reply, statusChangedAt, createdAt, updatedAt.

User-submitted records have an ownerId from the authenticated account. Admin-created manual records can remain unassigned. Owner IDs and password hashes are not returned by the public serialization. MongoDB records persist across server restarts. Aggregation produces counts by status and plan.

## Local setup (Windows PowerShell)

Extract the ZIP next to Assignment 6, so the paths are:
`D:\FY_M.Tech\Fullstack Lab\Fit_Gym_Assignment_7` and `...\Fit_Gym_Assignment_6`.

Stop the earlier local server/Docker container to free 5000. Use Node.js 22 (or compatible version).

```powershell
cd "D:\FY_M.Tech\Fullstack Lab\Fit_Gym_Assignment_7\server"
npm ci
npm run setup
npm run create-admin
npm start
```

The setup script copies only the MongoDB URI from the sibling Assignment 6 .env and generates a fresh JWT signing secret with database name **fitgym_assignment7**. Existing .env files are preserved. If necessary, use `npm run setup -- "path to Assignment 6 server/.env"`. If using an Atlas user restricted to Assignment 6, create a separate readWrite database user for Assignment 7 and edit the URI privately in server/.env. Never commit or submit .env, generated credentials or deploy hooks. Rotate previously exposed credentials.

Save the administrator email/password displayed at creation privately. If the admin email already exists, the script refuses to replace it; use the existing password or create another account via `npm run create-admin -- admin7@fitgym.example`.

Open http://127.0.0.1:5000/ and http://127.0.0.1:5000/api/health. The server includes a built same-origin frontend. For React development, open a separate terminal in client, run `npm ci` and `npm start` with the backend running. When changing frontend source, rebuild from client with `npm run build` and copy the new build contents into server/public before Docker builds. The deployed Render backend only needs its API; the separate Vercel site is the production frontend.

## REST API endpoints

| Method | Endpoint | Permission / action |
| --- | --- | --- |
| GET | /api/health | Public database readiness |
| POST | /api/auth/register | Public user registration only |
| POST | /api/auth/login | Login returns JWT and public user |
| GET | /api/auth/me | Authenticated profile |
| GET | /api/user/dashboard | Authenticated dashboard |
| GET, POST | /api/my/memberships | Read/create own membership |
| GET, POST | /api/my/enquiries | Read/create own enquiries |
| GET | /api/admin/dashboard | Admin counts and grouped analytics |
| GET, POST | /api/members | Admin list/create; filters email, plan, status, sort, order |
| GET | /api/members/stats | Admin aggregate by plan; filters email, plan, status |
| GET, PUT, DELETE | /api/members/:id | Admin read/edit/delete |
| PATCH | /api/members/:id/status | Admin only; body {"status":"active"} |
| GET, POST | /api/enquiries | Admin list/create; filters email, status, sort, order |
| GET, PUT, DELETE | /api/enquiries/:id | Admin read/edit/delete |
| PATCH | /api/enquiries/:id/status | Admin only; body {"status":"resolved","reply":"Please visit the gym."} |

All protected endpoints require an Authorization: Bearer JWT header. Invalid requests return 400, missing/invalid credentials 401, forbidden roles 403, missing records 404, invalid state transition/conflicts 409 and database outage 503. Passwords are bcrypt-hashed; login is rate limited; AJAX requests accept explicitly configured CORS origins. JWT expires after 1 hour; sessionStorage keeps the token only within the tab. The admin role is created outside public registration. Server-side status transitions are checked even if a request bypasses the UI.

## Testing

```powershell
cd server
npm test
```

The backend tests include validation, JWT, authorization, query processing, lifecycle transitions, Mongoose schema validation and real local HTTP tests with stubbed persistence. Frontend validation tests and production build results are also included. Full live database integration is not claimed by these unit/mock tests.

For live REST integration, start the Assignment 7 backend in one terminal. In a second terminal, from server:

```powershell
$env:POSTMAN_ADMIN_EMAIL = "admin@fitgym.example"
$env:POSTMAN_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Admin password" -AsSecureString)).Password
npm run test:postman
Remove-Item Env:POSTMAN_ADMIN_PASSWORD -ErrorAction SilentlyContinue
Remove-Item Env:POSTMAN_ADMIN_EMAIL -ErrorAction SilentlyContinue
```

Use your actual admin email. The exported Postman collection covers 62 requests and 163 assertions; it generates new fictional member identities and saves generated IDs/tokens for subsequent calls. The collection leaves sample records/accounts for screenshots; don't use personal data. The collection is also run against temporary MongoDB and the Dockerized server by GitHub Actions. Capture the actual result; do not reuse Assignment 6 screenshots.

### UI walkthrough
1. Register a fictional member and sign in.
2. Apply for a membership; open the dashboard to see Pending.
3. Submit a training enquiry; see Open.
4. Log out, sign in with the administrator role, open dashboard.
5. Manage the membership, set Active and Save status. Try Pause then Resume.
6. Switch to Enquiries, choose Reply, add a fictional reply and mark Resolved.
7. Return to the user account and verify Active membership and visible reply. Admin can see grouped status/plan counts and filter records.

## Docker, cloud and CI/CD

From project root with Docker Desktop running:
```powershell
docker compose up -d --build
docker compose ps
```
Use a separate Git branch `assignment-7`. The repository's original main branch is never modified. Use a separate Render Web Service `fitgym-assignment7-api`, Docker runtime, `assignment-7` branch, server root, Dockerfile `./Dockerfile`, health path `/api/health`, auto-deploy off. Set MONGO_URI, DB_NAME=fitgym_assignment7, JWT_SECRET, HOST=0.0.0.0 and the exact final Vercel domain as FRONTEND_URL. Allowlist Render outbound IP ranges in Atlas, rather than opening all IPs. Keep secrets private.

Create a **new Vercel project** named fitgym-assignment7. Set the production branch to assignment-7 and the root directory to client, Create React App, npm ci, npm run build, build output. Set REACT_APP_API_URL to the new Render URL, INLINE_RUNTIME_CHUNK=false, GENERATE_SOURCEMAP=false. These frontend values are configuration, not secrets. If Vercel import displays main folders, run the Vercel CLI from the repository root: `npx --yes vercel@latest link --project fitgym-assignment7`, choose the new project, connect repo, code directory client; then set production branch in Settings > Environments before pushing.

Copy the new Render deploy hook into GitHub Actions repository secret **RENDER_DEPLOY_HOOK_ASSIGNMENT7**. Never reuse Assignment 6's secret. The assignment-7 workflow tests, builds and runs the complete collection against an isolated MongoDB container before requesting a Render deploy of that tested commit. Vercel deploys separately via native Git integration. Push another commit to trigger both, then inspect Actions, Render and Vercel. The workflow is included but cloud deployment must be completed in your own accounts. Free-tier services may cold start.

## Submission
Upload ZIP, Postman JSON, GitHub assignment-7 link, actual deployed frontend/backend URLs, README, and screenshots of registration/login, member status and enquiry reply, admin analytics, MongoDB collections, Postman results, Docker, CI/CD and successful deployment. Never include secrets, temporary node_modules or test admin passwords.
