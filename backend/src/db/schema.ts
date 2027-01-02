import { sql } from "drizzle-orm"
import {
  boolean,
  check,
  customType,
  date,
  doublePrecision,
  index,
  integer,
  numeric,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"

const bytea = customType<{ data: Buffer }>({ dataType: () => "bytea" })

/** Everyone who has signed in: patients, doctors and clinic staff. */
export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  // Google's permanent ID for the person. Their email can change, this cannot.
  googleId: text("google_id").notNull().unique(),
  email: text("email").notNull(),
  name: text("name").notNull(),
  // Our own super admin, who checks clinics. Only db/set-admin.ts changes it.
  isAdmin: boolean("is_admin").notNull().default(false),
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

// Keep the same as ClinicRole in shared/auth.ts.
export const clinicRoleEnum = pgEnum("clinic_role", ["RECEPTIONIST", "DOCTOR", "OWNER"])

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
  // Where patients pay, like "name@bank". Empty for clinics that take the fee at the desk.
  upiId: text("upi_id"),
  // Patients can call it, for example about a payment.
  phone: text("phone"),
  // When our admin checked the clinic. Empty until then.
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

// Keep the same as MedicalCouncil in shared/clinic-profile.ts.
export const medicalCouncilEnum = pgEnum("medical_council", ["TELANGANA", "ANDHRA_PRADESH", "OTHER"])

// Keep these two lists the same as in shared/clinic-review.ts.
export const sentBackReasonEnum = pgEnum("sent_back_reason", [
  "CERTIFICATE_UNCLEAR",
  "REGISTRATION_WRONG",
  "UPI_NAME_DIFFERENT",
  "ADDRESS_INCOMPLETE",
])
export const blockReasonEnum = pgEnum("block_reason", [
  "CERTIFICATE_FAKE",
  "CLINIC_NOT_FOUND",
  "NOT_A_DOCTOR",
])

/**
 * A clinic its owner has started to add (O1 and O2), one per person. Apart from clinics, so that
 * patients can never find one that our admin has not checked. It stays after that (clinicId), as
 * the record of what was checked. Later changes are only in clinics and doctors.
 */
export const clinicDrafts = pgTable(
  "clinic_drafts",
  {
    userId: uuid("user_id")
      .primaryKey()
      .references(() => users.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    isOwnerDoctor: boolean("is_owner_doctor").notNull(),
    // Without "Dr."
    doctorName: text("doctor_name").notNull(),
    // Street, without the area and city.
    address: text("address").notNull(),
    area: text("area").notNull(),
    city: text("city").notNull(),
    // Both or none.
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    // From here on O2, which can be saved unfinished. All empty before its first save.
    registrationNumber: text("registration_number"),
    medicalCouncil: medicalCouncilEnum("medical_council"),
    specialization: specializationEnum("specialization"),
    // 10 digits, without +91
    phone: text("phone"),
    // 0 is Sunday.
    weekdays: integer("weekdays").array(),
    isMorningOpen: boolean("is_morning_open"),
    morningStart: time("morning_start"),
    morningEnd: time("morning_end"),
    morningTokens: integer("morning_tokens"),
    isEveningOpen: boolean("is_evening_open"),
    eveningStart: time("evening_start"),
    eveningEnd: time("evening_end"),
    eveningTokens: integer("evening_tokens"),
    // Whole rupees
    fee: integer("fee"),
    paymentMode: paymentModeEnum("payment_mode"),
    upiId: text("upi_id"),
    // When the owner sent it for checking. Any change empties it.
    sentAt: timestamp("sent_at", { withTimezone: true }),
    // What our admin asks the owner to correct (A3). Sending it again empties it.
    sentBackReason: sentBackReasonEnum("sent_back_reason"),
    // When our admin sent it back. Set and emptied together with the reason.
    sentBackAt: timestamp("sent_back_at", { withTimezone: true }),
    // Why our admin does not accept it (A3). Set and emptied together.
    blockedReason: blockReasonEnum("blocked_reason"),
    blockedAt: timestamp("blocked_at", { withTimezone: true }),
    // The clinic that was made from it, when our admin verified it.
    clinicId: uuid("clinic_id")
      .unique()
      .references(() => clinics.id),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check(
      "clinic_drafts_location_check",
      sql`(${table.latitude} is null) = (${table.longitude} is null)`
    ),
    // Being checked or sent back, never both.
    check(
      "clinic_drafts_sent_back_check",
      sql`${table.sentAt} is null or ${table.sentBackReason} is null`
    ),
    check(
      "clinic_drafts_blocked_check",
      sql`(${table.blockedReason} is null) = (${table.blockedAt} is null)`
    ),
    // Verified, blocked, or still with the owner or our admin: never two of them.
    check(
      "clinic_drafts_one_status_check",
      sql`num_nonnulls(${table.clinicId}, ${table.blockedAt}, coalesce(${table.sentAt}, ${table.sentBackAt})) <= 1`
    ),
  ]
)

/** The doctor's registration certificate of a draft. Private: never send one without a check. */
export const clinicCertificates = pgTable("clinic_certificates", {
  userId: uuid("user_id")
    .primaryKey()
    .references(() => clinicDrafts.userId, { onDelete: "cascade" }),
  // As on the owner's phone.
  name: text("name").notNull(),
  // "image/webp" or "application/pdf"
  type: text("type").notNull(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export const clinicDecisionEnum = pgEnum("clinic_decision", [
  "VERIFIED",
  "SENT_BACK",
  "BLOCKED",
  // A blocked clinic is checked once more.
  "REOPENED",
])

/** What our admins decided about a draft, and who. "Undo" reads the last one. */
export const clinicReviews = pgTable(
  "clinic_reviews",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    draftUserId: uuid("draft_user_id")
      .notNull()
      .references(() => clinicDrafts.userId, { onDelete: "cascade" }),
    decision: clinicDecisionEnum("decision").notNull(),
    // When the version they saw was sent.
    sentAt: timestamp("sent_at", { withTimezone: true }).notNull(),
    sentBackReason: sentBackReasonEnum("sent_back_reason"),
    blockedReason: blockReasonEnum("blocked_reason"),
    adminId: uuid("admin_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
    undoneAt: timestamp("undone_at", { withTimezone: true }),
  },
  (table) => [index("clinic_reviews_draft_created_idx").on(table.draftUserId, table.createdAt)]
)

/** Who works at which clinic. A3 adds the owner. Until O7 exists, db/add-staff.ts adds the others. */
export const clinicMembers = pgTable(
  "clinic_members",
  {
    clinicId: uuid("clinic_id")
      .notNull()
      .references(() => clinics.id),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: clinicRoleEnum("role").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  // The user first: "where does this person work" is asked each time the app opens.
  (table) => [primaryKey({ columns: [table.userId, table.clinicId] })]
)

export const doctors = pgTable(
  "doctors",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    clinicId: uuid("clinic_id")
      .notNull()
      .references(() => clinics.id),
    // The account the doctor signs in with. A3 links an owner who is the doctor, and
    // db/add-staff.ts anyone else.
    userId: uuid("user_id").references(() => users.id, { onDelete: "set null" }),
    name: text("name").notNull(),
    specialization: specializationEnum("specialization").notNull(),
    // Whole rupees
    fee: integer("fee").notNull(),
    // Checked by our admin. Empty for doctors that were added without O2.
    registrationNumber: text("registration_number"),
    medicalCouncil: medicalCouncilEnum("medical_council"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("doctors_clinic_id_idx").on(table.clinicId),
    // One doctor per account at each clinic.
    unique("doctors_user_clinic_key").on(table.userId, table.clinicId),
  ]
)

/**
 * A doctor's usual week. modules/schedules/make-sessions.ts makes the sessions of the coming days
 * from it. Sample doctors have none: the seed makes their sessions.
 */
export const schedules = pgTable(
  "schedules",
  {
    doctorId: uuid("doctor_id")
      .notNull()
      .references(() => doctors.id),
    // 0 is Sunday.
    weekday: integer("weekday").notNull(),
    type: sessionTypeEnum("type").notNull(),
    startTime: time("start_time").notNull(),
    endTime: time("end_time").notNull(),
    capacity: integer("capacity").notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.doctorId, table.weekday, table.type] }),
    check("schedules_weekday_check", sql`${table.weekday} between 0 and 6`),
  ]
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

// Keep the same as Relation in shared/family.ts.
export const relationEnum = pgEnum("relation", [
  "SELF",
  "MOTHER",
  "FATHER",
  "WIFE",
  "HUSBAND",
  "SON",
  "DAUGHTER",
  "OTHER",
])

/** The people a user books for, themselves included. Saved with their first booking. */
export const familyMembers = pgTable(
  "family_members",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    // Empty when the user did not say.
    relation: relationEnum("relation"),
    name: text("name").notNull(),
    // As given at the latest booking. The patient checks it each time.
    age: integer("age").notNull(),
    // 10 digits, without +91
    phone: text("phone").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("family_members_user_id_idx").on(table.userId),
    uniqueIndex("family_members_one_self_per_user_key")
      .on(table.userId)
      .where(sql`${table.relation} = 'SELF'`),
  ]
)

// Keep the same as Problem in shared/bookings.ts.
export const problemEnum = pgEnum("problem", ["FEVER", "COUGH_COLD", "PAIN", "FOLLOW_UP"])

// Keep the same as BookingStatus in shared/bookings.ts.
export const bookingStatusEnum = pgEnum("booking_status", [
  "HELD",
  "PAYMENT_PENDING",
  "PAYMENT_REJECTED",
  "CONFIRMED",
  "COMPLETED",
  "CANCELLED",
  "EXPIRED",
  "RELEASED",
])

// Keep the same as QueueStatus in shared/queue.ts.
export const queueStatusEnum = pgEnum("queue_status", [
  "NOT_ARRIVED",
  "CHECKED_IN",
  "WITH_DOCTOR",
  "SKIPPED",
  "RETURNED",
  "NO_SHOW",
  "DONE",
])

/** How the clinic got the fee. */
export const paymentMethodEnum = pgEnum("payment_method", ["CASH", "UPI"])

/** One token in one session. Which of them take a seat: see modules/bookings/seats.ts. */
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // The number in "MDT-2231", which patients read out at the desk.
    refNumber: integer("ref_number")
      .notNull()
      .unique()
      .generatedAlwaysAsIdentity({ startWith: 2001 }),
    sessionId: uuid("session_id")
      .notNull()
      .references(() => sessions.id),
    // Empty for walk-ins.
    userId: uuid("user_id").references(() => users.id),
    // Below zero for an emergency without a token: -1 is shown as "E1".
    tokenNumber: integer("token_number").notNull(),
    status: bookingStatusEnum("status").notNull(),
    // Copied from the doctor, so a later change does not affect this booking.
    fee: integer("fee").notNull(),
    estimatedAt: timestamp("estimated_at", { withTimezone: true }).notNull(),
    // After this moment a HELD or PAYMENT_REJECTED booking takes no seat, even if its status is
    // still the same. A rejection sets it again, as the time limit for the second try.
    holdExpiresAt: timestamp("hold_expires_at", { withTimezone: true }),
    // When the patient asked for more time. Allowed once.
    holdExtendedAt: timestamp("hold_extended_at", { withTimezone: true }),
    familyMemberId: uuid("family_member_id").references(() => familyMembers.id, {
      onDelete: "set null",
    }),
    // Copied from the family member, so a later change does not affect this booking.
    patientName: text("patient_name"),
    patientAge: integer("patient_age"),
    patientPhone: text("patient_phone"),
    // Health details: only the clinic may see these two.
    problems: problemEnum("problems").array().notNull().default([]),
    note: text("note"),
    // When the clinic got the fee. Empty while it is due.
    paidAt: timestamp("paid_at", { withTimezone: true }),
    // Set together with paidAt.
    paidWith: paymentMethodEnum("paid_with"),
    // Where the patient stands on the day. Says something only for a confirmed booking.
    queueStatus: queueStatusEnum("queue_status").notNull().default("NOT_ARRIVED"),
    // How many others are called first, after coming back. Below zero: called before everyone else.
    // See modules/queue/queue-order.ts.
    turnsToWait: integer("turns_to_wait").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    // A token number is never given twice. Also makes "bookings of this session" a fast lookup.
    unique("bookings_session_token_key").on(table.sessionId, table.tokenNumber),
    index("bookings_user_id_idx").on(table.userId),
    // One hold per patient.
    uniqueIndex("bookings_one_hold_per_user_key")
      .on(table.userId)
      .where(sql`${table.status} = 'HELD'`),
    // One patient at a time with the doctor.
    uniqueIndex("bookings_one_with_doctor_key")
      .on(table.sessionId)
      .where(sql`${table.queueStatus} = 'WITH_DOCTOR' and ${table.status} = 'CONFIRMED'`),
    check(
      "bookings_hold_expires_check",
      sql`${table.status} <> 'HELD' or ${table.holdExpiresAt} is not null`
    ),
  ]
)

export const bookingEventKindEnum = pgEnum("booking_event_kind", [
  "QUEUE",
  "PAID",
  "EDITED",
  "CANCELLED",
  "MOVED",
  "WAITED",
])

/** What staff did with a booking, and who. "Undo" reads the last one of its kind. */
export const bookingEvents = pgTable(
  "booking_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id),
    kind: bookingEventKindEnum("kind").notNull().default("QUEUE"),
    // QUEUE and MOVED change the patient's place. For any other kind both are the same. WAITED:
    // the doctor called someone else, so there is one turn less to wait.
    fromStatus: queueStatusEnum("from_status").notNull(),
    toStatus: queueStatusEnum("to_status").notNull(),
    fromTurnsToWait: integer("from_turns_to_wait").notNull(),
    // Only for MOVED: where the booking was. That token is never given again, see seats.ts.
    fromSessionId: uuid("from_session_id").references(() => sessions.id),
    fromToken: integer("from_token"),
    // Only for a button of the doctor: the same for everyone it changed, so "Undo" takes back
    // all of it.
    callId: uuid("call_id"),
    // The doctor called this patient before the others.
    isEmergency: boolean("is_emergency").notNull().default(false),
    staffId: uuid("staff_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("booking_events_booking_id_idx").on(table.bookingId),
    index("booking_events_from_session_id_idx").on(table.fromSessionId),
    index("booking_events_call_id_idx").on(table.callId),
  ]
)

/**
 * What the doctor wrote about a visit. Health details: only doctors of the clinic may see them.
 * Apart from bookings, so that no list of the reception can send them by mistake.
 */
export const visits = pgTable(
  "visits",
  {
    // One record for each booking.
    bookingId: uuid("booking_id")
      .primaryKey()
      .references(() => bookings.id),
    weightKg: numeric("weight_kg", { precision: 5, scale: 2, mode: "number" }),
    // Blood pressure: both or none.
    bpUpper: integer("bp_upper"),
    bpLower: integer("bp_lower"),
    notes: text("notes"),
    // The latest save.
    savedAt: timestamp("saved_at", { withTimezone: true }).notNull(),
    savedBy: uuid("saved_by").references(() => users.id, { onDelete: "set null" }),
  },
  // Keep the numbers the same as VISIT_LIMITS in shared/visits.ts.
  (table) => [
    check("visits_weight_check", sql`${table.weightKg} between 1 and 250`),
    check(
      "visits_bp_check",
      sql`(${table.bpUpper} is null and ${table.bpLower} is null) or (${table.bpUpper} is not null and ${table.bpLower} is not null and ${table.bpUpper} between 40 and 260 and ${table.bpLower} between 20 and 200 and ${table.bpUpper} > ${table.bpLower})`
    ),
    check(
      "visits_not_empty_check",
      sql`${table.weightKg} is not null or ${table.bpUpper} is not null or ${table.notes} is not null`
    ),
  ]
)

// Keep the same as the stores in modules/payments/screenshot-store.ts.
export const screenshotStoreEnum = pgEnum("screenshot_store", ["DATABASE", "EXTERNAL"])

// Keep the same as PaymentRejection in shared/bookings.ts.
export const paymentRejectionEnum = pgEnum("payment_rejection", [
  "UTR_NOT_FOUND",
  "AMOUNT_DIFFERENT",
  "SCREENSHOT_UNCLEAR",
])

/** What a patient sent to show that they paid. One row for each time they sent it. */
export const paymentProofs = pgTable(
  "payment_proofs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("booking_id")
      .notNull()
      .references(() => bookings.id),
    // The bank's number of the payment. Only digits.
    utr: text("utr").notNull(),
    // Where the picture is. Saved for each proof, so changing the store keeps old ones readable.
    screenshotStore: screenshotStoreEnum("screenshot_store").notNull(),
    screenshotKey: text("screenshot_key").notNull(),
    // Empty until the clinic rejects it. The patient sees this reason.
    rejection: paymentRejectionEnum("rejection"),
    // When the clinic approved or rejected it, and who did. Empty while it waits.
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("payment_proofs_booking_id_idx").on(table.bookingId),
    // R3 looks for a number that was sent before.
    index("payment_proofs_utr_idx").on(table.utr),
    check("payment_proofs_utr_check", sql`${table.utr} ~ '^[0-9]{12}$'`),
  ]
)

/** Pictures of payments (WebP), when no image service is set. Private: never send one without a check. */
export const paymentScreenshots = pgTable("payment_screenshots", {
  key: text("key").primaryKey(),
  data: bytea("data").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
})

export type User = typeof users.$inferSelect
export type Clinic = typeof clinics.$inferSelect
export type Session = typeof sessions.$inferSelect
export type BookingRow = typeof bookings.$inferSelect
export type VisitRow = typeof visits.$inferSelect
