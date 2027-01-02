/**
 * Adds sample clinics, doctors, clinics that wait for our admin, accounts for each role, reviews, two weeks of sessions and some bookings for today.
 * Development only.
 * Run it again when the dates run out: existing rows stay as they are.
 */
import { and, eq, inArray, isNull, notExists, notInArray, sql } from "drizzle-orm"
import sharp from "sharp"
import { addDays, getIndiaNow, toIndiaDate } from "../lib/india-time.js"
import { sampleAccounts } from "../modules/auth/sample-accounts.js"
import { closeDatabase, db } from "./client.js"
import {
  bookings,
  clinicCertificates,
  clinicDrafts,
  clinicMembers,
  clinics,
  doctors,
  feedback,
  paymentProofs,
  paymentScreenshots,
  sessions,
  users,
} from "./schema.js"
import { ONLINE_PATIENT_ID, SAMPLE_PHONE, sampleQueue } from "./sample-queue.js"

const DAYS = 14
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]

// Fixed IDs let a second run recognise the rows it already added.
const clinicId = (n: number) => `00000000-0000-4000-8000-00000000010${n}`
const doctorId = (n: number) => `00000000-0000-4000-8000-00000000020${n}`
const reviewId = (n: number) => `00000000-0000-4000-8000-${String(300 + n).padStart(12, "0")}`

const morning = { type: "MORNING", startTime: "09:00", endTime: "12:00" } as const
const evening = { type: "EVENING", startTime: "17:00", endTime: "20:00" } as const
const lateEvening = { type: "EVENING", startTime: "18:00", endTime: "21:00" } as const

// The UPI IDs are not real, so nobody pays them by mistake.
const sampleClinics: (typeof clinics.$inferInsert & { id: string })[] = [
  { id: clinicId(1), name: "Sri Sai Clinic", address: "Main Road", area: "Hanamkonda", city: "Warangal", latitude: 18.0072, longitude: 79.5584, paymentMode: "CLINIC", phone: SAMPLE_PHONE },
  { id: clinicId(2), name: "Little Stars Clinic", address: "Nakkalagutta", area: "Hanamkonda", city: "Warangal", latitude: 18.0136, longitude: 79.5641, paymentMode: "UPI", upiId: "littlestars@example", phone: SAMPLE_PHONE },
  { id: clinicId(3), name: "Kakatiya Skin Care", address: "University Road", area: "Hanamkonda", city: "Warangal", latitude: 18.0021, longitude: 79.5702, paymentMode: "UPI", upiId: "kakatiyaskin@example", phone: SAMPLE_PHONE },
  { id: clinicId(4), name: "Fort Road Clinic", address: "Fort Road", area: "Warangal", city: "Warangal", latitude: 17.9689, longitude: 79.5941, paymentMode: "CLINIC", phone: SAMPLE_PHONE },
  { id: clinicId(5), name: "Kazipet Eye Clinic", address: "Station Road", area: "Kazipet", city: "Warangal", latitude: 17.9756, longitude: 79.502, paymentMode: "CLINIC", phone: SAMPLE_PHONE },
]

// weekdays: 0 is Sunday. The Kazipet doctor shows what an area looks like with nobody in today.
const sampleDoctors = [
  { id: doctorId(1), clinicId: clinicId(1), name: "Dr. Lakshmi Rao", specialization: "GENERAL", fee: 300, sessions: [morning, evening], capacity: 40, weekdays: EVERY_DAY },
  { id: doctorId(2), clinicId: clinicId(2), name: "Dr. Imran Khan", specialization: "CHILDREN", fee: 250, sessions: [lateEvening], capacity: 30, weekdays: EVERY_DAY },
  { id: doctorId(3), clinicId: clinicId(3), name: "Dr. Sneha Reddy", specialization: "SKIN", fee: 400, sessions: [morning, evening], capacity: 20, weekdays: EVERY_DAY },
  { id: doctorId(4), clinicId: clinicId(4), name: "Dr. Padma Devi", specialization: "WOMEN", fee: 350, sessions: [morning, evening], capacity: 25, weekdays: EVERY_DAY },
  { id: doctorId(5), clinicId: clinicId(4), name: "Dr. Ravi Kumar", specialization: "BONES", fee: 400, sessions: [lateEvening], capacity: 25, weekdays: EVERY_DAY },
  { id: doctorId(6), clinicId: clinicId(5), name: "Dr. Joseph Mathew", specialization: "EYES", fee: 300, sessions: [morning], capacity: 30, weekdays: [1, 4] },
] as const

