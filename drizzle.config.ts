import { defineConfig } from "drizzle-kit";
import { databaseConfig } from "./src/db/config";

export default defineConfig({
  dialect: "mysql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: databaseConfig,
});
