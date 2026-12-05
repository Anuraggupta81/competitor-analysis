import assert from "node:assert/strict";

export function testAuthEnabled(environment) {
  return environment?.NODE_ENV === "test"
    && typeof environment.TEST_AUTH_SECRET === "string"
    && environment.TEST_AUTH_SECRET.length > 0;
}

export async function mountTestAuthRouter(app, environment, loadRouter) {
  if (!testAuthEnabled(environment)) return false;
  const router = await loadRouter();
  app.use("/api/__test", router);
  return true;
}

export async function assertTestAuthGate() {
  const cases = [
    { environment: { NODE_ENV: "development", TEST_AUTH_SECRET: "build-check" }, expected: false },
    { environment: { NODE_ENV: "production", TEST_AUTH_SECRET: "build-check" }, expected: false },
    { environment: { NODE_ENV: "test" }, expected: false },
    { environment: { NODE_ENV: "test", TEST_AUTH_SECRET: "build-check" }, expected: true },
  ];

  for (const { environment, expected } of cases) {
    const mounts = [];
    let imports = 0;
    const fakeApp = { use: (...args) => mounts.push(args) };
    const mounted = await mountTestAuthRouter(fakeApp, environment, async () => {
      imports += 1;
      return { testOnly: true };
    });
    assert.equal(mounted, expected);
    assert.equal(mounts.length, expected ? 1 : 0);
    assert.equal(imports, expected ? 1 : 0);
    if (expected) assert.equal(mounts[0][0], "/api/__test");
  }
}
