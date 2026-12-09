import assert from "node:assert/strict";
import { once } from "node:events";
import { test } from "node:test";
import bcrypt from "bcryptjs";
import type { AddressInfo } from "node:net";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import Note from "../src/models/note.model.js";

const adminId = new Types.ObjectId("64b000000000000000000001");
const userId = new Types.ObjectId("64b000000000000000000002");
const noteId = new Types.ObjectId("64b000000000000000000003");
const secret = "unit-test-secret";

const admin = {
  _id: adminId,
  name: "Test Admin",
  email: "admin@example.test",
  role: "admin",
  interests: ["testing"],
};

const member = {
  _id: userId,
  name: "Test User",
  email: "user@example.test",
  role: "user",
  interests: ["testing"],
};

function queryResult<T>(value: T) {
  const query = {
    select: () => query,
    sort: () => query,
    skip: () => query,
    populate: () => query,
    limit: () => Promise.resolve(value),
    then: (resolve: (result: T) => unknown, reject?: (error: unknown) => unknown) =>
      Promise.resolve(value).then(resolve, reject),
  };
  return query;
}

test("all API endpoints respond as expected without a database", async (t) => {
  const previousSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = secret;

  const passwordHash = await bcrypt.hash("StrongPass1!", 4);
  const loginUser = { ...member, password: passwordHash };
  const note = {
    _id: noteId,
    userId,
    title: "Test note",
    content: "Note content",
  };

  t.mock.method(User, "findById", (id) =>
    String(id) === adminId.toString() ? admin : member
  );
  t.mock.method(User, "findOne", (criteria) =>
    queryResult(criteria.email === loginUser.email ? loginUser : null)
  );
  t.mock.method(User, "create", (data) => Promise.resolve({
    ...data,
    _id: new Types.ObjectId(),
  }));
  t.mock.method(User, "find", () => queryResult([member]));
  t.mock.method(User, "countDocuments", () => Promise.resolve(1));
  t.mock.method(User, "findByIdAndUpdate", () => queryResult(member));
  t.mock.method(User, "findByIdAndDelete", () => Promise.resolve(member));
  let aggregateCall = 0;
  t.mock.method(User.collection, "aggregate", () => ({
    toArray: async () =>
      aggregateCall++ === 0
        ? [{ interest: "testing", totalUsers: 1 }]
        : [{ ...member, posts: [] }],
  }));

  t.mock.method(Note, "create", () => Promise.resolve(note));
  t.mock.method(Note, "find", () => queryResult([note]));
  t.mock.method(Note, "countDocuments", () => Promise.resolve(1));
  t.mock.method(Note, "findOneAndUpdate", () => Promise.resolve(note));
  t.mock.method(Note, "findOneAndDelete", () => Promise.resolve(note));
  t.mock.method(Note, "deleteMany", () => Promise.resolve({ deletedCount: 1 }));

  const server = app.listen(0);
  await once(server, "listening");
  const address = server.address() as AddressInfo;
  const baseUrl = `http://127.0.0.1:${address.port}`;
  const adminToken = jwt.sign({ userId: adminId.toString() }, secret);
  const userToken = jwt.sign({ userId: userId.toString() }, secret);

  const request = (path: string, method = "GET", body?: unknown, token = userToken) =>
    fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        ...(body === undefined ? {} : { "content-type": "application/json" }),
        ...(token ? { authorization: `Bearer ${token}` } : {}),
      },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }),
    });

  try {
    await t.test("GET /api/health", async () => {
      const response = await request("/api/health", "GET", undefined, "");
      assert.equal(response.status, 200);
      assert.equal((await response.json()).success, true);
    });

    await t.test("CORS preflight allows the frontend origin", async () => {
      const previousOrigin = process.env.FRONTEND_ORIGIN;
      process.env.FRONTEND_ORIGIN = "http://localhost:5173";
      try {
        const response = await fetch(`${baseUrl}/api/auth/register`, {
          method: "OPTIONS",
          headers: {
            origin: "http://localhost:5173",
            "access-control-request-method": "POST",
            "access-control-request-headers": "authorization,content-type",
          },
        });
        assert.equal(response.status, 204);
        assert.equal(
          response.headers.get("access-control-allow-origin"),
          "http://localhost:5173"
        );
      } finally {
        if (previousOrigin === undefined) {
          delete process.env.FRONTEND_ORIGIN;
        } else {
          process.env.FRONTEND_ORIGIN = previousOrigin;
        }
      }
    });

    await t.test("POST /api/auth/register", async () => {
      const response = await request("/api/auth/register", "POST", {
        name: "New User",
        email: "new@example.test",
        password: "StrongPass1!",
        interests: [],
      }, "");
      assert.equal(response.status, 201);
      assert.ok((await response.json()).token);
    });

    await t.test("POST /api/auth/login", async () => {
      const response = await request("/api/auth/login", "POST", {
        email: loginUser.email,
        password: "StrongPass1!",
      }, "");
      assert.equal(response.status, 200);
      assert.ok((await response.json()).token);
    });

    await t.test("POST /api/auth/demo-login", async () => {
      const response = await request("/api/auth/demo-login", "POST", {
        role: "admin",
      }, "");
      assert.equal(response.status, 200);
      const body = await response.json();
      assert.ok(body.token);
      assert.equal(body.user.role, "admin");
    });

    await t.test("GET /api/auth/me", async () => {
      const response = await request("/api/auth/me");
      assert.equal(response.status, 200);
      assert.equal((await response.json()).user.email, member.email);
    });

    await t.test("POST /api/notes", async () => {
      const response = await request("/api/notes", "POST", {
        title: "Test note",
        content: "Note content",
      });
      assert.equal(response.status, 201);
      assert.equal((await response.json()).note.title, note.title);
    });

    await t.test("GET /api/notes", async () => {
      const response = await request("/api/notes");
      assert.equal(response.status, 200);
      assert.equal((await response.json()).notes.length, 1);
    });

    await t.test("PATCH /api/notes/:id", async () => {
      const response = await request(`/api/notes/${noteId}`, "PATCH", {
        title: "Updated note",
      });
      assert.equal(response.status, 200);
    });

    await t.test("DELETE /api/notes/:id", async () => {
      const response = await request(`/api/notes/${noteId}`, "DELETE");
      assert.equal(response.status, 200);
    });

    await t.test("POST /api/admin/users", async () => {
      const response = await request("/api/admin/users", "POST", {
        name: "Added User",
        email: "added@example.test",
        password: "StrongPass1!",
        role: "user",
      }, adminToken);
      assert.equal(response.status, 201);
    });

    await t.test("GET /api/admin/users", async () => {
      const response = await request("/api/admin/users", "GET", undefined, adminToken);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).users.length, 1);
    });

    await t.test("PATCH /api/admin/users/:id", async () => {
      const response = await request(`/api/admin/users/${userId}`, "PATCH", {
        name: "Updated User",
      }, adminToken);
      assert.equal(response.status, 200);
    });

    await t.test("DELETE /api/admin/users/:id", async () => {
      const response = await request(`/api/admin/users/${userId}`, "DELETE", undefined, adminToken);
      assert.equal(response.status, 200);
    });

    await t.test("GET /api/admin/notes", async () => {
      const response = await request("/api/admin/notes", "GET", undefined, adminToken);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).notes.length, 1);
    });

    await t.test("GET /api/admin/analytics/users-by-interest", async () => {
      const response = await request(
        "/api/admin/analytics/users-by-interest",
        "GET",
        undefined,
        adminToken
      );
      assert.equal(response.status, 200);
      assert.equal((await response.json()).data.length, 1);
    });

    await t.test("GET /api/admin/users/:id/posts", async () => {
      const response = await request(`/api/admin/users/${userId}/posts`, "GET", undefined, adminToken);
      assert.equal(response.status, 200);
      assert.equal((await response.json()).data.posts.length, 0);
    });
  } finally {
    await new Promise<void>((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
    t.mock.restoreAll();
    if (previousSecret === undefined) {
      delete process.env.JWT_SECRET;
    } else {
      process.env.JWT_SECRET = previousSecret;
    }
  }
});
