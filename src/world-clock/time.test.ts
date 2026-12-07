import { describe, expect, it } from 'vitest'
import {
  CHIP_TIMES,
  buildTimeline,
  chipLabel,
  convertClock,
  countdownText,
  diffPill,
  nzVersusPhHours,
  offsetMinutes,
  parts,
  periodOf,
  readDateTime,
  utcLabel,
  zonedToDate,
} from './time.ts'

const summer = new Date('2026-12-04T03:00:00.000Z')
const winter = new Date('2026-07-15T04:00:00.000Z')

describe('world clock time', () => {
  it('keeps New Zealand ahead of the Philippines, including daylight saving', () => {
    expect(offsetMinutes('Asia/Manila', summer)).toBe(8 * 60)
    expect(offsetMinutes('Pacific/Auckland', summer)).toBe(13 * 60)
    expect(offsetMinutes('Pacific/Auckland', winter)).toBe(12 * 60)
    expect(nzVersusPhHours(summer)).toBe(5)
    expect(nzVersusPhHours(winter)).toBe(4)
    expect(utcLabel('Pacific/Auckland', summer)).toBe('UTC+13')
    expect(utcLabel('Asia/Manila', summer)).toBe('UTC+8')
    expect(utcLabel('Pacific/Auckland', winter)).toBe('UTC+12')
    expect(diffPill(5)).toBe('NZ +5h vs PH')
    expect(diffPill(-4)).toBe('NZ −4h vs PH')
  })

  it('converts a given wall time to the other country, including the previous day', () => {
    const sameDay = convertClock('NZ', 2026, 12, 4, 11, 0)
    expect(sameDay.sourceTime).toBe('11:00 AM')
    expect(sameDay.destTime).toBe('6:00 AM')
    expect(sameDay.relation).toContain('Same day')
    expect(sameDay.summary).toBe('11:00 AM NZ (Fri, Dec 4, 2026) = 6:00 AM PH (Fri, Dec 4, 2026)')

    const previous = convertClock('NZ', 2026, 12, 4, 3, 0)
    expect(previous.destTime).toBe('10:00 PM')
    expect(previous.destDate).toContain('Dec 3')
    expect(previous.relation).toContain('Previous day')

    const fromPh = convertClock('PH', 2026, 12, 4, 23, 0)
    expect(fromPh.destTime).toBe('4:00 AM')
    expect(fromPh.destDate).toContain('Dec 5')
    expect(fromPh.relation).toContain('Next day')

    const wall = parts('Pacific/Auckland', zonedToDate('Pacific/Auckland', 2026, 12, 4, 16, 30))
    expect(wall.h).toBe(16)
    expect(wall.mi).toBe(30)
  })

  it('labels the day period, chips, and how far the given time is from now', () => {
    expect(periodOf(8).key).toBe('w')
    expect(periodOf(16).key).toBe('w')
    expect(periodOf(7).label).toContain('Early morning')
    expect(periodOf(17).label).toContain('Evening')
    expect(periodOf(22).key).toBe('n')
    expect(periodOf(5).key).toBe('n')
    expect(chipLabel('11:00')).toBe('11:00 AM')
    expect(chipLabel('13:00')).toBe('1:00 PM')
    expect(chipLabel('00:00')).toBe('12:00 AM')
    expect(CHIP_TIMES).toHaveLength(10)
    expect(readDateTime('', '11:00')).toBeNull()
    expect(readDateTime('2026-12-04', '00:30')).toEqual({ y: 2026, m: 12, d: 4, h: 0, mi: 30 })

    const instant = zonedToDate('Pacific/Auckland', 2026, 12, 4, 11, 0)
    expect(countdownText(instant, new Date(instant.getTime() + 5 * 3600000))).toBe('This time was 5h 0m ago')
    expect(countdownText(instant, new Date(instant.getTime() - 26 * 3600000))).toBe('⏳ Starts in 1d 2h 0m')
    expect(countdownText(instant, new Date(instant.getTime() + 30000))).toBe('⏰ Happening now')
  })

  it('builds 24 paired hours and marks the given hour and the current hour', () => {
    const hours = buildTimeline('NZ', 2026, 12, 4, 11, summer)
    expect(hours).toHaveLength(24)
    expect(hours[0]).toMatchObject({ destHour: 19, dayTag: ' −1', selected: false })
    expect(hours[5]).toMatchObject({ destHour: 0, dayTag: '' })
    expect(hours[11]).toMatchObject({ sourceHour: 11, destHour: 6, selected: true, title: '11:00 AM NZ = 6:00 AM PH' })
    expect(hours.filter((hour) => hour.current).map((hour) => hour.sourceHour)).toEqual([16])

    const fromPh = buildTimeline('PH', 2026, 12, 4, 23, summer)
    expect(fromPh[23]).toMatchObject({ sourceHour: 23, destHour: 4, dayTag: ' +1', selected: true })
  })
})
