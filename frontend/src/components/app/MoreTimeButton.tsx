import { AppButton } from "@/components/app/AppButton"
import { holdText } from "@/components/app/hold-text"
import type { Hold } from "@/lib/use-hold"
import { useLanguageStore } from "@/stores/language-store"

type MoreTimeButtonProps = { hold: Hold; onClick?: () => void }

/** Shown in the last 2 minutes, and only once per hold. */
export function MoreTimeButton({
  hold,
  onClick = hold.extend,
}: MoreTimeButtonProps) {
  const text = holdText[useLanguageStore((state) => state.language)]
  if (!hold.canAskMoreTime) return null

  return (
    <AppButton
      variant="ghost"
      // Not "disabled" while waiting: that would take the keyboard focus away.
      aria-disabled={hold.isExtending}
      onClick={onClick}
      className="-mx-2 px-2 text-primary"
    >
      {hold.isExtending ? text.addingTime : text.moreTime}
    </AppButton>
  )
}
