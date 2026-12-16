# Fit Gym — Assignment 4: Authentication & Authorization

A separate classroom module extending Assignment 3. It adds registration, bcrypt password hashing, JWT authentication, user/admin authorization, and a working browser login and protected dashboard. Database queries and CRUD endpoints from Assignment 3 remain available to authenticated admins. The user interface is served by Express at the same origin to simplify the local demonstration. Assignment 5 will integrate the full public gym website and CRUD dashboard.

## Architecture

```text
Browser (register/login/dashboard) or Postman
                    |
                  Express
                    |
        bcrypt password verification
        JWT issuance and signature verification
        Authentication middleware: verify JWT + look up user
        Authorization middleware: enforce Admin/User
                    |
                Mongoose
                    |
           MongoDB Atlas
           fitgym_assignment4
        users | members | enquiries
```

## Setup on Windows (PowerShell)

Stop the previous Assignment 3 backend with Ctrl+C (both use port 5000). Extract this ZIP into a separate folder. Open the new project root in VS Code.

```powershell
cd server
npm ci
```

Copy your working Assignment 3 .env file to this server folder privately. If your two extracted assignment folders are siblings:

```powershell
Copy-Item "..\..\Fit_Gym_Assignment_3\server\.env" ".env"
notepad .env
```

Otherwise manually copy the file or use the .env.example template and paste the working MongoDB URI. Leave MONGO_URI unchanged; the same cluster is used. Change DB_NAME to fitgym_assignment4 to isolate the data. Make sure there is only one line per setting. Generate a new signing secret:

```powershell
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy the generated secret into the .env file. Do not share or screenshot the secret, URI, passwords or JWTs. The final .env should contain:

```dotenv
MONGO_URI=YOUR_ACTUAL_WORKING_MONGODB_URI
DB_NAME=fitgym_assignment4
PORT=5000
JWT_SECRET=YOUR_NEW_RANDOM_SECRET
```

Use a database user with read/write permission for this database. Because the previous URI's password and admin key were exposed in conversation, rotate those credentials and update any original deployment that uses them before reuse. Never commit .env.

## Create your admin and run

```powershell
npm run create-admin
```

The script creates admin@fitgym.example with a random password displayed once; save it privately. Admin creation is only available as this local, trusted CLI. Normal public signup always creates a User account; users cannot grant themselves Admin access. If the email already exists, create a different admin using `npm run create-admin -- another-admin@fitgym.example`. Do not rerun the script unnecessarily.

```powershell
npm start
```

Open http://127.0.0.1:5000/ in a browser. Register a fictional User, log in, view the User Dashboard, log out, log in with the generated Admin credentials, view the Admin Dashboard. Both dashboards obtain protected data from the API.

## Database schema

- users: _id, name, email (unique, normalized), passwordHash (bcrypt, excluded by default), role (user/admin), createdAt, updatedAt.
- members and enquiries: retained from Assignment 3 for admin-only CRUD and aggregation.
- Authentication: JWT HS256 with random signing secret, one-hour expiration, issuer and audience validation. Current role is always loaded from MongoDB after token verification.
- The demonstration stores the token in sessionStorage, checks it on reload and deletes it on logout. Logout clears the browser session but does not revoke an already-issued JWT server-side. Use a short-lived token and production-grade session/revocation strategy for a real deployment.
- Registration and login have basic rate limiting. Run this module on localhost only. Production deployment additionally requires HTTPS and appropriate hardening.

## Endpoints

| Method | Endpoint | Access |
|---|---|---|
| GET | / | Login / register dashboard UI |
| GET | /api/health | Public health check |
| POST | /api/auth/register | Public, user role only |
| POST | /api/auth/login | Public |
| GET | /api/auth/me | Authenticated user/admin |
| GET | /api/user/dashboard | Authenticated user/admin |
| GET | /api/admin/dashboard | Admin only |
| GET/POST | /api/members, /api/enquiries | Admin only |
| GET/PUT/DELETE | /api/members/:id, /api/enquiries/:id | Admin only |
| GET | /api/members/stats | Admin only, aggregate by plan |

Example public registration:
```json
{"name":"Demo User","email":"demo@example.com","password":"DemoPass123!"}
```
Use HTTP Authorization header `Bearer <token>` for protected APIs. Status codes: 201 created; 200 success; 400 validation failures; 401 missing, invalid or expired token/incorrect credentials; 403 insufficient privileges; 409 duplicate email.

## Postman

Import the original JSON collection from the postman folder. Before running, open its Variables tab or create a local Postman environment; set adminEmail to the email from create-admin (default admin@fitgym.example) and adminPassword to your generated password privately. Do not export/share your local values, generated tokens or passwords. Use the clean JSON from the ZIP for submission. Run all 22 requests in the default order with one iteration. Each run registers a new fictional User. It deletes the temporary member it creates. The admin remains.

Expected: 22 requests, 58 assertions, 0 failures when correctly configured. Observe the 401 vs 403 vs 200 responses. You may optionally run `npm test` for unit tests. `npm run test:postman` uses POSTMAN_ADMIN_EMAIL and POSTMAN_ADMIN_PASSWORD environment variables for local CLI testing; the GUI is recommended.

## Google Classroom

Submit source ZIP without .env or node_modules, original Postman collection, branch link, and screenshots of:
- backend connection (not admin creation password output)
- Registration and Login UI (do not show password)
- User dashboard and Admin dashboard
- Postman collection report (all assertions passed), 401/403/200 authorization examples
- Atlas users collection (show only name, email, role; do not disclose passwordHash)
- GitHub assignment-4 branch after successful push

## GitHub

From the project root (not server):
```powershell
git init -b assignment-4
git add .
git status
git commit -m "Assignment 4 - JWT Authentication and Role-Based Authorization"
git remote add origin https://github.com/shubhamraykar100-bot/fit-gym.git
git push -u origin assignment-4
```

Ensure .env and node_modules are absent from staged files. Keep the assignment branches separate. If assignment-4 already exists remotely, inspect its history rather than force pushing.


## Development test results

- 11/11 unit tests passed.
- 22 requests, 58/58 Postman assertions passed using Newman against a real temporary local MongoDB 7.0.14 database.
- Five frontend interaction checks (registration, user login, stored token, logout, admin login/dashboard) passed in a DOM simulation using the real HTTP API.
- Full visual browser rendering was not verified because the local browser binary was unavailable. Test the screens in your own browser. Your Atlas database connection requires your private credentials and has not been tested by the developer.
