export const ZONES = {
  NZ: { tz: 'Pacific/Auckland', name: 'New Zealand', short: 'NZ', flag: '🇳🇿', tone: 'nz' },
  PH: { tz: 'Asia/Manila', name: 'Philippines', short: 'PH', flag: '🇵🇭', tone: 'ph' },
} as const

export type ZoneKey = keyof typeof ZONES

export type ZonedParts = { y: number; m: number; d: number; h: number; mi: number; s: number }

export type DayPeriod = {
  label: string
  background: string
  color: string
  key: 'w' | 'e' | 'n'
}

export const CHIP_TIMES = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']

const NZ_COLOR = '#1f6feb'
const PH_COLOR = '#16a34a'

export function zoneColor(key: ZoneKey): string {
  return key === 'NZ' ? NZ_COLOR : PH_COLOR
}

export function otherZone(source: ZoneKey): ZoneKey {
  return source === 'NZ' ? 'PH' : 'NZ'
}

/** Wall-clock fields in a time zone. Intl supplies the daylight-saving offset. */
export function parts(tz: string, date: Date): ZonedParts {
  const format = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  })
  const fields: Record<string, string> = {}
  for (const part of format.formatToParts(date)) fields[part.type] = part.value
  return {
    y: Number(fields.year),
    m: Number(fields.month),
    d: Number(fields.day),
    h: Number(fields.hour),
    mi: Number(fields.minute),
    s: Number(fields.second),
  }
}

export function offsetMinutes(tz: string, date: Date): number {
  const wall = parts(tz, date)
  const asUtc = Date.UTC(wall.y, wall.m - 1, wall.d, wall.h, wall.mi, wall.s)
  return Math.round((asUtc - Math.floor(date.getTime() / 1000) * 1000) / 60000)
}

/** Resolve a wall time to an instant, correcting the offset across a daylight-saving change. */
export function zonedToDate(tz: string, y: number, m: number, d: number, h: number, mi: number): Date {
  const guess = Date.UTC(y, m - 1, d, h, mi)
  const first = offsetMinutes(tz, new Date(guess))
  let time = guess - first * 60000
  const second = offsetMinutes(tz, new Date(time))
  if (second !== first) time = guess - second * 60000
  return new Date(time)
}

export function formatTime(tz: string, date: Date, seconds = false): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hour: 'numeric',
    minute: '2-digit',
    ...(seconds ? { second: '2-digit' } : {}),
    hour12: true,
  }).format(date)
}

