import { useId } from "react"
import type { CurrentUser } from "@shared/auth"
import { cn } from "cn"
import { House, ListOrdered } from "lucide-react"
import { Link } from "react-router-dom"

import { appButtonSizes } from "@/components/app/AppButton"
import { LanguageButton } from "@/components/app/LanguageButton"
import { LogoutButton } from "@/components/app/LogoutButton"
import { staffNavText, type StaffRole } from "@/components/app/staff-nav-text"
import { ThemeButton } from "@/components/app/ThemeButton"
import { getInitial } from "@/lib/get-initial"
import { DOCTOR_QUEUE_PATH, RECEPTION_PATH } from "@/lib/staff-clinic"
import { useLanguageStore } from "@/stores/language-store"

type StaffAccountProps = {
  user: CurrentUser
  role: StaffRole
  /** The other queue, for an owner who is also the doctor. */
  otherPage?: "queue" | "doctorQueue"
}

/** Phones and tablets: the person's initial, which opens their name and the buttons. */
export function StaffAccountMenu({ user, role, otherPage }: StaffAccountProps) {
  const text = staffNavText[useLanguageStore((state) => state.language)]
  const menuId = useId()

  return (
    <>
      <button
        type="button"
        // The browser opens it, and closes it with Escape or a tap outside.
        popoverTarget={menuId}
        aria-label={`${text.account}: ${user.name}, ${text.roles[role]}`}
        className="-mr-1 flex size-(--control) shrink-0 items-center justify-center rounded-full focus-visible:outline-sidebar-ring"
      >
        <Initial name={user.name} />
      </button>
      <div
        id={menuId}
        popover="auto"
        // The right edge follows the centred column of StaffLayout (max-w-xl is 36rem).
        className="fixed inset-auto top-16 right-[max(1rem,calc(50%-18rem))] m-0 w-64 rounded-xl border bg-card p-3 text-card-foreground shadow-float"
      >
        <StaffAccount user={user} role={role} otherPage={otherPage} />
      </div>
    </>
  )
}

type StaffAccountPanelProps = StaffAccountProps & {
  /** For the dark side menu. */
  buttonClass?: string
  nameClass?: string
}

/** Who is signed in, the way to the patient pages, and the settings of the app. */
export function StaffAccount({
  user,
  role,
  otherPage,
  buttonClass = "border-transparent",
  nameClass,
}: StaffAccountPanelProps) {
  const text = staffNavText[useLanguageStore((state) => state.language)]

  return (
    <div className="flex flex-col gap-1">
      <div className="mb-1 flex items-center gap-3 px-3">
        <Initial name={user.name} />
        <div className="min-w-0">
          <p className={cn("type-label wrap-break-word", nameClass)}>
            {user.name}
          </p>
          <p className="type-caption">{text.roles[role]}</p>
        </div>
      </div>
      {otherPage && (
        <Link
          to={otherPage === "queue" ? RECEPTION_PATH : DOCTOR_QUEUE_PATH}
          className={cn(
            appButtonSizes.default,
            "flex items-center border px-3 hover:bg-accent",
            buttonClass
          )}
        >
          <ListOrdered className="size-5 shrink-0" aria-hidden />
          {otherPage === "queue" ? text.pages.queue : text.myQueue}
        </Link>
      )}
      <Link
        to="/"
        className={cn(
          appButtonSizes.default,
          "flex items-center border px-3 hover:bg-accent",
          buttonClass
        )}
      >
        <House className="size-5 shrink-0" aria-hidden />
        {text.patientPages}
      </Link>
      <LogoutButton
        hasLabel
        className={cn("w-full justify-start px-3 lg:px-3", buttonClass)}
      />
      <div className="flex items-center justify-between">
        <LanguageButton className={cn("px-3", buttonClass)} />
        <ThemeButton className={buttonClass} />
      </div>
    </div>
  )
}

function Initial({ name }: { name: string }) {
  return (
    <span
      aria-hidden
      className="flex size-10 shrink-0 items-center justify-center rounded-full bg-dusk type-label text-dusk-foreground"
    >
      {getInitial(name)}
    </span>
  )
}
