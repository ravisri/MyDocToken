import { useId, type ReactNode, type Ref } from "react"
import { VISIT_LIMITS, type PastVisit } from "@shared/visits"

import { AppInput } from "@/components/app/AppInput"
import { AppTextarea } from "@/components/app/AppTextarea"
import { FieldErrorText } from "@/components/app/FieldErrorText"
import { FormField } from "@/components/app/FormField"
import { ProfileCard } from "@/components/app/ProfileCard"
import { QuickNotes } from "@/components/app/QuickNotes"
import { formatVisitDate } from "@/lib/format-session"
import type { TypedVisit, VisitErrors } from "@/lib/visit-errors"
import type { VisitRecordText } from "@/pages/visit-record-text"
import { useLanguageStore } from "@/stores/language-store"

type VisitFormProps = {
  ref?: Ref<HTMLDivElement>
  typed: TypedVisit
  errors: VisitErrors
  /** To show the values of last time. */
  pastVisits: PastVisit[]
  serverDate: string
  isLocked: boolean
  text: VisitRecordText
  className?: string
  onChange: (typed: TypedVisit) => void
  /** The buttons, on desktop. */
  children: ReactNode
}

/** Large numbers: the doctor types them while the patient waits. */
const numberClass =
  "h-(--control-lg) text-xl font-semibold tabular-nums md:text-xl"

/** What the doctor measured, found and advised. */
export function VisitForm({
  ref,
  typed,
  errors,
  pastVisits,
  serverDate,
  isLocked,
  text,
  className,
  onChange,
  children,
}: VisitFormProps) {
  const language = useLanguageStore((state) => state.language)
  const bpId = useId()

  const hasVisited = pastVisits.length > 0
  const lastWeight = pastVisits.find(({ record }) => record?.weightKg != null)
  const lastBp = pastVisits.find(({ record }) => record?.bpUpper != null)
  const formatPast = ({ date }: PastVisit) =>
    formatVisitDate(date, serverDate, language)

  const weightNote = lastWeight?.record?.weightKg
    ? text.lastWeight(lastWeight.record.weightKg, formatPast(lastWeight))
    : hasVisited
      ? text.noLastWeight
      : undefined
  const bpNote = lastBp?.record
    ? text.lastBp(
        `${lastBp.record.bpUpper}/${lastBp.record.bpLower}`,
        formatPast(lastBp)
      )
    : hasVisited
      ? text.noLastBp
      : undefined

  const bpProps = {
    inputMode: "numeric",
    autoComplete: "off",
    maxLength: 3,
    readOnly: isLocked,
    "aria-invalid": errors.bp !== undefined,
    "aria-describedby":
      [errors.bp && `${bpId}-error`, bpNote && `${bpId}-note`]
        .filter(Boolean)
        .join(" ") || undefined,
    className: numberClass,
  } as const

  return (
    <ProfileCard className={className}>
      <h2 className="type-heading">{text.today}</h2>
      <div ref={ref} className="flex flex-col gap-4">
        <div className="flex flex-wrap gap-4">
          <FormField
            label={text.weight}
            hint={text.optional}
            error={errors.weight}
            hasLiveError
            note={weightNote}
            className="min-w-0 flex-[1_1_200px]"
          >
            {(props) => (
              <div className="relative">
                <AppInput
                  {...props}
                  name="weight"
                  aria-label={text.weightInKg}
                  inputMode="decimal"
                  autoComplete="off"
                  maxLength={6}
                  readOnly={isLocked}
                  value={typed.weight}
                  onChange={(event) =>
                    onChange({
                      ...typed,
                      // Some keyboards have only a comma.
                      weight: event.target.value
                        .replace(",", ".")
                        .replace(/[^\d.]/g, ""),
                    })
                  }
                  className={`${numberClass} ${language === "te" ? "pr-20" : "pr-14"}`}
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-y-0 right-4 flex items-center type-body text-muted-foreground"
                >
                  {text.kg}
                </span>
              </div>
            )}
          </FormField>
          <fieldset className="min-w-0 flex-[1_1_200px]">
            <legend className="mb-1 flex w-full items-center justify-between gap-2">
              <span className="type-label">{text.bp}</span>
              <span className="type-caption text-muted-foreground">
                {text.optional}
              </span>
            </legend>
            <div className="flex items-center gap-2">
              <AppInput
                {...bpProps}
                name="bpUpper"
                aria-label={text.bpUpper}
                placeholder={text.upper}
                value={typed.bpUpper}
                onChange={(event) =>
                  onChange({ ...typed, bpUpper: toDigits(event.target.value) })
                }
              />
              <span aria-hidden className="type-heading text-muted-foreground">
                /
              </span>
              <AppInput
                {...bpProps}
                name="bpLower"
                aria-label={text.bpLower}
                placeholder={text.lower}
                value={typed.bpLower}
                onChange={(event) =>
                  onChange({ ...typed, bpLower: toDigits(event.target.value) })
                }
              />
            </div>
            <div role="alert">
              {errors.bp !== undefined && (
                <p id={`${bpId}-error`}>
                  <FieldErrorText className="mt-1">{errors.bp}</FieldErrorText>
                </p>
              )}
            </div>
            {bpNote !== undefined && (
              <p
                id={`${bpId}-note`}
                className="mt-1 type-caption text-muted-foreground"
              >
                {bpNote}
              </p>
            )}
          </fieldset>
        </div>
        <FormField
          label={text.notes}
          hint={text.optional}
          error={errors.notes}
          hasLiveError
        >
          {(props) => (
            <AppTextarea
              {...props}
              name="notes"
              placeholder={text.notesExample}
              maxLength={VISIT_LIMITS.notes}
              readOnly={isLocked}
              value={typed.notes}
              onChange={(event) =>
                onChange({ ...typed, notes: event.target.value })
              }
              className="min-h-36 py-3"
            />
          )}
        </FormField>
        <QuickNotes
          notes={typed.notes}
          isLocked={isLocked}
          text={text}
          onNotesChange={(notes) => onChange({ ...typed, notes })}
        />
      </div>
      {children}
    </ProfileCard>
  )
}

function toDigits(value: string) {
  return value.replace(/\D/g, "")
}
