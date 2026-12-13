import { expect, spyOn, test } from "bun:test";
import {
  DuplicateEmailError,
  type RegisterUserInput,
} from "../services/users-services";
import { createUsersRoute } from "./users--route";

const validInput: RegisterUserInput = {
  name: "Eko",
  email: "eko@locahost",
  password: "rahasia",
};

test("POST /api/users returns the successful registration response", async () => {
  let received: RegisterUserInput | undefined;
  const route = createUsersRoute(async (input) => {
    received = input;
  });

  const response = await route.handle(
    new Request("http://localhost/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(validInput),
    }),
  );

  expect(response.status).toBe(201);
  expect(await response.json()).toEqual({ data: "Oke" });
  expect(received).toEqual(validInput);
});

test("POST /api/users rejects invalid request bodies", async () => {
  const route = createUsersRoute(async () => {
    throw new Error("The service must not run for invalid input");
  });

  const response = await route.handle(
    new Request("http://localhost/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ ...validInput, email: "not-an-email" }),
    }),
  );

  expect(response.status).toBe(400);
  expect(await response.json()).toEqual({ error: "Request tidak valid" });
});

test("POST /api/users maps duplicate email to a conflict response", async () => {
  const route = createUsersRoute(async () => {
    throw new DuplicateEmailError();
  });

  const response = await route.handle(
    new Request("http://localhost/api/users", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(validInput),
    }),
  );

  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({ error: "Email sudah terdaftar" });
});

test("POST /api/users hides unexpected storage errors from the response", async () => {
  const errorSpy = spyOn(console, "error").mockImplementation(() => {});
  const route = createUsersRoute(async () => {
    throw new Error("database credentials must not be exposed");
  });

  try {
    const response = await route.handle(
      new Request("http://localhost/api/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(validInput),
      }),
    );

    expect(response.status).toBe(500);
    expect(await response.json()).toEqual({ error: "Terjadi kesalahan internal" });
  } finally {
    errorSpy.mockRestore();
  }
});
