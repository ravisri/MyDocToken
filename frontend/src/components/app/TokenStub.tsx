type TokenStubProps = {
  /** "Anitha’s token" */
  label: string
  token: number
}

/**
 * The yellow part of the ticket on P9 and P10. The tear line is under the number on phones, beside
 * it on desktop. Its two notches are circles in the colour of the page behind the ticket.
 */
export function TokenStub({ label, token }: TokenStubProps) {
  return (
    <div className="relative flex min-w-0 flex-col justify-center border-b-2 border-dashed border-turn-foreground bg-turn px-4 pt-4 pb-5 text-center text-turn-foreground md:flex-[1_1_20.625rem] md:border-r-2 md:border-b-0 md:px-6 md:py-8">
      <p className="type-label wrap-break-word">{label}</p>
      <p className="type-token tabular-nums">{token}</p>
      <span
        aria-hidden
        className="absolute bottom-[-11px] left-[-11px] size-5 rounded-full bg-feather md:top-[-11px] md:right-[-11px] md:bottom-auto md:left-auto"
      />
      <span
        aria-hidden
        className="absolute right-[-11px] bottom-[-11px] size-5 rounded-full bg-feather md:bg-background"
      />
    </div>
  )
}
