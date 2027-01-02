import { VISIT_LIMITS, type VisitRecord } from "@shared/visits"

import type { VisitRecordText } from "@/pages/visit-record-text"

/** As typed, before it is checked. */
export type TypedVisit = {
  weight: string
  bpUpper: string
  bpLower: string
  notes: string
}

export type VisitErrors = { weight?: string; bp?: string; notes?: string }

export function toTypedVisit(record: VisitRecord | null): TypedVisit {
  return {
    weight: record?.weightKg?.toString() ?? "",
    bpUpper: record?.bpUpper?.toString() ?? "",
    bpLower: record?.bpLower?.toString() ?? "",
    notes: record?.notes ?? "",
  }
}

export function toRecord(typed: TypedVisit): VisitRecord {
  return {
    weightKg: toNumber(typed.weight),
    bpUpper: toNumber(typed.bpUpper),
    bpLower: toNumber(typed.bpLower),
    notes: typed.notes.trim() || null,
  }
}

/** What to correct before the record can be saved. Empty when all is fine. */
export function getVisitErrors(
  typed: TypedVisit,
  text: VisitRecordText
): VisitErrors {
  const record = toRecord(typed)
  const errors: VisitErrors = {}

  if (
    typed.weight !== "" &&
    !isBetween(record.weightKg, VISIT_LIMITS.weightKg)
  ) {
    errors.weight = text.checkWeight
  }

  const { bpUpper, bpLower } = record
  if (typed.bpUpper !== "" || typed.bpLower !== "") {
    if (typed.bpUpper === "" || typed.bpLower === "") {
      errors.bp = text.addBothBp
    } else if (
      !isBetween(bpUpper, VISIT_LIMITS.bpUpper) ||
      !isBetween(bpLower, VISIT_LIMITS.bpLower)
    ) {
      errors.bp = text.checkBp
    } else if (Number(bpUpper) <= Number(bpLower)) {
      errors.bp = text.upperMustBeHigher
    }
  }

  if ((record.notes?.length ?? 0) > VISIT_LIMITS.notes) {
    errors.notes = text.notesTooLong
  } else if (Object.values(typed).every((value) => value.trim() === "")) {
    errors.notes = text.addSomething
  }
  return errors
}

/** null for an empty field, NaN for something that is not a number. */
function toNumber(value: string): number | null {
  if (value === "") return null
  return /^\d+(\.\d{1,2})?$/.test(value) ? Number(value) : NaN
}

function isBetween(
  value: number | null,
  { min, max }: { min: number; max: number }
) {
  return value !== null && value >= min && value <= max
}
