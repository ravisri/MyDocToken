import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"

/** Everyone who has signed in: patients, doctors and clinic staff. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  // Google's permanent ID for the person. Their email can change, this cannot.
  googleId: text("google_id").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

/** One row per signed-in browser. Not related to a doctor's morning and evening sessions. */
export const loginSessions = pgTable(
  "login_sessions",
  {
    // A hash, so nobody can sign in with values copied from the database.
    tokenHash: text("token_hash").primaryKey(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("login_sessions_user_id_idx").on(table.userId)]
)

export type User = typeof users.$inferSelect
