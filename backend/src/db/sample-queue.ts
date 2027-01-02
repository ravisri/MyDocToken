import type { bookings } from "./schema.js"

/** Sample data of doctor 2, used by seed.ts and demo-queue.ts. */

export const SAMPLE_DOCTOR_ID = "00000000-0000-4000-8000-000000000202"

// Owns the sample bookings made online. Nobody can sign in as this person, so no sample
// account has a Home full of bookings.
export const ONLINE_PATIENT_ID = "00000000-0000-4000-8000-000000000499"

// Not a real number, so nobody calls it by mistake.
export const SAMPLE_PHONE = "0000000000"

export type SamplePatient = Partial<Pick<
  typeof bookings.$inferInsert,
  "patientName" | "patientAge" | "problems" | "queueStatus" | "status"
>> & { isWalkIn?: boolean }

const seen = { queueStatus: "DONE", status: "COMPLETED" } as const

/** The evening on R1 and D1, from token 1 on. The first ten were already seen. */
export const sampleQueue: SamplePatient[] = [
  { patientName: "Arjun Verma", patientAge: 4, ...seen },
  { patientName: "Sara Thomas", patientAge: 9, ...seen },
  { patientName: "Nithya Rao", patientAge: 2, ...seen },
  { patientName: "Kabir Singh", patientAge: 7, ...seen },
  { patientName: "Anika Shah", patientAge: 5, ...seen },
  { patientName: "Rahul Goud", patientAge: 10, ...seen },
  { patientName: "Zoya Ali", patientAge: 3, ...seen },
  { patientName: "Tejas Naidu", patientAge: 8, ...seen },
  { patientName: "Pooja Iyer", patientAge: 6, ...seen },
  { patientName: "Varun Das", patientAge: 1, ...seen },
  { patientName: "Nikhil Jain", patientAge: 8, problems: ["PAIN"], queueStatus: "SKIPPED" },
  { patientName: "Sana Sheikh", patientAge: 7, problems: ["COUGH_COLD"], queueStatus: "WITH_DOCTOR" },
  { patientName: "Rohan Das", patientAge: 5, queueStatus: "CHECKED_IN" },
  { patientName: "Diya Patel", patientAge: 3 },
  { patientName: "Vivaan Rao", patientAge: 9, queueStatus: "CHECKED_IN", isWalkIn: true },
  { patientName: "Isha Nair", patientAge: 6 },
  { patientName: "Charan Teja", patientAge: 4 },
  { patientName: "Myra Khan", patientAge: 11 },
]
