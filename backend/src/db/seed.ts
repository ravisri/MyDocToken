/**
 * Adds sample clinics, doctors and two weeks of sessions. Development only.
 * Run it again when the dates run out: existing rows stay as they are.
 */
import { notInArray } from "drizzle-orm"
import { addDays, getIndiaNow } from "../lib/india-time.js"
import { closeDatabase, db } from "./client.js"
import { clinics, doctors, sessions } from "./schema.js"

const DAYS = 14
const EVERY_DAY = [0, 1, 2, 3, 4, 5, 6]

// Fixed IDs let a second run recognise the rows it already added.
const clinicId = (n: number) => `00000000-0000-4000-8000-00000000010${n}`
const doctorId = (n: number) => `00000000-0000-4000-8000-00000000020${n}`

const morning = { type: "MORNING", startTime: "09:00", endTime: "12:00" } as const
const evening = { type: "EVENING", startTime: "17:00", endTime: "20:00" } as const
const lateEvening = { type: "EVENING", startTime: "18:00", endTime: "21:00" } as const

const sampleClinics: (typeof clinics.$inferInsert & { id: string })[] = [
  { id: clinicId(1), name: "Sri Sai Clinic", area: "Hanamkonda", city: "Warangal", latitude: 18.0072, longitude: 79.5584, paymentMode: "CLINIC" },
  { id: clinicId(2), name: "Little Stars Clinic", area: "Hanamkonda", city: "Warangal", latitude: 18.0136, longitude: 79.5641, paymentMode: "UPI" },
  { id: clinicId(3), name: "Kakatiya Skin Care", area: "Hanamkonda", city: "Warangal", latitude: 18.0021, longitude: 79.5702, paymentMode: "UPI" },
  { id: clinicId(4), name: "Fort Road Clinic", area: "Warangal", city: "Warangal", latitude: 17.9689, longitude: 79.5941, paymentMode: "CLINIC" },
  { id: clinicId(5), name: "Kazipet Eye Clinic", area: "Kazipet", city: "Warangal", latitude: 17.9756, longitude: 79.502, paymentMode: "CLINIC" },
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

async function seed() {
  const [realClinic] = await db
    .select({ id: clinics.id })
    .from(clinics)
    .where(notInArray(clinics.id, sampleClinics.map((clinic) => clinic.id)))
    .limit(1)
  if (realClinic) {
    throw new Error("This database has real clinics, so no sample data was added")
  }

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
    await tx.insert(clinics).values(sampleClinics).onConflictDoNothing()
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