type SampleReview = {
  doctor: number
  patientName: string
  rating: number
  comment?: string
  doctorReply?: string
}

// Newest first. Doctor 1 has enough for "See all", and doctor 6 has none.
// Add new ones at the end: the position gives each review its fixed ID.
const sampleReviews: SampleReview[] = [
  { doctor: 1, patientName: "Suresh K.", rating: 5, comment: "Token was called close to the estimated time.", doctorReply: "Thank you, Suresh. Get well soon." },
  { doctor: 1, patientName: "Padma R.", rating: 4, comment: "Good doctor. The waiting room was full in the evening." },
  { doctor: 1, patientName: "Anil M.", rating: 5, comment: "Explained the medicines clearly." },
  { doctor: 1, patientName: "Kavitha S.", rating: 5 },
  { doctor: 1, patientName: "Ramesh B.", rating: 4, comment: "డాక్టర్ గారు ఓపికగా విన్నారు." },
  { doctor: 1, patientName: "Farah A.", rating: 5, comment: "My mother felt comfortable talking to her." },
  { doctor: 1, patientName: "Venkat P.", rating: 3, comment: "I waited 40 minutes after my estimated time.", doctorReply: "Sorry, Venkat. We had an emergency that evening." },
  { doctor: 1, patientName: "Swathi G.", rating: 5, comment: "Quick check-in at the desk." },
  { doctor: 1, patientName: "Mahesh T.", rating: 5 },
  { doctor: 1, patientName: "Jyothi N.", rating: 4, comment: "Clean clinic and polite staff." },
  { doctor: 1, patientName: "Srinivas D.", rating: 5, comment: "Fever went down in two days." },
  { doctor: 1, patientName: "Lavanya C.", rating: 5, comment: "Will come again." },
  { doctor: 2, patientName: "Harika V.", rating: 5, comment: "Very gentle with my son." },
  { doctor: 2, patientName: "Naveen J.", rating: 4 },
  { doctor: 3, patientName: "Divya L.", rating: 4, comment: "The cream worked well." },
  { doctor: 4, patientName: "Sunitha E.", rating: 5, comment: "Listened to all my questions." },
  { doctor: 5, patientName: "Raju Y.", rating: 4, comment: "Knee pain is much better now." },
]

const draftOwnerId = (n: number) => `00000000-0000-4000-8000-00000000050${n}`
const daysAgo = (days: number) => new Date(Date.now() - days * 24 * 60 * 60 * 1000)

const sampleDraftProfile = {
  isOwnerDoctor: true,
  address: "Main Road",
  medicalCouncil: "ANDHRA_PRADESH" as const,
  phone: SAMPLE_PHONE,
  weekdays: [1, 2, 3, 4, 5, 6],
  isMorningOpen: true,
  morningStart: "09:00",
  morningEnd: "12:00",
  morningTokens: 20,
  isEveningOpen: true,
  eveningStart: "17:00",
  eveningEnd: "20:00",
  eveningTokens: 30,
  fee: 300,
  paymentMode: "CLINIC" as const,
  upiId: "",
}

