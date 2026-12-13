import { eq } from "drizzle-orm";
import { getDatabase } from "./index";
import { users } from "./schema";

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
}

export interface UsersRepository {
  findByEmail(email: string): Promise<boolean>;
  create(user: NewUser): Promise<void>;
}

export function createUsersRepository(): UsersRepository {
  return {
    async findByEmail(email) {
      const [user] = await getDatabase()
        .select({ id: users.id })
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      return user !== undefined;
    },
    async create(user) {
      await getDatabase().insert(users).values(user);
    },
  };
}
