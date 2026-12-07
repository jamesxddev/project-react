import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { WorldClockPage } from './WorldClockPage.tsx'

const now = new Date('2026-12-04T03:00:00.000Z')

describe('WorldClockPage', () => {
  it('shows both live clocks, the five-hour gap, and the 11:00 NZ conversion', () => {
    const html = renderToStaticMarkup(<WorldClockPage now={now} />)
    const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8')
    const philippines = html.indexOf('clock-card ph')
    const zealand = html.indexOf('clock-card nz')

    expect(philippines).toBeGreaterThan(-1)
    expect(philippines).toBeLessThan(zealand)
    expect(html).toContain('11:00:00<small>AM</small>')
    expect(html).toContain('4:00:00<small>PM</small>')
    expect(html).toContain('UTC+8')
    expect(html).toContain('UTC+13')
    expect(html).toContain('NZ +5h vs PH')
    expect(html).toContain('5 hrs')
    expect(html).toContain('ahead of PH')
    expect(html).toContain('Fri, Dec 4, 2026')
    expect(html).toContain('value="2026-12-04"')
    expect(html).toContain('value="11:00"')
    expect(html).toContain('aria-pressed="true">🇳🇿 NZ time')
    expect(html).toContain('>11:00 AM<')
    expect(html).toContain('>6:00 AM<')
    expect(html).toContain('Same day')
    expect(html).toContain('This time was 5h 0m ago')
    expect(html).toContain('>11:00 AM NZ<')
    expect(html).toContain('>6:00 AM PH<')
    expect(html).toContain('Use current time')
    expect(html).toContain('📋 Copy')
    expect(html).toContain('Each column is the same moment')
    expect(html).toContain('Work hours (8 AM – 5 PM)')
    expect(html.match(/class="tl-cell/g)).toHaveLength(48)
    expect(html.match(/data-selected="true"/g)).toHaveLength(2)
    expect(html.match(/data-current="true"/g)).toHaveLength(2)
    expect(css).toContain('.shell-body:has(.world-clock)')
    expect(css).toContain('#f2f5f9')
    expect(css).toContain('#1f6feb')
    expect(css).toContain('#16a34a')
    expect(css).toContain('max-width: 760px')
  })
})
