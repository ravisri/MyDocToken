import { cn } from "cn"
import { Check, Plus } from "lucide-react"

import { AppButton } from "@/components/app/AppButton"
import { hasQuickNote, toggleQuickNote } from "@/lib/quick-notes"
import type { VisitRecordText } from "@/pages/visit-record-text"

type QuickNotesProps = {
  notes: string
  isLocked: boolean
  text: VisitRecordText
  onNotesChange: (notes: string) => void
}

/** Common words for the notes. Pressing one again takes it out. */
export function QuickNotes({
  notes,
  isLocked,
  text,
  onNotesChange,
}: QuickNotesProps) {
  return (
    <div>
      <p className="mb-2 type-caption text-muted-foreground">{text.tapToAdd}</p>
      <div
        role="group"
        aria-label={text.quickNotesLabel}
        className="flex flex-wrap gap-2"
      >
        {text.quickNotes.map((phrase) => {
          const isOn = hasQuickNote(notes, phrase)
          const Icon = isOn ? Check : Plus
          return (
            <AppButton
              key={phrase}
              variant="outline"
              aria-pressed={isOn}
              disabled={isLocked}
              onClick={() => onNotesChange(toggleQuickNote(notes, phrase))}
              className={cn(
                "h-auto min-h-(--control) gap-1.5 rounded-full px-4 py-1 whitespace-normal",
                isOn
                  ? "border-primary bg-secondary text-secondary-foreground inset-ring inset-ring-primary hover:bg-secondary hover:text-secondary-foreground dark:border-primary dark:bg-secondary dark:hover:bg-secondary"
                  : "border-input bg-card hover:bg-accent dark:bg-card dark:hover:bg-accent"
              )}
            >
              <Icon className="size-[18px]" aria-hidden />
              {phrase}
            </AppButton>
          )
        })}
      </div>
    </div>
  )
}
