const { test, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { createApp } = require("./server");

let server, base;
before(async () => {
  await new Promise(resolve => {
    server = createApp().listen(0, "127.0.0.1", resolve);
  });
  base = "http://127.0.0.1:" + server.address().port;
});
after(async () => {
  await new Promise(resolve => server.close(resolve));
});

async function call(method, path, body) {
  const res = await fetch(base + path, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body === undefined ? {} : { body: JSON.stringify(body) })
  });
  return { status: res.status, data: await res.json(), location: res.headers.get("location") };
}

const member = { name: "Demo Member", email: "member@example.com", phone: "9999999999", plan: "basic" };
const enquiry = { name: "Demo Visitor", email: "visitor@example.com", message: "What are the gym timings?" };

test("health endpoint", async () => {
  const result = await call("GET", "/");
  assert.equal(result.status, 200);
  assert.equal(result.data.storage, "in-memory");
});
for (const [resource, values] of [["members", member], ["enquiries", enquiry]]) {
  test(resource + " CRUD lifecycle", async () => {
    const created = await call("POST", "/api/" + resource, values);
    assert.equal(created.status, 201);
    const id = created.data.id;
    assert.ok(id);
    const path = "/api/" + resource + "/" + id;
    assert.equal(created.location, path);
    const list = await call("GET", "/api/" + resource);
    assert.equal(list.status, 200);
    assert.ok(list.data.some(record => record.id === id));
    const read = await call("GET", path);
    assert.equal(read.status, 200);
    assert.equal(read.data.name, values.name);
    const updated = await call("PUT", path, { ...values, name: "Updated Demo" });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.name, "Updated Demo");
    assert.equal(updated.data.createdAt, created.data.createdAt);
    const badUpdate = await call("PUT", path, { ...values, email: "not-an-email" });
    assert.equal(badUpdate.status, 400);
    assert.equal((await call("GET", path)).data.name, "Updated Demo");
    const deleted = await call("DELETE", path);
    assert.equal(deleted.status, 200);
    assert.equal((await call("GET", path)).status, 404);
    assert.equal((await call("DELETE", path)).status, 404);
  });
  test(resource + " rejects invalid input", async () => {
    for (const body of [{}, { ...values, email: "wrong" }, { ...values, name: 123 }, null, []]) {
      const result = await call("POST", "/api/" + resource, body);
      assert.equal(result.status, 400);
    }
  });
}
test("rejects unsupported member plan", async () => {
  const result = await call("POST", "/api/members", { ...member, plan: "unknown" });
  assert.equal(result.status, 400);
  assert.ok(result.data.details.plan);
});
test("rejects invalid JSON", async () => {
  const res = await fetch(base + "/api/members", { method: "POST", headers: { "Content-Type": "application/json" }, body: '{"invalid"' });
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, "Invalid JSON body");
});
test("returns JSON 404 for unknown routes", async () => {
  const result = await call("GET", "/api/unknown");
  assert.equal(result.status, 404);
  assert.equal(result.data.error, "Route not found");
});
