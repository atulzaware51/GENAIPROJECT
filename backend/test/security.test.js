const assert = require("node:assert/strict");
const { after, before, test } = require("node:test");

process.env.FRONTEND_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173";

const app = require("../src/app");
const mongoose = require("mongoose");
const userModel = require("../src/models/user.model");
const blacklistTokenModel = require("../src/models/blacklist.model");

let server;
let baseUrl;

before(async () => {
    server = await new Promise((resolve) => {
        const listeningServer = app.listen(0, () => resolve(listeningServer));
    });
    baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    server.closeAllConnections();
    await new Promise((resolve, reject) => {
        server.close((error) => error ? reject(error) : resolve());
    });
});

test("health endpoint allows configured browser origin with credentials", async () => {
    const response = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: "http://localhost:5173" }
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("access-control-allow-origin"), "http://localhost:5173");
    assert.equal(response.headers.get("access-control-allow-credentials"), "true");
    assert.deepEqual(await response.json(), { status: "ok" });
});

test("health endpoint allows the local IP browser origin with credentials", async () => {
    const response = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: "http://127.0.0.1:5173" }
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("access-control-allow-origin"), "http://127.0.0.1:5173");
    assert.equal(response.headers.get("access-control-allow-credentials"), "true");
});

test("requests from unconfigured browser origins are rejected", async () => {
    const response = await fetch(`${baseUrl}/api/health`, {
        headers: { Origin: "https://untrusted.example" }
    });
    assert.equal(response.status, 403);
});

test("malformed JSON receives a client error instead of an internal error", async () => {
    const response = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: {
            Origin: "http://localhost:5173",
            "Content-Type": "application/json"
        },
        body: "{"
    });
    assert.equal(response.status, 400);
});

test("readiness reports an unavailable database before connection", async () => {
    assert.equal(mongoose.connection.readyState, 0);
    const response = await fetch(`${baseUrl}/api/health/ready`);
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { status: "unavailable" });
});

test("logout is not exposed as a state-changing GET route", async () => {
    const response = await fetch(`${baseUrl}/api/auth/logout`);
    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), { message: "Route not found." });
});

test("passwords are excluded by default and revoked tokens expire", () => {
    assert.equal(userModel.schema.path("password").options.select, false);
    const userIndexes = userModel.schema.indexes();
    assert.ok(userIndexes.some(([fields, options]) => fields.username === 1 && options.unique));
    assert.ok(userIndexes.some(([fields, options]) => fields.email === 1 && options.unique));
    const blacklistIndexes = blacklistTokenModel.schema.indexes();
    assert.ok(blacklistIndexes.some(([fields, options]) =>
        fields.expiresAt === 1 && options.expireAfterSeconds === 0
    ));
});
