/**
 * Adds sample clinics, doctors, reviews, two weeks of sessions and some bookings for today.
 * Development only.
 * Run it again when the dates run out: existing rows stay as they are.
 */
import { and, eq, inArray, notExists, notInArray, sql } from "drizzle-orm"
import { addDays, getIndiaNow, toIndiaDate } from "../lib/india-time.js"
import { closeDatabase, db } from "./client.js"
import { bookings, clinics, doctors, feedback, sessions } from "./schema.js"

const DAYS = 14
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]

// Fixed IDs let a second run recognise the rows it already added.
const clinicId = (n: number) => `00000000-0000-4000-8000-00000000010${n}`
const doctorId = (n: number) => `00000000-0000-4000-8000-00000000020${n}`
const reviewId = (n: number) => `00000000-0000-4000-8000-${String(300 + n).padStart(12, "0")}`

const morning = { type: "MORNING", startTime: "09:00", endTime: "12:00" } as const
const evening = { type: "EVENING", startTime: "17:00", endTime: "20:00" } as const
const lateEvening = { type: "EVENING", startTime: "18:00", endTime: "21:00" } as const

// The phone number and the UPI IDs are not real, so nobody calls or pays them by mistake.
const SAMPLE_PHONE = "0000000000"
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

// This evening's tokens. Doctor 1 matches the design, doctor 2 has payments to approve,
// and doctor 4 is full.
const sampleBookings: { doctor: number; confirmed: number; pending: number }[] = [
  { doctor: 1, confirmed: 21, pending: 0 },
  { doctor: 2, confirmed: 12, pending: 3 },
  { doctor: 4, confirmed: 25, pending: 0 },
]

async function seed() {
  const [realClinic] = await db
    .select({ id: clinics.id })
    .from(clinics)
    .where(notInArray(clinics.id, sampleClinics.map((clinic) => clinic.id)))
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
      return Array.from({ length: confirmed + pending }, (_, index) => ({
        sessionId: session.id,
        tokenNumber: index + 1,
        status: index < confirmed ? ("CONFIRMED" as const) : ("PAYMENT_PENDING" as const),
        fee,
        estimatedAt: toIndiaDate(session.date, session.startTime),
      }))
    })
    if (newBookings.length > 0) await tx.insert(bookings).values(newBookings)
  })

  console.log(`Sample doctors are ready, with sessions until ${addDays(today, DAYS - 1)}`)
}

try {
  await seed()
} catch (error) {
  console.error("Could not add sample data:", error)
  process.exitCode = 1
} finally {
  await closeDatabase()
}