export function formatDate(tz: string, date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function utcLabel(tz: string, date: Date): string {
  const offset = offsetMinutes(tz, date)
  const hours = Math.trunc(offset / 60)
  const minutes = Math.abs(offset % 60)
  const sign = offset >= 0 ? '+' : '−'
  return `UTC${sign}${Math.abs(hours)}${minutes ? `:${String(minutes).padStart(2, '0')}` : ''}`
}

export function dayKey(wall: ZonedParts): number {
  return wall.y * 10000 + wall.m * 100 + wall.d
}

export function dateInputValue(wall: ZonedParts): string {
  return `${wall.y}-${String(wall.m).padStart(2, '0')}-${String(wall.d).padStart(2, '0')}`
}

export function periodOf(hour: number): DayPeriod {
  if (hour >= 8 && hour < 17) {
    return { label: '🟢 Work hours', background: '#dff3e6', color: '#166534', key: 'w' }
  }
  if ((hour >= 6 && hour < 8) || (hour >= 17 && hour < 22)) {
    return {
      label: hour < 12 ? '🌅 Early morning' : '🌆 Evening',
      background: '#fff1d6',
      color: '#92400e',
      key: 'e',
    }
  }
  return { label: '🌙 Night', background: '#e4e7f2', color: '#3b4466', key: 'n' }
}

export function hourFace(hour: number): { numeral: number; meridiem: 'AM' | 'PM' } {
  return { numeral: hour % 12 === 0 ? 12 : hour % 12, meridiem: hour < 12 ? 'AM' : 'PM' }
}

export function chipLabel(time: string): string {
  const face = hourFace(Number(time.slice(0, 2)))
  return `${face.numeral}:00 ${face.meridiem}`
}

export function clockFaceText(tz: string, date: Date): { time: string; meridiem: string } {
  const [time, meridiem = ''] = formatTime(tz, date, true).split(/\s+/)
  return { time, meridiem }
}

export function nzVersusPhHours(date: Date): number {
  return (offsetMinutes(ZONES.NZ.tz, date) - offsetMinutes(ZONES.PH.tz, date)) / 60
}

export function diffPill(hours: number): string {
  const sign = hours >= 0 ? '+' : '−'
  return `NZ ${sign}${Math.abs(hours)}h vs PH`
}

export function leadText(hours: number): string {
  return hours >= 0 ? 'ahead of PH' : 'behind PH'
}

export type DayRelation = 'next' | 'previous' | 'same'

export function dayRelation(sourceDay: number, destDay: number): DayRelation {
  if (destDay > sourceDay) return 'next'
  if (destDay < sourceDay) return 'previous'
  return 'same'
}

export function relationLabel(relation: DayRelation): string {
  if (relation === 'next') return '➡️ Next day'
  if (relation === 'previous') return '⬅️ Previous day'
  return '✅ Same day'
}

export function countdownText(instant: Date, now: Date): string {
  const ms = instant.getTime() - now.getTime()
  const abs = Math.abs(ms)
  if (abs < 60000) return '⏰ Happening now'
  const hours = Math.floor(abs / 3600000)
  const minutes = Math.floor((abs % 3600000) / 60000)
  const days = Math.floor(hours / 24)
  const text = `${days ? `${days}d ` : ''}${hours % 24}h ${minutes}m`
  return ms > 0 ? `⏳ Starts in ${text}` : `This time was ${text} ago`
}

export function readDateTime(
  dateValue: string,
  timeValue: string,
): { y: number; m: number; d: number; h: number; mi: number } | null {
  const [y, m, d] = dateValue.split('-').map(Number)
  if (!y || !m || !d) return null
  const [rawHour, rawMinute] = (timeValue || '00:00').split(':').map(Number)
  return {
    y,
    m,
    d,
    h: Number.isFinite(rawHour) ? rawHour : 0,
    mi: Number.isFinite(rawMinute) ? rawMinute : 0,
  }
}

export type Conversion = {
  instant: Date
  sourceTime: string
  destTime: string
  sourceDate: string
  destDate: string
  sourceDateLine: string
  destDateLine: string
  sourcePeriod: DayPeriod
  destPeriod: DayPeriod
  relation: string
  summary: string
}

export function convertClock(source: ZoneKey, y: number, m: number, d: number, h: number, mi: number): Conversion {
  const from = ZONES[source]
  const to = ZONES[otherZone(source)]
  const instant = zonedToDate(from.tz, y, m, d, h, mi)
  const sourceWall = parts(from.tz, instant)
  const destWall = parts(to.tz, instant)
  const sourceTime = formatTime(from.tz, instant)
  const destTime = formatTime(to.tz, instant)
  const sourceDate = formatDate(from.tz, instant)
  const destDate = formatDate(to.tz, instant)
  const relation = relationLabel(dayRelation(dayKey(sourceWall), dayKey(destWall)))
  return {
    instant,
    sourceTime,
    destTime,
    sourceDate,
    destDate,
    sourceDateLine: `${sourceDate} · ${utcLabel(from.tz, instant)}`,
    destDateLine: `${destDate} · ${utcLabel(to.tz, instant)}`,
    sourcePeriod: periodOf(sourceWall.h),
    destPeriod: periodOf(destWall.h),
    relation,
    summary: `${sourceTime} ${from.short} (${sourceDate}) = ${destTime} ${to.short} (${destDate})`,
  }
}

export type TimelineHour = {
  timeValue: string
  sourceHour: number
  destHour: number
  dayTag: string
  sourcePeriod: DayPeriod['key']
  destPeriod: DayPeriod['key']
  selected: boolean
  current: boolean
  title: string
}

export function buildTimeline(
  source: ZoneKey,
  y: number,
  m: number,
  d: number,
  selectedHour: number,
  now: Date,
): TimelineHour[] {
  const from = ZONES[source]
  const to = ZONES[otherZone(source)]
  const hours: TimelineHour[] = []
  for (let hour = 0; hour < 24; hour += 1) {
    const instant = zonedToDate(from.tz, y, m, d, hour, 0)
    const sourceWall = parts(from.tz, instant)
    const destWall = parts(to.tz, instant)
    const dayTag =
      dayKey(destWall) > dayKey(sourceWall) ? ' +1' : dayKey(destWall) < dayKey(sourceWall) ? ' −1' : ''
    hours.push({
      timeValue: `${String(hour).padStart(2, '0')}:00`,
      sourceHour: sourceWall.h,
      destHour: destWall.h,
      dayTag,
      sourcePeriod: periodOf(sourceWall.h).key,
      destPeriod: periodOf(destWall.h).key,
      selected: hour === selectedHour,
      current: now >= instant && now < new Date(instant.getTime() + 3600000),
      title: `${formatTime(from.tz, instant)} ${from.short} = ${formatTime(to.tz, instant)} ${to.short}`,
    })
  }
  return hours
}
