import { z } from "zod"

/** Who a booking is for, checked the same way online and at the desk. */
export const patientFields = {
  name: z.string().trim().min(1).max(80),
  age: z.int().min(0).max(120),
  // Indian mobile number, without +91
  phone: z.string().regex(/^[6-9]\d{9}$/),
}
