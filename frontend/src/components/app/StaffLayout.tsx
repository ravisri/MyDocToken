import type { ReactNode } from "react"
import { cn } from "cn"
import { ArrowLeft } from "lucide-react"
import { Link } from "react-router-dom"

import { useCurrentUser } from "@/api/auth"
import { getStaffNav, type StaffPage } from "@/components/app/doctor-nav"
import { staffNavText } from "@/components/app/staff-nav-text"
import {
  StaffAccount,
  StaffAccountMenu,
} from "@/components/app/StaffAccountMenu"
import { StaffBottomNav } from "@/components/app/StaffBottomNav"
import { isDoctorAt, isReceptionAt, type StaffClinic } from "@/lib/staff-clinic"
import { useLanguageStore } from "@/stores/language-store"

type StaffLayoutProps = {
  /** Left out on the pages of our super admin, who works at no clinic. */
  clinic?: StaffClinic
  /** The menu item to highlight. */
  page: StaffPage
  /** Things to do on a page, shown in the side menu. 0 shows nothing. */
  counts?: Partial<Record<StaffPage, number>>
  /**
   * Phones and tablets: a round link before the clinic name. Desktop: only with desktopLabel,
   * as a link above the title.
   */
  back?: { to: string; label: string; desktopLabel?: string }
  /** Phones and tablets: above the title, in place of the clinic name. */
  heading?: string
  title: string
  /** Where the thing on this page stands. Beside the title, or the subtitle on phones. */
  status?: ReactNode
  subtitle?: ReactNode
  /** Main button of the page, beside the title. Desktop only: phones have actionBar. */
  titleAction?: ReactNode
  /** Main buttons of the page. On phones and tablets they stay above the bottom menu. */
  actionBar?: ReactNode
  children: ReactNode
}

/** Our buttons are made for light cards. These classes fit the dark menu. */
const darkButtonClass =
  "border-transparent bg-transparent text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:outline-sidebar-ring dark:bg-transparent dark:hover:bg-sidebar-accent"

/**
 * Around every staff page. Desktop: dark menu on the left. Phone and tablet: dark top area and
 * a bottom menu.
 */
export function StaffLayout({
  clinic,
  page,
  counts,
  back,
  heading,
  title,
  status,
  subtitle,
  titleAction,
  actionBar,
  children,
}: StaffLayoutProps) {
  const text = staffNavText[useLanguageStore((state) => state.language)]
  const { data: user } = useCurrentUser()
  const isAdmin = clinic === undefined
  // In the design of D1, the coloured area on phones is 4px taller than on R1.
  const isDoctorQueue = page === "doctorQueue"
  // D2's title has other distances than R4's.
  const isVisit = isDoctorQueue && back !== undefined

  return (
    <div className="lg:grid lg:grid-cols-[16rem_minmax(0,1fr)]">
      <SideMenu clinic={clinic} page={page} counts={counts} />
      <div className="flex min-h-svh min-w-0 flex-col">
        <header
          className={cn(
            "rounded-b-xl bg-sidebar px-4 pt-3 text-sidebar-accent-foreground lg:rounded-none lg:bg-transparent lg:px-8 lg:pt-6 lg:pb-0 lg:text-foreground",
            isDoctorQueue ? "pb-19" : isAdmin ? "pb-12" : "pb-18"
          )}
        >
          <div
            className={cn(
              "mx-auto max-w-xl lg:mx-0 lg:flex lg:max-w-none lg:justify-between lg:gap-4",
              isAdmin ? "lg:items-end" : "lg:items-center"
            )}
          >
            <div className="flex items-center gap-3 lg:hidden">
              {back && (
                <Link
                  to={back.to}
                  aria-label={back.label}
                  className="flex size-(--control) shrink-0 items-center justify-center rounded-full bg-card text-card-foreground hover:bg-accent focus-visible:outline-sidebar-ring"
                >
                  <ArrowLeft className="size-5" aria-hidden />
                </Link>
              )}
              <p className="min-w-0 grow type-caption wrap-break-word">
                {heading ?? clinic?.name ?? `MyDocToken, ${text.roles.ADMIN}`}
              </p>
              {user && (
                <StaffAccountMenu
                  user={user}
                  role={clinic?.role ?? "ADMIN"}
                  otherPage={getOtherPage(clinic, page)}
                />
              )}
            </div>
            <div className="min-w-0">
              {back?.desktopLabel && (
                <Link
                  to={back.to}
                  className="-mt-3 hidden min-h-(--control) w-fit items-center gap-1 type-label text-primary hover:text-foreground lg:flex"
                >
                  <ArrowLeft className="size-5 shrink-0" aria-hidden />
                  {back.desktopLabel}
                </Link>
              )}
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                <h1
                  className={cn(
                    "min-w-0 type-title wrap-anywhere",
                    (isVisit || heading) && "mt-1 lg:mt-0"
                  )}
                >
                  {title}
                </h1>
                {status && <div className="hidden lg:flex">{status}</div>}
              </div>
              {subtitle !== undefined && (
                <div
                  className={cn(
                    status &&
                      "mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 lg:mt-0"
                  )}
                >
                  {status && <div className="flex lg:hidden">{status}</div>}
                  <p
                    className={cn(
                      "lg:text-muted-foreground",
                      status ? "type-caption lg:type-body" : "type-body"
                    )}
                  >
                    {subtitle}
                  </p>
                </div>
              )}
            </div>
            {titleAction && (
              <div className="hidden shrink-0 lg:block">{titleAction}</div>
            )}
          </div>
        </header>
        {/* Below desktop: moves up, so the first card covers the lower part of the colour. */}
        <div
          className={cn(
            "relative mx-auto w-full max-w-xl grow px-4 pb-6 lg:static lg:mx-0 lg:mt-0 lg:max-w-none lg:px-8 lg:pt-6",
            isDoctorQueue ? "-mt-15" : isAdmin ? "-mt-6" : "-mt-14",
            (isVisit || isAdmin) && "lg:pt-5"
          )}
        >
          {children}
        </div>
        {/* index.css looks for data-bottom-bars, to keep focused fields above this block. */}
        <div
          data-bottom-bars
          className="sticky bottom-0 z-10 bg-card text-card-foreground shadow-float lg:hidden"
        >
          {actionBar && (
            <div className="mx-auto max-w-xl px-4 py-3">{actionBar}</div>
          )}
          <StaffBottomNav page={page} />
        </div>
      </div>
    </div>
  )
}

