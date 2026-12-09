# Secure Notes API

All endpoints are prefixed with `/api`. Send JSON request bodies with
`Content-Type: application/json`. Authenticated endpoints require
`Authorization: Bearer <token>`.

## Health

### `GET /api/health`

No request body.

## Authentication

### `POST /api/auth/register`

```json
{
  "name": "Alex Morgan",
  "email": "alex@example.com",
  "password": "StrongPass1!",
  "interests": ["journaling", "productivity"]
}
```

`interests` is optional and defaults to an empty array. Passwords must be
8-64 characters and contain uppercase and lowercase letters, a number, and a
special character, with no spaces.

### `POST /api/auth/login`

```json
{
  "email": "alex@example.com",
  "password": "StrongPass1!"
}
```

The response includes a token for authenticated requests.

### `GET /api/auth/me`

No request body. Requires a bearer token.

## Notes

All notes endpoints require a bearer token.

### `POST /api/notes`

```json
{
  "title": "Project ideas",
  "content": "Capture ideas for the next release."
}
```

### `GET /api/notes`

No request body. Optional pagination query parameters:
`?page=1&limit=10` (`page` must be at least 1; `limit` must be 1-100).

### `PATCH /api/notes/:id`

Replace `:id` with the note's 24-character MongoDB ID. Send at least one field;
either field can be updated independently.

```json
{
  "title": "Updated project ideas"
}
```

Or update the content:

```json
{
  "content": "Updated note content."
}
```

### `DELETE /api/notes/:id`

Replace `:id` with the note's 24-character MongoDB ID. No request body.


## Admin

All admin endpoints require a bearer token for an admin account.

### `POST /api/admin/users`

Create a user account. `role` defaults to `"user"` and `interests` defaults to
an empty array.

```json
{
  "name": "Jamie Lee",
  "email": "jamie@example.com",
  "password": "SecurePass1!",
  "role": "user",
  "interests": ["reading", "technology"]
}
```

`role` must be `"user"` or `"admin"`. Passwords must be 8-72 characters.

### `GET /api/admin/users`

No request body. Optional pagination query parameters:
`?page=1&limit=10`. The page defaults to 1 and the limit defaults to 10, with
the limit capped at 100.

### `PATCH /api/admin/users/:id`

Replace `:id` with the user's 24-character MongoDB ID. Send at least one
supported field (`name`, `email`, `role`, or `interests`). Password cannot be
changed through this endpoint.

```json
{
  "role": "admin"
}
```

For example, update other supported fields with:

```json
{
  "name": "Jamie Lee",
  "interests": ["reading", "security"]
}
```

### `DELETE /api/admin/users/:id`

Replace `:id` with the user's 24-character MongoDB ID. No request body.
Deleting a user also deletes that user's notes. An admin cannot delete their
own account through this endpoint.
