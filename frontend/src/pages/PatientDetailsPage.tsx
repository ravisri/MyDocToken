import { useId, useRef, useState, type FormEvent } from "react"
import type { Booking, Problem } from "@shared/bookings"
import type { FamilyMember, Relation } from "@shared/family"
import { Ticket } from "lucide-react"
import { Navigate, useParams } from "react-router-dom"

import { useBooking, useExtendHold, useSavePatient } from "@/api/bookings"
import { useFamily } from "@/api/family"
import { AppButton } from "@/components/app/AppButton"
import { AppInput } from "@/components/app/AppInput"
import { AppSelect } from "@/components/app/AppSelect"
import { AppTextarea } from "@/components/app/AppTextarea"
import { BookingHeader } from "@/components/app/BookingHeader"
import { BookingMessage } from "@/components/app/BookingMessage"
import { BookingSummary } from "@/components/app/BookingSummary"
import { BookingTicket } from "@/components/app/BookingTicket"
import { FormField } from "@/components/app/FormField"
import { HoldTimer } from "@/components/app/HoldTimer"
import { PatientLayout } from "@/components/app/PatientLayout"
import {
  getPersonKey,
  PersonPicker,
  type PersonKey,
} from "@/components/app/PersonPicker"
import { ProblemPicker } from "@/components/app/ProblemPicker"
import { toSessionPath } from "@/lib/booking-choice"
import { formatFee, getBookingRows } from "@/lib/booking-rows"
import { isFailed } from "@/lib/is-failed"
import { formatPhone, isMobileNumber, toPhoneDigits } from "@/lib/phone"
import { useHoldTimeLeft } from "@/lib/use-hold-time-left"
import { bookingText } from "@/pages/booking-text"
import {
  patientDetailsText,
  type PatientDetailsText,
} from "@/pages/patient-details-text"
import { useLanguageStore } from "@/stores/language-store"

/** "I need more time" appears when this much is left. */
const LOW_TIME_MS = 2 * 60_000
const MAX_AGE = 120

const relationIds: Relation[] = [
  "MOTHER",
  "FATHER",
  "WIFE",
  "HUSBAND",
  "SON",
  "DAUGHTER",
  "OTHER",
]

/** P5. Who is coming? Saving it confirms the token. */
export function PatientDetailsPage() {
  const { bookingId = "" } = useParams()
  const bookingQuery = useBooking(bookingId)
  const familyQuery = useFamily()
  const booking = bookingQuery.data
  const isHeld = booking?.status === "HELD"

  if (isHeld && familyQuery.data) {
    return (
      <PatientForm
        key={booking.id}
        booking={booking}
        receivedAt={bookingQuery.dataUpdatedAt}
        members={familyQuery.data.members}
        // The server then answers EXPIRED.
        onEnd={() => void bookingQuery.refetch()}
      />
    )
  }
  // Also how the patient leaves this page after "Get my token".
  if (booking?.status === "CONFIRMED" || booking?.status === "COMPLETED") {
    return <Navigate to={`/bookings/${booking.id}`} replace />
  }
  return (
    <BookingMessage
      section="home"
      booking={booking}
      error={bookingQuery.error}
      hasFailed={isFailed(bookingQuery) || (isHeld && isFailed(familyQuery))}
      isWaiting={isHeld}
      hasActionBar
      onRetry={() => {
        if (!booking) void bookingQuery.refetch()
        if (!familyQuery.data) void familyQuery.refetch()
      }}
    />
  )
}

/** What the patient typed. */
type Fields = { name: string; age: string; phone: string }

type PatientFormProps = {
  booking: Booking
  receivedAt: number
  members: FamilyMember[]
  onEnd: () => void
}

