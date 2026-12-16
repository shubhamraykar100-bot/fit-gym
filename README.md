# Fit Gym — Assignment 5: Full Stack Integration

This standalone project integrates the four React pages from Assignment 1 with the Express CRUD and MongoDB backend and JWT authentication developed in Assignments 2–4. Users sign in before using Join Gym and Contact forms; they see only their own saved data. Admins can list, filter, update and delete membership and enquiry documents in their dashboard. The original website and previous assignment databases are not modified.

## Architecture

```
React frontend (Home, About, Services, Contact, Login, Dashboard)
    |  JSON over HTTP, Authorization: Bearer JWT
    v
Node.js + Express REST API
    | JWT authentication + database-backed role authorization
    | Mongoose models and CRUD queries
    v
MongoDB Atlas — fitgym_assignment5
    users | members | enquiries
```

## Start on Windows (PowerShell)

Extract this ZIP alongside Assignment 4. Stop any previous API using Ctrl+C in its terminal. Open this new project's root folder in VS Code.

```powershell
cd server
npm ci
npm run setup
```

The setup script privately copies the working Atlas URI from your sibling Assignment 4's server/.env, creates a new .env with DB_NAME=fitgym_assignment5 and generates a fresh JWT signing secret. It does not print credentials and does not change the previous assignment. It will not overwrite an existing .env. If your Assignment 4 folder has a different location:

```powershell
npm run setup -- "D:\path\to\Fit_Gym_Assignment_4\server\.env"
```

Alternatively, copy .env.example to .env and manually provide the actual Atlas URI, DB_NAME=fitgym_assignment5, PORT=5000 and a random JWT_SECRET (at least 32 characters). Generate one with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`. Keep all credentials private. Grant the database user access to the new database. Previously exposed credentials should be rotated before use.

### Create the Admin and run

```powershell
npm run create-admin
npm start
```

The script displays the new admin@fitgym.example password once. Save it privately (do not send it in chat or include it in a screenshot). If that account already exists, choose a different admin email using npm run create-admin -- another-admin@fitgym.example. Use a separate terminal for tests.

Open http://127.0.0.1:5000/ — the included compiled React frontend is served directly by Express, so you do not need to start a second server or rebuild the frontend for the lab demo.

## Demonstration

1. Open the website, select Login, register a new fictional User account and sign in.
2. On Home click Join Now, select a plan and submit a membership form. Account identity is taken from the authenticated user rather than trusting an editable email.
3. On Contact send an enquiry; both submissions are persisted in MongoDB.
4. Open Dashboard. Memberships and Enquiries tabs fetch the signed-in user's records. Refresh the browser to verify token storage and server-side validation. Logout clears the browser token.
5. Log in as the separately created Admin. Dashboard displays counts and all members/enquiries.
6. Edit a membership's plan or enquiry message; save changes. Delete a temporary record through the confirmation UI. Refresh data to see the database result. Regular Users cannot call Admin CRUD routes.
7. Log back in as the User to see updated data or deleted records disappear.

## API endpoints

| Method | Endpoint | Access / purpose |
|---|---|---|
| GET | /api/health | Health check |
| POST | /api/auth/register | Public registration (User only) |
| POST | /api/auth/login | Verify password and issue JWT |
| GET | /api/auth/me | Verify current account |
| GET | /api/user/dashboard | Authenticated profile |
| GET | /api/admin/dashboard | Admin counts |
| POST | /api/my/memberships | Authenticated membership submission |
| GET | /api/my/memberships | Current user's memberships only |
| POST | /api/my/enquiries | Authenticated contact submission |
| GET | /api/my/enquiries | Current user's enquiries only |
| GET/POST | /api/members | Admin list/create |
| GET/PUT/DELETE | /api/members/:id | Admin read/update/delete |
| GET | /api/members/stats | Admin aggregate membership plans |
| GET/POST | /api/enquiries | Admin list/create |
| GET/PUT/DELETE | /api/enquiries/:id | Admin read/update/delete |

Both form collections store ownerId referencing the account; it is not sent in API responses. Admin can edit contact fields but cannot change ownership via the normal CRUD body. JWTs expire after one hour, are verified against MongoDB, and are stored in sessionStorage for this educational demonstration. Logout clears the token locally; issued tokens expire naturally, rather than being server-revoked.

## Edit the React source

The editable frontend is client/src. The compiled browser files are in server/public. After changes, run these commands from the project root:

```powershell
cd client
npm ci
npm run build
```

The build command copies the React production build into server/public. Restart the backend and refresh the website. Optional separate React development mode: client npm start (proxy to the local Express server). The included prebuilt assets match the submitted source.

## Postman or Newman

Import the original JSON in the postman folder. Set local adminEmail/adminPassword variables to the freshly created Assignment 5 admin. Run 42 requests in order. For the more reliable Newman method (with the server still running), open a second PowerShell terminal in server, then:

```powershell
$env:POSTMAN_ADMIN_EMAIL = Read-Host "Admin email"
$env:POSTMAN_ADMIN_PASSWORD = [System.Net.NetworkCredential]::new("", (Read-Host "Admin password" -AsSecureString)).Password
npm run test:postman
Remove-Item Env:POSTMAN_ADMIN_PASSWORD -ErrorAction SilentlyContinue
Remove-Item Env:POSTMAN_ADMIN_EMAIL -ErrorAction SilentlyContinue
```

The collection uses two fictional User accounts per run, tests data isolation, updates and deletes temporary data. One membership and one enquiry remain for classroom screenshots. Keep the original clean collection for submission, not one containing live JWTs or credentials.

## Submission

- Source ZIP (without .env and node_modules) and GitHub branch link
- Clean Postman collection JSON and test summary screenshot (108 assertions, zero failed)
- Home membership form and successful submission screenshot
- Contact form and successful submission screenshot
- User dashboard and Admin dashboard screenshots
- Admin edit and delete action/result screenshots
- Backend connection and MongoDB collection screenshots (hide passwordHash, credentials and tokens)

From the extracted project root:
```powershell
git init -b assignment-5
git add .
git status
git commit -m "Assignment 5 - Full Stack Integration"
git remote add origin https://github.com/shubhamraykar100-bot/fit-gym.git
git push -u origin assignment-5
```

Ensure .env and node_modules are excluded before committing. Keep the branch separate. Do not force push or merge into main. This local classroom integration is not yet a cloud deployment; Docker and hosting are covered in Assignment 6.

## Verified development results

- Production React build compiled successfully.
- 11/11 unit tests passed.
- 42 requests, 108/108 assertions passed via Newman against real temporary local MongoDB 7.0.14.
- Compiled frontend interactions passed with a DOM simulation against the actual API. This checked registration, sign-in, membership, enquiry, dashboard records, JWT restoration, logout, Admin membership and enquiry editing/deletion.
- The simulation does not verify visual rendering in a full browser. Your own Atlas connection and browser visual appearance still require local verification.