// For our admin (A2). Each has its own sample owner, because a person has one draft.
const sampleDrafts: (typeof clinicDrafts.$inferInsert)[] = [
  { ...sampleDraftProfile, userId: draftOwnerId(1), name: "Sunrise Eye Clinic", doctorName: "Padma Latha", area: "Benz Circle", city: "Vijayawada", latitude: 16.4975, longitude: 80.6559, registrationNumber: "SAMPLE-1001", specialization: "EYES", sentAt: daysAgo(2) },
  { ...sampleDraftProfile, userId: draftOwnerId(2), name: "Vasavi Dental Clinic", doctorName: "Harish Goud", area: "Karimnagar", city: "Karimnagar", latitude: 18.4386, longitude: 79.1288, registrationNumber: "SAMPLE-1002", medicalCouncil: "TELANGANA", specialization: "TEETH", sentAt: daysAgo(0) },
  { ...sampleDraftProfile, userId: draftOwnerId(3), name: "City Care Clinic", doctorName: "Anil Varma", area: "Magunta Layout", city: "Nellore", latitude: 14.4426, longitude: 79.9865, registrationNumber: "SAMPLE-1003", specialization: "GENERAL", sentBackReason: "CERTIFICATE_UNCLEAR", sentBackAt: daysAgo(3) },
]

// The payments that wait on R3, in the order of their tokens. The second person sent it again.
const samplePayments = [
  { patientName: "Meera Joshi", utrs: ["234567890123"], minutesAgo: 31 },
  { patientName: "Kiran Kumar", utrs: ["345678901243", "345678901234"], minutesAgo: 18 },
  { patientName: "Aarav Reddy", utrs: ["123456789012"], minutesAgo: 1 },
]

// This evening's tokens. Doctor 1 matches the design, doctor 2 has a queue and payments to approve,
// and doctor 4 is full.
const sampleBookings: { doctor: number; confirmed: number; pending: number }[] = [
  { doctor: 1, confirmed: 21, pending: 0 },
  { doctor: 2, confirmed: 18, pending: 3 },
  { doctor: 4, confirmed: 25, pending: 0 },
]

