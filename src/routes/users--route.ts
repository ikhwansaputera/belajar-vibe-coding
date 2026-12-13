import { Elysia, t } from "elysia";
import {
  DuplicateEmailError,
  PasswordTooLongError,
  registerUser,
  type RegisterUserInput,
} from "../services/users-services";

export type RegisterUserHandler = (
  input: RegisterUserInput,
) => Promise<void>;

export function createUsersRoute(register: RegisterUserHandler) {
  return new Elysia()
    .onError(({ code, error, set }) => {
      if (error instanceof DuplicateEmailError) {
        set.status = 409;
        return { error: "Email sudah terdaftar" };
      }

      if (error instanceof PasswordTooLongError) {
        set.status = 400;
        return { error: "Password terlalu panjang" };
      }

      if (code === "VALIDATION") {
        set.status = 400;
        return { error: "Request tidak valid" };
      }

      console.error("User registration failed", error);
      set.status = 500;
      return { error: "Terjadi kesalahan internal" };
    })
    .post(
      "/api/users",
      async ({ body, set }) => {
        await register(body);
        set.status = 201;
        return { data: "Oke" };
      },
      {
        body: t.Object({
          name: t.String({ minLength: 1, maxLength: 255, pattern: "\\S" }),
          email: t.String({
            minLength: 3,
            maxLength: 255,
            pattern: "^[^\\s@]+@[^\\s@]+$",
          }),
          password: t.String({ minLength: 1, maxLength: 255 }),
        }),
      },
    );
}

export const usersRoute = createUsersRoute(registerUser);
