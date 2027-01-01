import { sql } from "drizzle-orm"
import {
  check,
  date,
  doublePrecision,
  index,
  integer,
  pgEnum,
  pgTable,
  text,
  time,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core"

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

// Keep these three lists the same as the types in shared/doctors.ts.
export const specializationEnum = pgEnum("specialization", [
  "GENERAL",
  "CHILDREN",
  "WOMEN",
  "SKIN",
  "TEETH",
  "EYES",
  "BONES",
  "ENT",
])
export const paymentModeEnum = pgEnum("payment_mode", ["CLINIC", "UPI"])
export const sessionTypeEnum = pgEnum("session_type", ["MORNING", "EVENING"])

export const clinics = pgTable("clinics", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  // Street, without the area and city.
  address: text("address"),
  area: text("area").notNull(),
  city: text("city").notNull(),
  latitude: doublePrecision("latitude").notNull(),
  longitude: doublePrecision("longitude").notNull(),
  paymentMode: paymentModeEnum("payment_mode").notNull(),
  // When our admin checked the clinic. Empty until then.
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const doctors = pgTable(
  "doctors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clinicId: uuid("clinic_id")
      .notNull()
      .references(() => clinics.id),
    name: text("name").notNull(),
    specialization: specializationEnum("specialization").notNull(),
    // Whole rupees
    fee: integer("fee").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [index("doctors_clinic_id_idx").on(table.clinicId)]
)

/** One doctor's morning or evening on one date. Dates and times are India time. */
export const sessions = pgTable(
  "sessions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id),
    date: date("date").notNull(),
    type: sessionTypeEnum("type").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    // The most tokens this session can give, walk-ins included.
    capacity: integer("capacity").notNull(),
  },
  // Also makes "sessions of this doctor from this date" a fast lookup.
  (table) => [unique("sessions_doctor_date_type_key").on(table.doctorId, table.date, table.type)]
)

/**
 * What patients say about a doctor. Batch 6 adds the link to the visit, so that only
 * patients who visited can write, once per visit.
 */
export const feedback = pgTable(
  "feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id),
    // Everyone can read this, so it is a short name: "Suresh K."
    patientName: text("patient_name").notNull(),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    doctorReply: text("doctor_reply"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("feedback_doctor_created_idx").on(table.doctorId, table.createdAt),
    check("feedback_rating_check", sql`${table.rating} between 1 and 5`),
  ]
)

export type User = typeof users.$inferSelect
export type Session = typeof sessions.$inferSelect
