import { useEffect, useState } from 'react'
import { ClockDial } from '../world-clock/ClockDial.tsx'
import {
  CHIP_TIMES,
  ZONES,
  buildTimeline,
  chipLabel,
  clockFaceText,
  convertClock,
  countdownText,
  dateInputValue,
  diffPill,
  formatDate,
  hourFace,
  leadText,
  nzVersusPhHours,
  otherZone,
  parts,
  periodOf,
  readDateTime,
  utcLabel,
  zoneColor,
  type TimelineHour,
  type ZoneKey,
} from '../world-clock/time.ts'

function LiveClock({ zone, now }: { zone: ZoneKey; now: Date }) {
  const place = ZONES[zone]
  const wall = parts(place.tz, now)
  const face = clockFaceText(place.tz, now)
  const period = periodOf(wall.h)

  return (
    <div className={`clock-card ${place.tone}`}>
      <ClockDial color={zoneColor(zone)} parts={wall} />
      <div>
        <div className="zone-name">
          {place.flag} {place.name} <span className="tag">{utcLabel(place.tz, now)}</span>
        </div>
        <div className="big-time">{face.time}<small>{face.meridiem}</small></div>
        <div className="date-line">{formatDate(place.tz, now)}</div>
        <span className="period" style={{ background: period.background, color: period.color }}>
          {period.label}
        </span>
      </div>
    </div>
  )
}

function HourBits({ hour, dayTag }: { hour: number; dayTag?: string }) {
  const face = hourFace(hour)
  return (
    <>
      {face.numeral}
      <small>{face.meridiem}</small>
      {dayTag ? <small>{dayTag}d</small> : null}
    </>
  )
}

function TimelineCell({
  hour,
  period,
  dayTag,
  selected,
  current,
  title,
  onSelect,
}: {
  hour: number
  period: TimelineHour['sourcePeriod']
  dayTag?: string
  selected: boolean
  current: boolean
  title: string
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      className={`tl-cell ${period}${selected ? ' sel' : ''}${current ? ' now' : ''}`}
      data-selected={selected ? 'true' : undefined}
      data-current={current ? 'true' : undefined}
      aria-label={title}
      aria-pressed={selected}
      onClick={onSelect}
    >
      <HourBits hour={hour} dayTag={dayTag} />
    </button>
  )
}

