import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { infoUrl } from '../api-test/info.ts'
import { ApiTestPage } from './ApiTestPage.tsx'

describe('API Test page', () => {
  it('calls the Info endpoint with GET', () => {
    const html = renderToStaticMarkup(<ApiTestPage />)
    const source = readFileSync(new URL('../api-test/info.ts', import.meta.url), 'utf8')

    const page = readFileSync(new URL('./ApiTestPage.tsx', import.meta.url), 'utf8')

    expect(html).toContain('API Test')
    expect(html).toContain(infoUrl)
    expect(html).toContain('Call API')
    expect(html).not.toContain('Loading the API.')
    expect(html).not.toContain('api-test-details')
    expect(page).not.toContain('useEffect')
    expect(source).toContain(infoUrl)
    expect(source).toContain("method: 'GET'")
  })
})
