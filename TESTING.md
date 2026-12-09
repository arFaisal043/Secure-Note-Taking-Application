# Secure Note-Taking App testing

Run the API tests from the `backend` directory:

```powershell
npm test
```

The tests start the Express app on a temporary local port and stub database
model operations. They do not connect to MongoDB Atlas and do not require a
`.env` file.
They also verify the frontend origin is accepted for CORS preflight requests.

The suite covers every registered API endpoint:

- `GET /api/health`
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `POST /api/notes`, `GET /api/notes`, `PATCH /api/notes/:id`,
  `DELETE /api/notes/:id`
- Admin user creation, listing, updating, and deletion
- Admin note listing, interest analytics, and user posts

These are API-level unit tests: they verify HTTP status and representative
response data while keeping persistence out of the test.

## Latest test run

The captured run reports 16 passing tests and no failures:

![Successful npm test output](./test-results.png)
