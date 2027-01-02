import { Hospital } from "lucide-react"
import { Link } from "react-router-dom"

import { patientNavText } from "@/components/app/patient-nav-text"
import { CLINIC_STATUS_PATH } from "@/lib/clinic-setup"
import { useLanguageStore } from "@/stores/language-store"

const linkClass =
  "inline-flex min-h-(--control) items-center gap-1 type-label text-primary hover:text-foreground"

/** Bottom links of the patient pages. Desktop only. */
export function PatientFooter() {
  const language = useLanguageStore((state) => state.language)
  const text = patientNavText[language]

  return (
    <footer className="hidden border-t bg-card md:block">
      <div className="mx-auto flex max-w-300 flex-wrap items-center justify-between gap-x-6 px-6 py-3">
        <Link to={CLINIC_STATUS_PATH} className={linkClass}>
          <Hospital className="size-5 shrink-0" aria-hidden />
          {text.addClinic}
        </Link>
        <div className="flex flex-wrap gap-x-6">
          <Link to="/help" className={linkClass}>
            {text.help}
          </Link>
          <Link to="/privacy" className={linkClass}>
            {text.privacy}
          </Link>
        </div>
      </div>
    </footer>
  )
}
