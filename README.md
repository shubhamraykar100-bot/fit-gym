# Fit Gym Management System — Assignment 2
## RESTful Backend with Node.js and Express

**Course objective:** Build a backend REST API with CRUD operations, request validation, error handling and testing using Postman.

This isolated assignment uses the member and enquiry fields from the original Fit Gym project. The server stores records temporarily in arrays. **It does not use MongoDB, authentication or cloud deployment yet** — these belong to later assignments. The API is for local demonstration only; do not expose it publicly or submit real personal information. Assignment 1 and the existing main branch are unaffected.

### 1. Run in Windows PowerShell

Extract the ZIP into a new folder and open the folder containing this README in VS Code. Open a terminal:

```powershell
cd server
npm ci
npm start
```

You should see `Fit Gym Assignment 2 API running on http://127.0.0.1:5000`. Keep this terminal running. Open http://127.0.0.1:5000/ in Chrome to check server health.

### 2. API endpoints

Base URL: `http://127.0.0.1:5000`

| Operation | HTTP method | Member endpoint | Enquiry endpoint | Success |
| --- | --- | --- | --- | --- |
| Create | POST | /api/members | /api/enquiries | 201 |
| Read all | GET | /api/members | /api/enquiries | 200 |
| Read one | GET | /api/members/:id | /api/enquiries/:id | 200 |
| Update (full replacement) | PUT | /api/members/:id | /api/enquiries/:id | 200 |
| Delete | DELETE | /api/members/:id | /api/enquiries/:id | 200 |

Use the ID returned by POST in place of :id. Validation rejects missing fields, invalid email addresses, invalid membership plans and malformed JSON. The server returns 400 for invalid requests, 404 for missing records/routes, 413 for oversized JSON, and 500 for unexpected errors.

Member sample JSON:

```json
{"name":"Demo Member","email":"member@example.com","phone":"9999999999","plan":"basic"}
```

Enquiry sample JSON:

```json
{"name":"Demo Visitor","email":"visitor@example.com","message":"What are the gym timings?"}
```

### 3. Test using Postman

1. Open the Postman desktop application and import `postman/Fit_Gym_Assignment_2.postman_collection.json`.
2. Ensure the baseUrl collection variable is `http://127.0.0.1:5000`.
3. Open the collection runner and run the entire collection in the listed order (Server health, Member CRUD, Enquiry CRUD, error cases).
4. The POST requests automatically capture IDs into collection variables. GET, PUT and DELETE use those IDs.
5. Take screenshots of successful POST, GET, PUT, DELETE, a 400 validation error, a 404 error, and the collection runner results. Use only demo data.
6. Export the tested collection from Postman as Collection v2.1 for submission (do not export environment secrets).

Automated tests can also be executed without opening Postman. In a second terminal inside the server directory:
```powershell
npm test
npm run test:postman
```
The second command uses Newman to execute the exact supplied Postman collection against a fresh local test server, using an automatically assigned port.

### 4. Upload a separate GitHub branch

From the **extracted project root** (the folder with README.md, server and postman), not the server folder, run:

```powershell
git init -b assignment-2
git add .
git commit -m "Assignment 2 - Fit Gym RESTful Backend"
git remote add origin https://github.com/shubhamraykar100-bot/fit-gym.git
git push -u origin assignment-2
```

This creates a separate source branch; never force-push or modify main or assignment-1. If assignment-2 already exists, stop and inspect the branch before proceeding.

Expected branch link after a successful push:
https://github.com/shubhamraykar100-bot/fit-gym/tree/assignment-2

### 5. Submit on Google Classroom

- Source code ZIP
- GitHub Assignment 2 branch link (after pushing successfully)
- Exported Postman collection JSON
- Screenshot of running server
- Postman CRUD screenshots, validation/error screenshots, collection runner results

The backend is demonstrated locally; deployment and MongoDB are handled in later assignments.
