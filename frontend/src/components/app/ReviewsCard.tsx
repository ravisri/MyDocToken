import { useEffect, useRef, useState, type ReactNode } from "react"
import type { DoctorReview } from "@shared/doctors"
import { ChevronRight, Star } from "lucide-react"

import { useDoctorFeedback } from "@/api/doctors"
import { AppButton } from "@/components/app/AppButton"
import { CardError, ProfileCard } from "@/components/app/ProfileCard"
import { Skeleton } from "@/components/ui/skeleton"
import { getInitial } from "@/lib/get-initial"
import { isFailed } from "@/lib/is-failed"
import type { DoctorProfileText } from "@/pages/doctor-profile-text"

/** Reviews shown before "See all". */
const PREVIEW_COUNT = 2

type ReviewsCardProps = {
  doctorId: string
  doctorName: string
  text: DoctorProfileText
}

/** Two reviews at first. "See all" opens the rest here, ten at a time. */
export function ReviewsCard({ doctorId, doctorName, text }: ReviewsCardProps) {
  const query = useDoctorFeedback(doctorId)
  const [showsAll, setShowsAll] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  /** Position of the first new review, after a button asked for more. */
  const nextReviewIndex = useRef<number>(null)

  const loaded = getUniqueReviews(query.data?.pages ?? [])
  const total = query.data?.pages.at(-1)?.total ?? 0
  const reviews = showsAll ? loaded : loaded.slice(0, PREVIEW_COUNT)

  // The pressed button can disappear, so continue from the first new review.
  useEffect(() => {
    const index = nextReviewIndex.current
    if (index === null || reviews.length <= index) return
    nextReviewIndex.current = null
    const item = listRef.current?.children[index]
    if (item instanceof HTMLElement) item.focus()
  }, [reviews.length])

  function renderContent(): ReactNode {
    if (isFailed(query)) {
      return (
        <CardError
          message={text.reviewsFailed}
          retryLabel={text.tryAgain}
          onRetry={() => {
            void query.refetch()
            headingRef.current?.focus()
          }}
        />
      )
    }
    if (!query.data) {
      return (
        <>
          <p role="status" className="sr-only">
            {text.loading}
          </p>
          <Skeleton className="h-32 rounded-lg" />
        </>
      )
    }
    if (total === 0) return <p className="type-body">{text.noReviews}</p>
    return (
      <ul ref={listRef} className="flex flex-col gap-4">
        {reviews.map((review) => (
          <ReviewItem
            key={review.id}
            review={review}
            doctorName={doctorName}
            text={text}
          />
        ))}
      </ul>
    )
  }

  return (
    <ProfileCard>
      <div className="flex min-h-(--control) items-center justify-between gap-2">
        <h2 ref={headingRef} tabIndex={-1} className="type-heading">
          {text.reviews}
        </h2>
        {!showsAll && total > PREVIEW_COUNT && (
          <button
            type="button"
            onClick={() => {
              nextReviewIndex.current = PREVIEW_COUNT
              setShowsAll(true)
            }}
            className="inline-flex min-h-(--control) shrink-0 items-center gap-1 rounded-lg type-label text-primary hover:text-foreground"
          >
            {text.seeAll}
            <ChevronRight className="size-5" aria-hidden />
          </button>
        )}
      </div>
      {renderContent()}
      {showsAll && query.hasNextPage && (
        <div className="flex flex-col items-center gap-2">
          <p role="status" className="type-body empty:hidden">
            {query.isFetchNextPageError && text.moreReviewsFailed}
          </p>
          <AppButton
            variant="secondary"
            disabled={query.isFetchingNextPage}
            // Keeps the keyboard focus here while the next page loads.
            focusableWhenDisabled
            onClick={() => {
              nextReviewIndex.current = reviews.length
              void query.fetchNextPage()
            }}
            className="w-full md:w-auto md:min-w-50"
          >
            {query.isFetchingNextPage
              ? text.loading
              : query.isFetchNextPageError
                ? text.tryAgain
                : text.showMore}
          </AppButton>
        </div>
      )}
    </ProfileCard>
  )
}

type ReviewItemProps = {
  review: DoctorReview
  doctorName: string
  text: DoctorProfileText
}

function ReviewItem({ review, doctorName, text }: ReviewItemProps) {
  const { patientName, rating, comment, doctorReply } = review

  return (
    <li tabIndex={-1} className="border-t pt-4">
      <div className="flex items-center gap-3">
        <span
          aria-hidden
          className="flex size-10 shrink-0 items-center justify-center rounded-full bg-info-soft type-label text-info-soft-foreground"
        >
          {getInitial(patientName)}
        </span>
        <p className="min-w-0 grow type-label wrap-break-word">{patientName}</p>
        <p className="flex shrink-0 items-center gap-1 type-label">
          <Star className="size-4 fill-current text-primary" aria-hidden />
          {text.rating(rating)}
        </p>
      </div>
      {comment && <p className="mt-2 type-body wrap-break-word">{comment}</p>}
      {doctorReply && (
        <div className="mt-3 rounded-md bg-accent p-3 text-accent-foreground">
          <p className="type-caption font-semibold">
            {text.replied(doctorName)}
          </p>
          <p className="type-body wrap-break-word">{doctorReply}</p>
        </div>
      )}
    </li>
  )
}

/** A new review moves the others down, so one can come back on the next page. */
function getUniqueReviews(pages: { reviews: DoctorReview[] }[]) {
  const reviews = new Map<string, DoctorReview>()
  for (const page of pages) {
    for (const review of page.reviews) reviews.set(review.id, review)
  }
  return [...reviews.values()]
}
