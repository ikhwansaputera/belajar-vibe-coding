import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2/promise";
import { getDatabaseConfig } from "./config";
import * as schema from "./schema";

function createDatabase() {
  const pool = createPool(getDatabaseConfig());
  return drizzle({ client: pool, mode: "default", schema });
}

type Database = ReturnType<typeof createDatabase>;
let database: Database | undefined;

export function getDatabase(): Database {
  database ??= createDatabase();
  return database;
}
