import type { ComponentProps } from "react"
import { Autocomplete } from "@base-ui/react/autocomplete"
import { cn } from "cn"
import type { LucideIcon } from "lucide-react"

import { AppInput } from "@/components/app/AppInput"
import {
  ComboboxContent,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"

export type Suggestion = {
  /** Goes into the box when picked. Typing is matched against it too. */
  value: string
  label: string
  /** Smaller text under the label. */
  detail?: string
}

type AppAutocompleteProps = Omit<
  ComponentProps<typeof AppInput>,
  "value" | "defaultValue" | "onChange" | "list"
> & {
  suggestions: Suggestion[]
  value: string
  /** Runs when the user types or picks a suggestion. */
  onValueChange: (value: string) => void
  icon: LucideIcon
}

/**
 * A text box with a list of suggestions. Any text is allowed, not only the suggestions.
 * shadcn's Combobox accepts only values from its list, so this uses its popup
 * with Base UI's Autocomplete, which is built from the same parts.
 */
export function AppAutocomplete({
  suggestions,
  value,
  onValueChange,
  icon: Icon,
  className,
  ...inputProps
}: AppAutocompleteProps) {
  return (
    <Autocomplete.Root
      items={suggestions}
      itemToStringValue={(suggestion) => suggestion.value}
      value={value}
      onValueChange={(newValue) => onValueChange(newValue)}
      openOnInputClick
    >
      <div className="relative">
        <Icon
          className="pointer-events-none absolute top-3.5 left-3.5 size-5 text-primary"
          aria-hidden
        />
        <Autocomplete.Input
          {...inputProps}
          render={<AppInput className={cn("pl-11", className)} />}
        />
      </div>

      {/* Hidden when nothing matches, so there is never an empty box. */}
      <ComboboxContent
        sideOffset={8}
        className="min-w-(--anchor-width) rounded-lg border bg-popover shadow-(--shadow-float) ring-0 data-empty:hidden"
      >
        <ComboboxList>
          {(suggestion: Suggestion) => (
            <ComboboxItem
              key={suggestion.value}
              value={suggestion}
              className="min-h-(--control) cursor-pointer gap-3 rounded-md px-2.5"
            >
              <Icon className="size-5 text-primary" aria-hidden />
              <span className="min-w-0 wrap-anywhere">
                <span className="block type-label">{suggestion.label}</span>
                {suggestion.detail && (
                  <span className="block type-caption text-muted-foreground">
                    {suggestion.detail}
                  </span>
                )}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Autocomplete.Root>
  )
}
