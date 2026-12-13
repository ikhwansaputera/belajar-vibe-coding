import { expect, test } from "bun:test";
import type { NewUser, UsersRepository } from "../db/users-repository";
import {
  createUserService,
  DuplicateEmailError,
  PasswordTooLongError,
} from "./users-services";

const input = {
  name: "Eko",
  email: " EKO@locahost ",
  password: "rahasia",
};

test("registration stores a bcrypt hash and normalizes email", async () => {
  const createdUsers: NewUser[] = [];
  const repository: UsersRepository = {
    findByEmail: async () => false,
    create: async (user) => {
      createdUsers.push(user);
    },
  };

  await createUserService(repository)(input);

  expect(createdUsers).toHaveLength(1);
  const createdUser = createdUsers[0];
  if (!createdUser) {
    throw new Error("Expected the repository to receive a new user");
  }

  expect(createdUser.email).toBe("eko@locahost");
  expect(createdUser.name).toBe("Eko");
  expect(createdUser.passwordHash).not.toBe(input.password);
  expect(createdUser.passwordHash.startsWith("$2")).toBe(true);
  expect(await Bun.password.verify(input.password, createdUser.passwordHash)).toBe(
    true,
  );
});

test("registration reports an existing email without creating a user", async () => {
  let createCalled = false;
  const repository: UsersRepository = {
    findByEmail: async () => true,
    create: async () => {
      createCalled = true;
    },
  };

  await expect(createUserService(repository)(input)).rejects.toBeInstanceOf(
    DuplicateEmailError,
  );
  expect(createCalled).toBe(false);
});

test("registration maps a concurrent unique-email conflict", async () => {
  const repository: UsersRepository = {
    findByEmail: async () => false,
    create: async () => {
      throw Object.assign(new Error("duplicate"), { code: "ER_DUP_ENTRY" });
    },
  };

  await expect(createUserService(repository)(input)).rejects.toBeInstanceOf(
    DuplicateEmailError,
  );
});

test("registration rejects passwords over bcrypt's byte limit", async () => {
  const repository: UsersRepository = {
    findByEmail: async () => false,
    create: async () => {},
  };

  await expect(
    createUserService(repository)({
      ...input,
      password: "é".repeat(37),
    }),
  ).rejects.toBeInstanceOf(PasswordTooLongError);
});

test("registration propagates unexpected storage errors", async () => {
  const error = new Error("storage unavailable");
  const repository: UsersRepository = {
    findByEmail: async () => false,
    create: async () => {
      throw error;
    },
  };

  await expect(createUserService(repository)(input)).rejects.toBe(error);
});
