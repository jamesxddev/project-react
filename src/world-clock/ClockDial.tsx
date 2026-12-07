import type { ZonedParts } from './time.ts'

function hand(degrees: number, length: number, width: number, color: string) {
  const radians = (degrees * Math.PI) / 180
  return (
    <line
      x1="50"
      y1="50"
      x2={50 + length * Math.sin(radians)}
      y2={50 - length * Math.cos(radians)}
      stroke={color}
      strokeWidth={width}
      strokeLinecap="round"
    />
  )
}

export function ClockDial({ parts }: { parts: ZonedParts }) {
  const night = parts.h < 6 || parts.h >= 18
  const face = night ? 'var(--wc-dial-night)' : 'var(--wc-dial-day)'
  const handColor = night ? '#fff' : 'var(--text)'
  const hourAngle = ((parts.h % 12) + parts.mi / 60) * 30
  const minuteAngle = (parts.mi + parts.s / 60) * 6
  const secondAngle = parts.s * 6

  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="48" fill={face} stroke="var(--c)" strokeWidth="3" />
      {Array.from({ length: 12 }, (_, index) => {
        const angle = (index * 30 * Math.PI) / 180
        const inner = index % 3 === 0 ? 38 : 41
        return (
          <line
            key={index}
            x1={50 + inner * Math.sin(angle)}
            y1={50 - inner * Math.cos(angle)}
            x2={50 + 45 * Math.sin(angle)}
            y2={50 - 45 * Math.cos(angle)}
            stroke="#9aa6b5"
            strokeWidth={index % 3 === 0 ? 2.2 : 1.2}
            strokeLinecap="round"
          />
        )
      })}
      {hand(hourAngle, 24, 4.5, handColor)}
      {hand(minuteAngle, 35, 3, handColor)}
      {hand(secondAngle, 38, 1.2, 'var(--c)')}
      <circle cx="50" cy="50" r="3" fill="var(--c)" />
    </svg>
  )
}
