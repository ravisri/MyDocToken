import { defineConfig } from "drizzle-kit"
import { env } from "./src/config/env"

// Used only by the db:generate and db:migrate commands, not by the server.
export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: env.DATABASE_MIGRATION_URL ?? env.DATABASE_URL },
})
