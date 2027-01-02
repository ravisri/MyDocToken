import { useRef, useState, type ReactNode } from "react"
import { Search } from "lucide-react"
import { useLocation, useSearchParams } from "react-router-dom"

import { useAdminClinics } from "@/api/admin-clinics"
import { AdminClinicList } from "@/components/app/AdminClinicList"
import { AdminClinicTable } from "@/components/app/AdminClinicTable"
import { AppButton } from "@/components/app/AppButton"
import { AppInput } from "@/components/app/AppInput"
import { FilterPills } from "@/components/app/FilterPills"
import { MessageCard } from "@/components/app/MessageCard"
import { StaffLayout } from "@/components/app/StaffLayout"
import { Skeleton } from "@/components/ui/skeleton"
import {
  clinicFilters,
  filterClinics,
  getDaysWaiting,
  toClinicFilter,
} from "@/lib/clinic-filter"
import { isFailed } from "@/lib/is-failed"
import {
  adminClinicsText,
  type AdminClinicsText,
} from "@/pages/admin-clinics-text"
import { useLanguageStore } from "@/stores/language-store"

/** Kept with each change of the URL that this page makes itself. */
const OWN_CHANGE = "clinic-filter"

/** A2. Our super admin finds the clinics to check, and every clinic checked before. */
export function AdminClinicsPage() {
  const language = useLanguageStore((state) => state.language)
  const text = adminClinicsText[language]
  const query = useAdminClinics()
  const mainRef = useRef<HTMLElement>(null)

  // Both are in the URL, so Back from a clinic shows the same list again.
  const [searchParams, setSearchParams] = useSearchParams()
  const filter = toClinicFilter(searchParams.get("status"))
  // Also here: the router changes the URL a moment later, which would disturb the typing.
  const [search, setSearch] = useState(searchParams.get("q") ?? "")

  // The menu link opens this same page again, without a filter or search.
  const location = useLocation()
  const [lastVisit, setLastVisit] = useState(location.key)
  if (location.key !== lastVisit) {
    setLastVisit(location.key)
    if (location.state !== OWN_CHANGE) setSearch(searchParams.get("q") ?? "")
  }

  const clinics = query.data?.clinics ?? []
  const toCheck = filterClinics(clinics, "check")

  /** An empty value leaves the URL. */
  function saveInUrl(name: "status" | "q", value: string) {
    setSearchParams(
      (params) => {
        if (value) params.set(name, value)
        else params.delete(name)
        return params
      },
      { replace: true, preventScrollReset: true, state: OWN_CHANGE }
    )
  }

  function renderSubtitle() {
    // A space keeps the height of the line while loading.
    if (!query.data) return "\u00a0"
    if (query.isRefetchError || query.isPaused) return text.refreshFailed
    const oldest = toCheck[0]?.since
    return oldest
      ? text.toCheck(
          toCheck.length,
          getDaysWaiting(oldest, query.data.serverDate)
        )
      : text.nothingToCheck
  }

  function renderContent(): ReactNode {
    if (isFailed(query)) {
      return (
        <MessageCard title={text.loadFailed} detail={text.checkInternet}>
          <AppButton
            onClick={() => {
              void query.refetch()
              mainRef.current?.focus()
            }}
          >
            {text.tryAgain}
          </AppButton>
        </MessageCard>
      )
    }
    if (!query.data) {
      return (
        <>
          <p role="status" className="sr-only">
            {text.loading}
          </p>
          <Skeleton aria-hidden className="h-96 rounded-xl" />
        </>
      )
    }
    if (clinics.length === 0) {
      return (
        <MessageCard title={text.noClinics} detail={text.noClinicsDetail} />
      )
    }

    const found = filterClinics(clinics, filter, search)
    const isEverything = filter === "all" && search.trim() === ""
    const listProps = {
      clinics: found,
      serverDate: query.data.serverDate,
      text,
    }
    return (
      <>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between lg:gap-3">
          <FilterPills
            label={text.show}
            options={clinicFilters.map((name) => ({
              value: name,
              name: text.filters[name],
              count: filterClinics(clinics, name).length,
            }))}
            value={filter}
            onValueChange={(name) =>
              saveInUrl("status", name === "all" ? "" : name)
            }
          />
          <p
            role="status"
            className="shrink-0 type-caption text-muted-foreground"
          >
            {isEverything
              ? text.foundWaitingFirst(found.length)
              : text.found(found.length)}
          </p>
        </div>
        {found.length > 0 ? (
          <>
            <div className="-mt-2 lg:mt-0 xl:hidden">
              <AdminClinicList {...listProps} />
            </div>
            <div className="hidden xl:block">
              <AdminClinicTable {...listProps} />
            </div>
          </>
        ) : (
          <p className="rounded-xl border bg-card p-6 text-center type-body">
            {text.noMatch}
          </p>
        )}
      </>
    )
  }

  const searchBox = (
    <SearchBox
      value={search}
      text={text}
      onValueChange={(value) => {
        setSearch(value)
        saveInUrl("q", value.trim())
      }}
    />
  )

  return (
    <StaffLayout
      page="adminClinics"
      counts={{ adminClinics: toCheck.length }}
      title={text.title}
      subtitle={renderSubtitle()}
      titleAction={<div className="w-90">{searchBox}</div>}
    >
      <main
        ref={mainRef}
        tabIndex={-1}
        className="flex flex-col gap-4 outline-none lg:gap-5"
      >
        {/* On desktop it is beside the title. */}
        <div className="lg:hidden">{searchBox}</div>
        {renderContent()}
      </main>
    </StaffLayout>
  )
}

type SearchBoxProps = {
  value: string
  text: AdminClinicsText
  onValueChange: (value: string) => void
}

function SearchBox({ value, text, onValueChange }: SearchBoxProps) {
  return (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3.5 size-5 -translate-y-1/2 text-primary"
        aria-hidden
      />
      <AppInput
        type="search"
        autoComplete="off"
        aria-label={text.find}
        placeholder={text.findExample}
        value={value}
        onChange={(event) => onValueChange(event.target.value)}
        className="pl-11"
      />
    </div>
  )
}
