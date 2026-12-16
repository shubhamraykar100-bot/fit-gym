# Fit Gym — Assignment 3: Database Integration

This is a separate educational backend extending Assignment 2. It replaces temporary arrays with persistent documents in MongoDB using Node.js, Express and Mongoose. The static frontend and original Fit Gym project remain unchanged. Authentication and frontend integration are covered in Assignments 4 and 5 respectively, so run this unauthenticated demonstration API locally only, with fictional data.

## Architecture

```text
Postman / HTTP client
        |
        v
Node.js + Express REST API
        |
        v
Request validation + query validation
        |
        v
Mongoose schemas and queries
        |
        v
MongoDB Atlas (fitgym_assignment3)
   |                      |
members collection    enquiries collection
```

## Collections

| Collection | Fields | Constraints |
|---|---|---|
| members | _id, name, email, phone, plan, createdAt, updatedAt | ObjectId; name and valid email required; optional phone; plan basic/standard/premium, default basic |
| enquiries | _id, name, email, message, createdAt, updatedAt | ObjectId; name, valid email and message required; timestamps |

Both collections are created automatically when the API connects/inserts. The API returns the MongoDB _id as a string named id. For the classroom demo, multiple members may share an email (the Postman test uses a shared fictional email to isolate the three test documents). Do not use real member details.

## How to run (Windows / PowerShell)

1. Extract the ZIP, open the extracted **Fit_Gym_Assignment_3** folder in VS Code.
2. If Assignment 2 is still running, stop it with Ctrl+C in its terminal. Both use port 5000.
3. Open a terminal in the Assignment 3 project and run:

```powershell
cd server
npm ci
Copy-Item .env.example .env
notepad .env
```

If you already created .env, do not overwrite it. Replace the placeholder MONGO_URI with your own MongoDB Atlas connection string (you may reuse your working URI from the original Fit Gym backend). Leave DB_NAME=fitgym_assignment3 to keep assignment data separate from your original application. Use an Atlas database user with read/write access to this database and allow your current IP address under Atlas Network Access. Never share or commit the URI, password or .env file.

```powershell
npm start
```

Expected terminal: "MongoDB connected: fitgym_assignment3" followed by the local API address. Open http://127.0.0.1:5000/ — the response should contain connected: true. If connection fails, verify the database user credentials, cluster availability, URI and permitted IP address. Keep your configuration private.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | / | Database connection health |
| POST | /api/members | Insert member |
| GET | /api/members | Read all members |
| GET | /api/members?plan=basic | Filter documents |
| GET | /api/members?sort=name&order=asc | Sort by name |
| GET | /api/members?plan=basic&sort=name&order=asc | Combine filtering and sorting |
| GET | /api/members/stats | Aggregate counts by membership plan, total members |
| GET | /api/members/:id | Read one document |
| PUT | /api/members/:id | Update member |
| DELETE | /api/members/:id | Delete member |
| POST | /api/enquiries | Insert enquiry |
| GET | /api/enquiries | Read enquiries; supports email and sorting |
| GET | /api/enquiries/:id | Read one enquiry |
| PUT | /api/enquiries/:id | Update enquiry |
| DELETE | /api/enquiries/:id | Delete enquiry |

Supported list filters: email (exact, case-normalized) for both resources and plan for members. Supported sort fields: name, email, createdAt; order: asc or desc. Default sort is newest first. Statistics also support email and plan filters.

### Example member JSON

```json
{"name":"Demo Member","email":"demo@example.com","phone":"9999900000","plan":"premium"}
```

Validation returns HTTP 400 for invalid input or filters; 404 for a missing document; 201 for insert and 200 for successful reads, updates, deletes and aggregates.

## Postman testing

1. Keep the backend running.
2. Open Postman and import the supplied collection in the postman folder.
3. Select the collection, then Run collection (one iteration). Keep every request selected and run them in the default order.
4. The first request checks the database connection. Every run uses a fresh fictional email, stores returned IDs and checks query and aggregate results. It leaves three sample members and one enquiry for Atlas screenshots; it deletes one temporary test member. Subsequent runs add new demo records, so aggregate totals across all records increase.
5. Inspect the MongoDB Atlas database browser / collections: fitgym_assignment3 > members and enquiries. Refresh if needed.
6. Stop and restart the API, then repeat the GET /api/members request to demonstrate persistence.

For local code tests: `npm test`. To run the imported collection from a second terminal in server with the backend running: `npm run test:postman`.

## Google Classroom evidence

- Source code ZIP and GitHub assignment-3 branch link.
- Postman collection JSON and collection runner screenshot.
- Terminal screenshot showing successful database connection.
- Atlas members and enquiries collection screenshots.
- Postman screenshots of POST insertion, GET filter, GET sorting, GET aggregation.
- Invalid POST validation screenshot.
- A GET screenshot after server restart (optional persistence evidence).

Never include database credentials, passwords, connection strings or real personal information in screenshots.

## GitHub submission

Run the following commands from the extracted project root (not the server folder) for a fresh extracted copy:

```powershell
git init -b assignment-3
git add .
git status
git commit -m "Assignment 3 - MongoDB database integration"
git remote add origin https://github.com/shubhamraykar100-bot/fit-gym.git
git push -u origin assignment-3
```

Verify that server/.env and node_modules are not included in git status. If assignment-3 already exists remotely, stop and check the branch history instead of forcing a push. Do not merge the assignment branches into main; they are separate classroom submissions.

## Verified development test results

- 13/13 validation, query and schema tests passed.
- 26 Postman requests and 78/78 assertions passed using Newman against a real local MongoDB 7.0.14 instance.
- All three member documents remained after restarting Express.
- See the two included test-result text files. Atlas connection is not tested here because it requires your private credentials; run the collection on your own Atlas database for your submission screenshots.