export function WorldClockPage({ now }: { now?: Date }) {
  const [clock, setClock] = useState(() => now ?? new Date())
  const [source, setSource] = useState<ZoneKey>('NZ')
  const [dateValue, setDateValue] = useState(() => dateInputValue(parts(ZONES.NZ.tz, now ?? new Date())))
  const [timeValue, setTimeValue] = useState('11:00')
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (now) return
    const id = window.setInterval(() => setClock(new Date()), 1000)
    return () => window.clearInterval(id)
  }, [now])

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1500)
    return () => window.clearTimeout(id)
  }, [copied])

  const lead = nzVersusPhHours(clock)
  const fields = readDateTime(dateValue, timeValue)
  const conversion = fields ? convertClock(source, fields.y, fields.m, fields.d, fields.h, fields.mi) : null
  const hours = fields ? buildTimeline(source, fields.y, fields.m, fields.d, fields.h, clock) : []
  const from = ZONES[source]
  const to = ZONES[otherZone(source)]

  function useCurrentTime() {
    const wall = parts(ZONES[source].tz, now ?? new Date())
    setDateValue(dateInputValue(wall))
    setTimeValue(`${String(wall.h).padStart(2, '0')}:${String(wall.mi).padStart(2, '0')}`)
  }

  async function copySummary() {
    if (!conversion) return
    try {
      await navigator.clipboard.writeText(conversion.summary)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="world-clock">
      <header>
        <div>
          <h2>🌏 World Clock · New Zealand ⇄ Philippines</h2>
          <p>See the live time in both places, and convert any meeting time in one glance.</p>
        </div>
        <div className="diff-pill">{diffPill(lead)}</div>
      </header>

      <h3 className="section-title">① Current time</h3>
      <div className="now-grid">
        <LiveClock zone="PH" now={clock} />
        <div className="arrow-mid">
          <div>NZ is</div>
          <div className="hrs">{Math.abs(lead)} hrs</div>
          <div>{leadText(lead)}</div>
        </div>
        <LiveClock zone="NZ" now={clock} />
      </div>

      <h3 className="section-title">② Given time → equivalent time</h3>
      <div className="converter">
        <div className="controls">
          <div className="field">
            <span className="field-label">The time given is in</span>
            <div className="dir-toggle" role="group" aria-label="The time given is in">
              <button type="button" className={source === 'NZ' ? 'active' : undefined} aria-pressed={source === 'NZ'} onClick={() => setSource('NZ')}>🇳🇿 NZ time</button>
              <button type="button" className={source === 'PH' ? 'active' : undefined} aria-pressed={source === 'PH'} onClick={() => setSource('PH')}>🇵🇭 PH time</button>
            </div>
          </div>
          <div className="field">
            <label htmlFor="world-clock-date">Date</label>
            <input id="world-clock-date" type="date" value={dateValue} onChange={(event) => setDateValue(event.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="world-clock-time">Time</label>
            <input id="world-clock-time" type="time" value={timeValue} onChange={(event) => setTimeValue(event.target.value)} />
          </div>
          <button type="button" className="btn-now" onClick={useCurrentTime}>
            Use current time
          </button>
        </div>

        <div className="chips">
          {CHIP_TIMES.map((time) => (
            <button
              key={time}
              type="button"
              className={time === timeValue ? 'chip active' : 'chip'}
              aria-pressed={time === timeValue}
              onClick={() => setTimeValue(time)}
            >{chipLabel(time)}</button>
          ))}
        </div>

        <div className="result">
          <div className={`res-box ${from.tone}`}>
            <div className="lbl">
              {from.flag} {from.name} (given)
            </div>
            <div className="t">{conversion ? conversion.sourceTime : '--'}</div>
            <div className="d">{conversion ? conversion.sourceDateLine : '—'}</div>
            <span className="badge">{conversion?.sourcePeriod.label ?? ''}</span>
          </div>
          <div className="equals">=</div>
          <div className={`res-box ${to.tone}`}>
            <div className="lbl">
              {to.flag} {to.name} (equivalent)
            </div>
            <div className="t">{conversion ? conversion.destTime : '--'}</div>
            <div className="d">{conversion ? conversion.destDateLine : '—'}</div>
            <span className="badge">
              {conversion ? `${conversion.destPeriod.label} · ${conversion.relation}` : ''}
            </span>
          </div>
        </div>
        <div className="countdown">{conversion ? countdownText(conversion.instant, clock) : ''}</div>

        <div className="summary">
          <div>
            {conversion ? (
              <>
                <b>{conversion.sourceTime} {from.short}</b> ({conversion.sourceDate}) = <b>{conversion.destTime} {to.short}</b> ({conversion.destDate})
              </>
            ) : (
              '—'
            )}
          </div>
          <button type="button" className="copy" onClick={() => void copySummary()}>
            {copied ? '✅ Copied' : '📋 Copy'}
          </button>
        </div>
      </div>

      <h3 className="section-title">③ 24-hour side-by-side view</h3>
      <div className="timeline">
        <p className="hint">Each column is the same moment. Click any hour to set it as the given time.</p>
        <div className="tl-row" aria-label={`${from.short} hours`}>
          <div className="tl-label">
            {from.flag} {from.short} <small className="given">(given)</small>
          </div>
          {hours.map((hour) => (
            <TimelineCell
              key={`from-${hour.timeValue}`}
              hour={hour.sourceHour}
              period={hour.sourcePeriod}
              selected={hour.selected}
              current={hour.current}
              title={hour.title}
              onSelect={() => setTimeValue(hour.timeValue)}
            />
          ))}
        </div>
        <div className="tl-row" aria-label={`${to.short} hours`}>
          <div className="tl-label">
            {to.flag} {to.short}
          </div>
          {hours.map((hour) => (
            <TimelineCell
              key={`to-${hour.timeValue}`}
              hour={hour.destHour}
              period={hour.destPeriod}
              dayTag={hour.dayTag}
              selected={hour.selected}
              current={hour.current}
              title={hour.title}
              onSelect={() => setTimeValue(hour.timeValue)}
            />
          ))}
        </div>
        <div className="legend">
          <span>
            <i className="w" />
            Work hours (8 AM – 5 PM)
          </span>
          <span>
            <i className="e" />
            Morning / evening (6–8 AM, 5–10 PM)
          </span>
          <span>
            <i className="n" />
            Night (10 PM – 6 AM)
          </span>
          <span>
            <i className="sel-key" />
            Given time
          </span>
        </div>
      </div>
    </div>
  )
}
