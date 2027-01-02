import { FilterPills } from "@/components/app/FilterPills"
import { queueFilters, type QueueFilterName } from "@/lib/queue-filter"
import type { TodayQueueText } from "@/pages/today-queue-text"

type QueueFilterProps = {
  value: QueueFilterName
  text: TodayQueueText
  onValueChange: (value: QueueFilterName) => void
}

/** R1's pills to show only some patients. */
export function QueueFilter({ value, text, onValueChange }: QueueFilterProps) {
  return (
    <FilterPills
      label={text.show}
      options={queueFilters.map((filter) => ({
        value: filter,
        name: text.filters[filter],
      }))}
      value={value}
      onValueChange={onValueChange}
    />
  )
}
