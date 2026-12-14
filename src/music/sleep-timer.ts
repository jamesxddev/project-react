export const sleepChoices = [10, 20, 30, 60] as const

export type SleepMinutes = (typeof sleepChoices)[number]

export function sleepDeadline(minutes: SleepMinutes, now: number) {
  return now + minutes * 60 * 1000
}

export function sleepDue(deadline: number | null, now: number) {
  return deadline != null && now >= deadline
}
