import {
  createUsersRepository,
  type NewUser,
  type UsersRepository,
} from "../db/users-repository";

const BCRYPT_MAX_PASSWORD_BYTES = 72;

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export class DuplicateEmailError extends Error {
  constructor() {
    super("Email sudah terdaftar");
    this.name = "DuplicateEmailError";
  }
}

export class PasswordTooLongError extends Error {
  constructor() {
    super("Password melebihi batas bcrypt");
    this.name = "PasswordTooLongError";
  }
}

type PasswordHasher = (password: string) => Promise<string>;

export async function hashPassword(password: string): Promise<string> {
  return Bun.password.hash(password, { algorithm: "bcrypt", cost: 12 });
}

function isDuplicateEntryError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "ER_DUP_ENTRY"
  );
}

export function createUserService(
  repository: UsersRepository,
  passwordHasher: PasswordHasher = hashPassword,
): (input: RegisterUserInput) => Promise<void> {
  return async ({ name, email, password }) => {
    if (new TextEncoder().encode(password).byteLength > BCRYPT_MAX_PASSWORD_BYTES) {
      throw new PasswordTooLongError();
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (await repository.findByEmail(normalizedEmail)) {
      throw new DuplicateEmailError();
    }

    const user: NewUser = {
      name: name.trim(),
      email: normalizedEmail,
      passwordHash: await passwordHasher(password),
    };

    try {
      await repository.create(user);
    } catch (error) {
      if (isDuplicateEntryError(error)) {
        throw new DuplicateEmailError();
      }

      throw error;
    }
  };
}

export const registerUser = createUserService(createUsersRepository());
