import { describe, expect, it } from 'vitest'
import { fetchInfo, infoUrl } from './info.ts'

const payload = {
  status: 'ok',
  data: {
    name: 'Xplore API',
    environment: 'Development',
    version: '20261215.3',
  },
}

describe('API info request', () => {
  it('reads a successful GET response', async () => {
    const result = await fetchInfo(async (input, init) => {
      expect(String(input)).toBe(infoUrl)
      expect(init?.method).toBe('GET')
      return new Response(JSON.stringify(payload), { status: 200 })
    })

    expect(result).toEqual({
      ok: true,
      status: 'ok',
      name: 'Xplore API',
      environment: 'Development',
      version: '20261215.3',
    })
  })

  it('reports a failed response and a network error', async () => {
    await expect(fetchInfo(async () => new Response('', { status: 503 }))).resolves.toEqual({
      ok: false,
      error: 'The API returned 503.',
    })
    await expect(
      fetchInfo(async () => {
        throw new Error('blocked')
      }),
    ).resolves.toEqual({ ok: false, error: 'The API could not be reached.' })
  })
})
