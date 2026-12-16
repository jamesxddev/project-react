import { readFileSync } from 'node:fs'
import { describe, expect, it, vi } from 'vitest'
import {
  fetchGoogleAccount,
  googleScopes,
  googleUserInfoUrl,
  startGoogleSignIn,
  type GoogleAccountLog,
  type GoogleIdentity,
} from './google.ts'

const profile = {
  sub: '1042',
  email: 'ada@example.com',
  email_verified: true,
  name: 'Ada Lovelace',
  given_name: 'Ada',
  family_name: 'Lovelace',
  picture: 'https://example.com/ada.png',
  locale: 'en',
  hd: 'example.com',
}

function googleThat(respond: (config: Parameters<GoogleIdentity['accounts']['oauth2']['initTokenClient']>[0]) => void): GoogleIdentity {
  return {
    accounts: {
      oauth2: {
        initTokenClient: (config) => ({
          requestAccessToken: () => respond(config),
        }),
      },
    },
  }
}

describe('Google sign-in', () => {
  it('logs the account fields Google returns and keeps the access token out of the log', async () => {
    const logged: unknown[] = []
    let accountEmail = ''
    const done = new Promise<void>((resolve, reject) => {
      startGoogleSignIn({
        clientId: 'test-client-id',
        google: googleThat((config) => {
          expect(config.client_id).toBe('test-client-id')
          expect(config.scope).toBe(googleScopes)
          config.callback({ access_token: 'secret-token' })
        }),
        fetchImpl: async (input, init) => {
          expect(String(input)).toBe(googleUserInfoUrl)
          expect(new Headers(init?.headers).get('Authorization')).toBe('Bearer secret-token')
          return new Response(JSON.stringify(profile), { status: 200 })
        },
        log: (label, details) => {
          logged.push(label, details)
          resolve()
        },
        onAccount: (account) => {
          accountEmail = account.email
        },
        onError: reject,
      })
    })

    await done
    expect(accountEmail).toBe('ada@example.com')
    expect(logged[0]).toBe('Google account')
    expect(logged[1]).toEqual({
      email: 'ada@example.com',
      emailVerified: true,
      firstName: 'Ada',
      lastName: 'Lovelace',
      fullName: 'Ada Lovelace',
      picture: 'https://example.com/ada.png',
      locale: 'en',
      subject: '1042',
      hostedDomain: 'example.com',
      raw: profile,
    } satisfies GoogleAccountLog)
    expect(JSON.stringify(logged)).not.toContain('secret-token')
  })

  it('reports a cancelled popup without calling the account endpoint', () => {
    const onError = vi.fn()
    const fetchImpl = vi.fn()
    startGoogleSignIn({
      clientId: 'test-client-id',
      google: googleThat((config) => {
        config.error_callback?.({ type: 'popup_closed' })
      }),
      fetchImpl,
      onAccount: () => {
        throw new Error('account should not be used')
      },
      onError,
    })
    expect(onError).toHaveBeenCalledWith('Google sign-in was cancelled.')
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('requires VITE_GOOGLE_CLIENT_ID and reads the userinfo payload', async () => {
    const onError = vi.fn()
    startGoogleSignIn({
      clientId: '',
      google: googleThat(() => {
        throw new Error('Google should not open')
      }),
      onAccount: () => {},
      onError,
    })
    expect(onError).toHaveBeenCalledWith('VITE_GOOGLE_CLIENT_ID is not set.')

    const account = await fetchGoogleAccount('token', async () => new Response(JSON.stringify(profile), { status: 200 }))
    expect(account.account.firstName).toBe('Ada')
    await expect(fetchGoogleAccount('token', async () => new Response('', { status: 401 }))).rejects.toThrow(
      'Google account lookup returned 401.',
    )

    const source = readFileSync(new URL('./google.ts', import.meta.url), 'utf8')
    expect(source).toContain('VITE_GOOGLE_CLIENT_ID')
    expect(source).toContain(googleUserInfoUrl)
    expect(source).toContain('console.log')
  })
})