function PatientForm({
  booking,
  receivedAt,
  members,
  onEnd,
}: PatientFormProps) {
  const language = useLanguageStore((state) => state.language)
  const text = patientDetailsText[language]
  const shared = bookingText[language]
  const formId = useId()
  const mainRef = useRef<HTMLElement>(null)

  const [person, setPerson] = useState<PersonKey>("SELF")
  const [fields, setFields] = useState(() => getFields(members, "SELF"))
  const [relation, setRelation] = useState<Relation | "">("")
  const [problems, setProblems] = useState<Problem[]>([])
  const [note, setNote] = useState("")
  // Errors show after the first try, and then disappear as the patient corrects them.
  const [showErrors, setShowErrors] = useState(false)

  const timeLeft = useHoldTimeLeft(booking, receivedAt, onEnd)
  const savePatient = useSavePatient(booking)
  const extendHold = useExtendHold(booking)
  const isLow = timeLeft <= LOW_TIME_MS
  const errors = showErrors ? getErrors(fields, text) : {}

  /** Removes old error messages. A request that is still running is left alone. */
  function clearFailures() {
    if (savePatient.isError) savePatient.reset()
    if (extendHold.isError) extendHold.reset()
  }

  function choosePerson(next: PersonKey) {
    clearFailures()
    setPerson(next)
    setFields(getFields(members, next))
    setRelation("")
    setShowErrors(false)
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (savePatient.isPending) return
    clearFailures()

    const [firstWrong] = Object.keys(getErrors(fields, text))
    setShowErrors(firstWrong !== undefined)
    if (firstWrong !== undefined) {
      const input = event.currentTarget.elements.namedItem(firstWrong)
      if (input instanceof HTMLElement) input.focus()
      return
    }

    const isSaved = person !== "SELF" && person !== "NEW"
    const newRelation = person === "SELF" ? "SELF" : relation || null
    savePatient.mutate({
      familyMemberId: isSaved ? person : null,
      relation: isSaved ? null : newRelation,
      name: fields.name.trim(),
      age: Number(fields.age),
      phone: toPhoneDigits(fields.phone),
      problems,
      note: note.trim(),
    })
  }

  function handleMoreTime() {
    if (extendHold.isPending) return
    clearFailures()
    extendHold.mutate(undefined, {
      // The button is about to disappear, so keep the focus on the page.
      onSuccess: () => mainRef.current?.focus({ preventScroll: true }),
    })
  }

  function getAnnouncement() {
    if (isLow) return text.twoMinutesLeft
    return extendHold.isSuccess ? text.timeAdded : ""
  }

  const problemMessage = (savePatient.isError || extendHold.isError) && (
    <p role="alert" className="type-label text-destructive">
      {savePatient.isError ? text.saveFailed : text.moreTimeFailed}
    </p>
  )
  const submitButton = (
    <AppButton
      type="submit"
      // The button is outside the form: in the phone bar, or in the booking card.
      form={formId}
      // Not "disabled" while waiting: that would take the keyboard focus away.
      aria-disabled={savePatient.isPending}
      className="min-w-46 aria-disabled:cursor-wait aria-disabled:opacity-70 max-[22rem]:grow"
    >
      <Ticket className="size-5" aria-hidden />
      {savePatient.isPending ? text.saving : text.submit}
    </AppButton>
  )
  const moreTimeButton = isLow && booking.canExtend && (
    <AppButton
      variant="ghost"
      aria-disabled={extendHold.isPending}
      onClick={handleMoreTime}
      className="-mx-2 px-2 text-primary"
    >
      {extendHold.isPending ? text.addingTime : text.moreTime}
    </AppButton>
  )
  const fee = formatFee(booking.fee)
  const { doctor, clinic } = booking

  return (
    <PatientLayout
      section="home"
      actionBar={
        <div className="flex flex-col gap-2">
          {problemMessage}
          <HoldTimer timeLeft={timeLeft} label={text.heldFor} barFirst>
            {submitButton}
          </HoldTimer>
          <div className="flex flex-wrap items-center justify-between gap-x-4">
            <p className="type-caption text-muted-foreground">
              {text.pay(fee)}
            </p>
            {moreTimeButton}
          </div>
        </div>
      }
    >
      <BookingHeader
        title={text.title}
        subtitle={`${doctor.name}, ${clinic.name}`}
        step={2}
        backTo={toSessionPath(booking)}
        backText={text.back}
        backLabel={text.backTo}
      >
        <BookingTicket booking={booking} />
      </BookingHeader>
      <p role="status" className="sr-only">
        {getAnnouncement()}
      </p>
      <main
        ref={mainRef}
        tabIndex={-1}
        className="mx-auto grid max-w-300 gap-6 px-4 py-6 outline-none md:px-6 md:pt-8 md:pb-16 lg:grid-cols-[minmax(0,1fr)_23.75rem] lg:items-start"
      >
        <form
          id={formId}
          noValidate
          onSubmit={handleSubmit}
          className="flex min-w-0 flex-col gap-7 md:gap-8 md:rounded-xl md:border md:bg-card md:p-6"
        >
          <PersonPicker
            members={members}
            value={person}
            text={text}
            onValueChange={choosePerson}
          />
          <section aria-labelledby={`${formId}-details`}>
            <h2 id={`${formId}-details`} className="mb-3 type-heading">
              {text.details}
            </h2>
            <div className="grid grid-cols-[6rem_minmax(0,1fr)] gap-4 md:grid-cols-[2fr_1fr_2fr]">
              <FormField
                label={text.name}
                error={errors.name}
                className="col-span-full md:col-span-1"
              >
                {(props) => (
                  <AppInput
                    {...props}
                    name="name"
                    autoComplete={person === "SELF" ? "name" : "off"}
                    maxLength={80}
                    value={fields.name}
                    onChange={(event) =>
                      setFields({ ...fields, name: event.target.value })
                    }
                  />
                )}
              </FormField>
              <FormField label={text.age} error={errors.age}>
                {(props) => (
                  <AppInput
                    {...props}
                    name="age"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={3}
                    value={fields.age}
                    onChange={(event) =>
                      setFields({ ...fields, age: event.target.value })
                    }
                  />
                )}
              </FormField>
              <FormField label={text.phone} error={errors.phone}>
                {(props) => (
                  <div className="relative">
                    <span
                      aria-hidden
                      className="absolute inset-y-0 left-3.5 flex items-center type-body text-muted-foreground"
                    >
                      +91
                    </span>
                    <AppInput
                      {...props}
                      name="phone"
                      type="tel"
                      inputMode="numeric"
                      autoComplete="tel-national"
                      className="pl-14"
                      value={fields.phone}
                      onChange={(event) =>
                        setFields({ ...fields, phone: event.target.value })
                      }
                    />
                  </div>
                )}
              </FormField>
              {person === "NEW" && (
                <FormField
                  label={text.relationLabel}
                  className="col-span-full md:max-w-80"
                >
                  {(props) => (
                    <AppSelect
                      {...props}
                      className="w-full"
                      value={relation}
                      options={[
                        { value: "", label: text.chooseRelation },
                        ...relationIds.map((value) => ({
                          value,
                          label: text.relation[value],
                        })),
                      ]}
                      onValueChange={setRelation}
                    />
                  )}
                </FormField>
              )}
            </div>
          </section>
          <fieldset className="min-w-0">
            <legend className="mb-1 type-heading">
              {text.problemTitle}{" "}
              <span className="type-caption text-muted-foreground">
                {text.optional}
              </span>
            </legend>
            <p className="mb-3 type-caption text-muted-foreground">
              {text.onlyClinic}
            </p>
            <ProblemPicker
              value={problems}
              text={text}
              onValueChange={setProblems}
            />
            <FormField label={text.note} className="mt-4">
              {(props) => (
                <AppTextarea
                  {...props}
                  name="note"
                  maxLength={500}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                />
              )}
            </FormField>
          </fieldset>
        </form>
        <div className="hidden min-w-0 flex-col gap-4 md:flex">
          <BookingTicket booking={booking} />
          <BookingSummary
            title={shared.yourBooking}
            header={
              <HoldTimer timeLeft={timeLeft} label={text.heldFor}>
                {moreTimeButton}
              </HoldTimer>
            }
            doctorName={doctor.name}
            detail={`${clinic.name} · ${fee}`}
            rows={getBookingRows(booking, language)}
          >
            {problemMessage}
            {submitButton}
          </BookingSummary>
        </div>
      </main>
    </PatientLayout>
  )
}

/** What we know about the chosen person. */
function getFields(members: FamilyMember[], person: PersonKey): Fields {
  const member = members.find((member) => getPersonKey(member) === person)
  // Most people give their own number for someone they add.
  const self = members.find(({ relation }) => relation === "SELF")
  return {
    name: member?.name ?? "",
    age: member?.age?.toString() ?? "",
    phone: formatPhone(member?.phone ?? self?.phone ?? ""),
  }
}

/** Only the fields that are wrong, in the order of the page. */
function getErrors(
  { name, age, phone }: Fields,
  text: PatientDetailsText
): Partial<Fields> {
  const errors: Partial<Fields> = {}
  if (!name.trim()) errors.name = text.nameError
  if (!/^\d{1,3}$/.test(age.trim()) || Number(age) > MAX_AGE) {
    errors.age = text.ageError
  }
  if (!isMobileNumber(toPhoneDigits(phone))) errors.phone = text.phoneError
  return errors
}
