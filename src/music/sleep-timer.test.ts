import { describe, expect, it } from 'vitest'
import { sleepChoices, sleepDeadline, sleepDue } from './sleep-timer.ts'

describe('sleep timer', () => {
  it('offers 10, 20, 30, and 60 minutes', () => {
    expect(sleepChoices).toEqual([10, 20, 30, 60])
  })

  it('stops only after the selected duration has elapsed', () => {
    const now = 1_000_000
    const deadline = sleepDeadline(10, now)

    expect(deadline - now).toBe(10 * 60 * 1000)
    expect(sleepDue(deadline, now + 10 * 60 * 1000 - 1)).toBe(false)
    expect(sleepDue(deadline, deadline)).toBe(true)
    expect(sleepDue(null, deadline)).toBe(false)
  })
})