async function seed() {
  const [realClinic] = await db
    .select({ id: clinics.id })
    .from(clinics)
    .where(
      and(
        notInArray(clinics.id, sampleClinics.map((clinic) => clinic.id)),
        // A clinic that our admin made from a sample draft is a sample too.
        notExists(
          db
            .select({ id: clinicDrafts.clinicId })
            .from(clinicDrafts)
            .where(
              and(
                eq(clinicDrafts.clinicId, clinics.id),
                inArray(clinicDrafts.userId, sampleDrafts.map(({ userId }) => userId))
              )
            )
        )
      )
    )
    .limit(1)
  if (realClinic) {
    throw new Error("This database has real clinics, so no sample data was added")
  }

  const verifiedAt = new Date()
  const today = getIndiaNow().date
  const sampleSessions = sampleDoctors.flatMap((doctor) =>
    Array.from({ length: DAYS }, (_, day) => addDays(today, day))
      .filter((date) => doctor.weekdays.some((weekday) => weekday === new Date(date).getUTCDay()))
      .flatMap((date) =>
        doctor.sessions.map((session) => ({
          ...session,
          doctorId: doctor.id,
          date,
          capacity: doctor.capacity,
        }))
      )
  )

  await db.transaction(async (tx) => {
    await tx
      .insert(clinics)
      .values(sampleClinics.map((clinic) => ({ ...clinic, verifiedAt })))
      // Fills in columns that did not exist when an older seed added the clinic.
      .onConflictDoUpdate({
        target: clinics.id,
        set: {
          address: sql`coalesce(${clinics.address}, excluded.address)`,
          verifiedAt: sql`coalesce(${clinics.verifiedAt}, excluded.verified_at)`,
          upiId: sql`coalesce(${clinics.upiId}, excluded.upi_id)`,
          phone: sql`coalesce(${clinics.phone}, excluded.phone)`,
        },
      })
    await tx
      .insert(doctors)
      .values(
        sampleDoctors.map(({ id, clinicId, name, specialization, fee }) => ({
          id,
          clinicId,
          name,
          specialization,
          fee,
        }))
      )
      .onConflictDoNothing()
    await tx
      .insert(users)
      .values([
        ...sampleAccounts.map(({ id, key, name, email, isAdmin }) => ({
          id,
          // Google's own IDs are numbers, so this never matches a real person.
          googleId: `sample:${key}`,
          name,
          email,
          isAdmin,
        })),
        ...sampleDrafts.map(({ userId, doctorName }, index) => ({
          id: userId,
          googleId: `sample:draft-owner-${index + 1}`,
          name: doctorName,
          email: `draft-owner-${index + 1}@example.com`,
        })),
        {
          id: ONLINE_PATIENT_ID,
          googleId: "sample:online-patients",
          name: "Sample Online Patients",
          email: "online-patients@example.com",
        },
      ])
      .onConflictDoNothing()
    // Also in a database from an older seed. Keeps a link that someone made with staff:add.
    await tx
      .update(doctors)
      .set({ userId: sampleAccounts.find(({ key }) => key === "doctor")?.id })
      .where(and(eq(doctors.id, doctorId(2)), isNull(doctors.userId)))
    // All at clinic 2, which has payments to check.
    await tx
      .insert(clinicMembers)
      .values(
        sampleAccounts.flatMap(({ id, role }) =>
          role ? [{ userId: id, clinicId: clinicId(2), role }] : []
        )
      )
      .onConflictDoNothing()
    await addDrafts(tx)
    await tx.insert(sessions).values(sampleSessions).onConflictDoNothing()
    await tx
      .insert(feedback)
      .values(
        sampleReviews.map(({ doctor, ...review }, index) => ({
          ...review,
          id: reviewId(index + 1),
          doctorId: doctorId(doctor),
          createdAt: new Date(`${addDays(today, -1 - index)}T12:00:00Z`),
        }))
      )
      .onConflictDoNothing()

    // Only sessions nobody has booked yet, so a second run adds nothing twice.
    const emptySessions = await tx
      .select({ session: sessions, fee: doctors.fee })
      .from(sessions)
      .innerJoin(doctors, eq(doctors.id, sessions.doctorId))
      .where(
        and(
          eq(sessions.date, today),
          eq(sessions.type, "EVENING"),
          inArray(sessions.doctorId, sampleBookings.map(({ doctor }) => doctorId(doctor))),
          notExists(
            tx.select({ id: bookings.id }).from(bookings).where(eq(bookings.sessionId, sessions.id))
          )
        )
      )
    const newBookings = emptySessions.flatMap(({ session, fee }) => {
      const sample = sampleBookings.find(({ doctor }) => doctorId(doctor) === session.doctorId)
      const { confirmed = 0, pending = 0 } = sample ?? {}
      const start = toIndiaDate(session.date, session.startTime).getTime()
      const end = toIndiaDate(session.date, session.endTime).getTime()
      return Array.from({ length: confirmed + pending }, (_, index) => {
        const isConfirmed = index < confirmed
        const { isWalkIn = false, ...patient } =
          (sample?.doctor === 2 && isConfirmed && sampleQueue[index]) || {}
        // Doctor 2 takes UPI, so only walk-ins still have to pay.
        const isPaid = sample?.doctor === 2 && isConfirmed && !isWalkIn
        return {
          sessionId: session.id,
          tokenNumber: index + 1,
          // Only walk-ins have no user.
          userId: isWalkIn ? null : ONLINE_PATIENT_ID,
          status: isConfirmed ? ("CONFIRMED" as const) : ("PAYMENT_PENDING" as const),
          fee,
          // To 5 minutes, like the estimate of a real booking.
          estimatedAt: new Date(
            Math.ceil((start + (index * (end - start)) / session.capacity) / 300_000) * 300_000
          ),
          paidAt: isPaid ? new Date() : null,
          paidWith: isPaid ? ("UPI" as const) : null,
          ...patient,
          ...(patient.patientName && {
            patientPhone: SAMPLE_PHONE,
            problems: patient.problems ?? (isWalkIn ? [] : ["FEVER" as const]),
          }),
          ...(!isConfirmed && {
            patientName: samplePayments[index - confirmed]?.patientName,
            patientAge: 30,
            patientPhone: SAMPLE_PHONE,
          }),
        }
      })
    })
    if (newBookings.length > 0) {
      const saved = await tx.insert(bookings).values(newBookings).returning()
      await addPayments(
        tx,
        saved.filter(({ status }) => status === "PAYMENT_PENDING")
      )
    }
  })

  console.log(`Sample doctors are ready, with sessions until ${addDays(today, DAYS - 1)}`)
}

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/** A draft that is already there stays as it is. */
async function addDrafts(tx: Transaction) {
  const added = await tx
    .insert(clinicDrafts)
    .values(sampleDrafts)
    .onConflictDoNothing()
    .returning({ userId: clinicDrafts.userId })
  if (added.length === 0) return
  const data = await drawCertificate()
  await tx
    .insert(clinicCertificates)
    .values(
      added.map(({ userId }) => ({ userId, name: "certificate.jpg", type: "image/webp", data }))
    )
}

