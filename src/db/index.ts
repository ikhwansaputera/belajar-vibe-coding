import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2/promise";
import { databaseConfig } from "./config";
import * as schema from "./schema";

const pool = createPool(databaseConfig);

export const db = drizzle({ client: pool, mode: "default", schema });
