import { useId } from "react"
import { Check, type LucideIcon } from "lucide-react"

import { FieldErrorText } from "@/components/app/FieldErrorText"

type FileBoxProps = {
  name: string
  /** Types the phone should offer. */
  accept: readonly string[]
  /** For screen readers. */
  label: string
  /** Of the chosen file. */
  fileName: string | null
  /** Shown until a file is chosen. */
  icon: LucideIcon
  emptyTitle: string
  emptyDetail: string
  /** Below the name of the chosen file. */
  chosenDetail: string
  /** What is wrong with the file, or that it is missing. */
  error?: string
  onFileChoose: (file: File) => void
}

/** A large box that opens the phone's files. Shows the name of the chosen one. */
export function FileBox({
  name,
  accept,
  label,
  fileName,
  icon: EmptyIcon,
  emptyTitle,
  emptyDetail,
  chosenDetail,
  error,
  onFileChoose,
}: FileBoxProps) {
  const id = useId()
  const hasFile = fileName !== null
  const Icon = hasFile ? Check : EmptyIcon

  return (
    <div>
      <label className="relative flex min-h-20 cursor-pointer items-center gap-3 rounded-lg border-2 border-dashed border-input px-4 py-3 hover:bg-accent has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring has-focus-visible:outline-solid">
        {/* Covers the box, so that a file can also be dropped on it. */}
        <input
          type="file"
          name={name}
          accept={accept.join(",")}
          aria-label={label}
          aria-invalid={error !== undefined}
          aria-describedby={`${id}-file ${id}-error`}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
          onChange={({ target }) => {
            // Empty when someone closes the files without choosing: keep the old one.
            const file = target.files?.[0]
            if (file) onFileChoose(file)
            // Choosing the same file again, after a problem, then counts as a change too.
            target.value = ""
          }}
        />
        <span
          className={
            hasFile
              ? "flex size-12 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-soft-foreground"
              : "flex size-12 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground"
          }
        >
          <Icon className="size-5" aria-hidden />
        </span>
        <span id={`${id}-file`} className="min-w-0">
          <span className="block type-label wrap-anywhere">
            {fileName ?? emptyTitle}
          </span>
          <span className="block type-caption text-muted-foreground">
            {hasFile ? chosenDetail : emptyDetail}
          </span>
        </span>
      </label>
      {/* Always on the page, so that screen readers announce a new message. */}
      <p id={`${id}-error`} role="alert">
        {error && <FieldErrorText>{error}</FieldErrorText>}
      </p>
    </div>
  )
}