/** Gives each of these bookings the proofs from samplePayments. */
async function addPayments(tx: Transaction, pending: (typeof bookings.$inferSelect)[]) {
  for (const booking of pending) {
    const sample = samplePayments.find(({ patientName }) => patientName === booking.patientName)
    for (const [index, utr] of (sample?.utrs ?? []).entries()) {
      const isLast = index === (sample?.utrs.length ?? 0) - 1
      // An earlier try was sent, and rejected, before the last one.
      const sentAt = new Date(Date.now() - ((sample?.minutesAgo ?? 0) + (isLast ? 0 : 20)) * 60_000)
      const key = `sample/${booking.id}/${index}`
      await tx.insert(paymentScreenshots).values({ key, data: await drawScreenshot(booking.fee, utr) })
      await tx.insert(paymentProofs).values({
        bookingId: booking.id,
        utr,
        screenshotStore: "DATABASE",
        screenshotKey: key,
        createdAt: sentAt,
        ...(!isLast && { rejection: "UTR_NOT_FOUND", reviewedAt: sentAt }),
      })
    }
  }
}

function drawCertificate(): Promise<Buffer> {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="700" font-family="sans-serif" text-anchor="middle">
    <rect width="1000" height="700" fill="#ffffff"/>
    <rect x="30" y="30" width="940" height="640" fill="none" stroke="#15275f" stroke-width="6"/>
    <text x="500" y="300" font-size="52">Certificate of registration</text>
    <text x="500" y="400" font-size="32">Sample picture</text>
  </svg>`
  return sharp(Buffer.from(svg)).webp().toBuffer()
}

/** A picture with the shape of a phone screen, clearly marked as a sample. */
function drawScreenshot(fee: number, utr: string): Promise<Buffer> {
  const text = (y: number, size: number, words: string) =>
    `<text x="360" y="${y}" font-size="${size}" text-anchor="middle" font-family="sans-serif">${words}</text>`
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280">
    <rect width="720" height="1280" fill="#ffffff"/>
    <circle cx="360" cy="380" r="90" fill="#d0efe8"/>
    <path d="m315 380 32 34 60-68" fill="none" stroke="#004d45" stroke-width="14"/>
    ${text(590, 72, `Rs. ${fee}`)}${text(690, 36, `UTR ${utr}`)}${text(790, 32, "Sample picture")}
  </svg>`
  return sharp(Buffer.from(svg)).webp().toBuffer()
}

try {
  await seed()
} catch (error) {
  console.error("Could not add sample data:", error)
  process.exitCode = 1
} finally {
  await closeDatabase()
}