/** For an owner who is the doctor: from the reception pages to the doctor's, and back. */
function getOtherPage(clinic: StaffClinic | undefined, page: StaffPage) {
  if (!clinic || !isReceptionAt(clinic) || !isDoctorAt(clinic)) return undefined
  return getStaffNav(page).label === "doctorMenu" ? "queue" : "doctorQueue"
}

type SideMenuProps = Pick<StaffLayoutProps, "clinic" | "page" | "counts">

/** Desktop only. */
function SideMenu({ clinic, page, counts }: SideMenuProps) {
  const text = staffNavText[useLanguageStore((state) => state.language)]
  const { data: user } = useCurrentUser()
  const nav = getStaffNav(page)

  return (
    <aside className="sticky top-0 hidden h-svh flex-col gap-6 overflow-y-auto bg-sidebar px-4 py-6 text-sidebar-foreground lg:flex">
      <div className="px-3">
        <p className="type-heading text-sidebar-accent-foreground">
          MyDocToken
        </p>
        <p className="type-caption wrap-break-word">
          {clinic?.name ?? text.roles.ADMIN}
        </p>
      </div>
      <nav aria-label={text[nav.label]} className="flex grow flex-col gap-1">
        {nav.side.map(({ page: itemPage, to, icon: Icon }) => {
          const isCurrent = itemPage === page
          const count = counts?.[itemPage] ?? 0
          return (
            <Link
              key={itemPage}
              to={to}
              aria-current={isCurrent ? "page" : undefined}
              className={cn(
                "flex min-h-(--control) items-center gap-3 rounded-lg px-3 type-label focus-visible:outline-sidebar-ring",
                isCurrent
                  ? "bg-sidebar-primary text-sidebar-primary-foreground"
                  : "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              )}
            >
              <Icon className="size-5 shrink-0" aria-hidden />
              <span className="min-w-0 grow">{text.pages[itemPage]}</span>
              {count > 0 && (
                <span
                  className={cn(
                    "flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-[7px] type-caption font-semibold text-primary-foreground tabular-nums",
                    // In dark mode the chosen item has the primary colour itself.
                    isCurrent &&
                      "dark:bg-sidebar-primary-foreground dark:text-sidebar-primary"
                  )}
                >
                  <span className="sr-only">{text.waiting} </span>
                  {count}
                </span>
              )}
            </Link>
          )
        })}
      </nav>
      {user && (
        <div className="border-t border-sidebar-border pt-3">
          <StaffAccount
            user={user}
            role={clinic?.role ?? "ADMIN"}
            otherPage={getOtherPage(clinic, page)}
            buttonClass={darkButtonClass}
            nameClass="text-sidebar-accent-foreground"
          />
        </div>
      )}
    </aside>
  )
}
