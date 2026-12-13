import { expect, test } from "bun:test";
import { app } from "./app";

test("GET /health returns the API status", async () => {
  const response = await app.handle(new Request("http://localhost/health"));

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("POST /api/users is registered on the application", async () => {
  const response = await app.handle(
    new Request("http://localhost/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: "", email: "invalid", password: "" }),
    }),
  );

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: "Request tidak valid" });
});
