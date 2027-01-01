import { env } from "../../config/env.js"
import type { Clinic } from "../../db/schema.js"
import { AppError } from "../../lib/app-error.js"

/** UPI clinics need an ID to pay to, and UPI booking must be switched on. */
export function canBookOnline({ paymentMode, upiId }: Pick<Clinic, "paymentMode" | "upiId">): boolean {
  return paymentMode === "CLINIC" || (env.UPI_BOOKING_ENABLED && upiId !== null)
}

export function checkCanBookOnline(clinic: Pick<Clinic, "paymentMode" | "upiId">): void {
  if (!canBookOnline(clinic)) {
    throw new AppError(409, "UPI_NOT_READY", "This clinic cannot be booked online yet")
  }
}
