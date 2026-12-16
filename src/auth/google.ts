export const googleScriptUrl = 'https://accounts.google.com/gsi/client'
export const googleUserInfoUrl = 'https://www.googleapis.com/oauth2/v3/userinfo'
export const googleScopes = 'openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile'

export type GoogleAccount = {
  email: string
  emailVerified: boolean
  firstName: string
  lastName: string
  fullName: string
  picture: string
  locale: string
  subject: string
  hostedDomain: string
}

export type GoogleAccountLog = GoogleAccount & {
  raw: Record<string, unknown>
}

type TokenResponse = {
  access_token?: string
  error?: string
  error_description?: string
}

type TokenError = {
  type: string
  message?: string
}

export type GoogleIdentity = {
  accounts: {
    oauth2: {
      initTokenClient: (config: {
        client_id: string
        scope: string
        callback: (response: TokenResponse) => void
        error_callback?: (error: TokenError) => void
      }) => {
        requestAccessToken: (override?: { prompt?: '' | 'none' | 'consent' | 'select_account' }) => void
      }
    }
  }
}

declare global {
  interface Window {
    google?: GoogleIdentity
  }
}

type SignInOptions = {
  clientId?: string
  google?: GoogleIdentity
  fetchImpl?: typeof fetch
  log?: (label: string, details: GoogleAccountLog) => void
  onAccount: (account: GoogleAccount) => void
  onError: (message: string) => void
}

function text(value: unknown) {
  return typeof value === 'string' ? value : ''
}

function verified(value: unknown) {
  return value === true || value === 'true'
}

export function accountFromUserInfo(body: unknown): { account: GoogleAccount; raw: Record<string, unknown> } | null {
  if (!body || typeof body !== 'object') return null
  const raw = body as Record<string, unknown>
  const email = text(raw.email)
  if (!email) return null
  return {
    raw,
    account: {
      email,
      emailVerified: verified(raw.email_verified),
      firstName: text(raw.given_name),
      lastName: text(raw.family_name),
      fullName: text(raw.name),
      picture: text(raw.picture),
      locale: text(raw.locale),
      subject: text(raw.sub),
      hostedDomain: text(raw.hd),
    },
  }
}

export async function fetchGoogleAccount(accessToken: string, fetchImpl: typeof fetch = fetch) {
  let response: Response
  try {
    response = await fetchImpl(googleUserInfoUrl, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
  } catch {
    throw new Error('Google account lookup could not be reached.')
  }
  if (!response.ok) throw new Error(`Google account lookup returned ${response.status}.`)
  let body: unknown
  try {
    body = await response.json()
  } catch {
    throw new Error('Google account lookup was not JSON.')
  }
  const parsed = accountFromUserInfo(body)
  if (!parsed) throw new Error('Google did not return an email for this account.')
  return parsed
}

let loadingScript: Promise<void> | null = null

export function loadGoogleIdentity(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (loadingScript) return loadingScript
  loadingScript = new Promise((resolve, reject) => {
    let script = document.querySelector<HTMLScriptElement>(`script[src="${googleScriptUrl}"]`)
    if (!script) {
      script = document.createElement('script')
      script.src = googleScriptUrl
      script.async = true
      document.head.appendChild(script)
    }
    script.addEventListener(
      'load',
      () => {
        if (window.google?.accounts?.oauth2) resolve()
        else {
          loadingScript = null
          reject(new Error('Google sign-in did not load.'))
        }
      },
      { once: true },
    )
    script.addEventListener(
      'error',
      () => {
        loadingScript = null
        reject(new Error('Google sign-in could not be loaded.'))
      },
      { once: true },
    )
  })
  return loadingScript
}

function popupMessage(error: TokenError) {
  if (error.type === 'popup_closed') return 'Google sign-in was cancelled.'
  return error.message || 'Google sign-in could not open.'
}

function tokenMessage(response: TokenResponse) {
  if (response.error === 'access_denied' || response.error === 'popup_closed') return 'Google sign-in was cancelled.'
  return 'Google sign-in did not finish.'
}

export function startGoogleSignIn(options: SignInOptions) {
  const clientId = options.clientId ?? import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''
  if (!clientId) {
    options.onError('VITE_GOOGLE_CLIENT_ID is not set.')
    return
  }
  const google = options.google ?? window.google
  if (!google?.accounts?.oauth2) {
    options.onError('Google sign-in is still loading. Try again.')
    return
  }
  const client = google.accounts.oauth2.initTokenClient({
    client_id: clientId,
    scope: googleScopes,
    callback: (response) => {
      if (response.error || !response.access_token) {
        options.onError(tokenMessage(response))
        return
      }
      const accessToken = response.access_token
      void fetchGoogleAccount(accessToken, options.fetchImpl ?? fetch)
        .then((parsed) => {
          const details: GoogleAccountLog = { ...parsed.account, raw: parsed.raw }
          ;(options.log ?? console.log)('Google account', details)
          options.onAccount(parsed.account)
        })
        .catch((error: unknown) => {
          options.onError(error instanceof Error ? error.message : 'Google sign-in failed.')
        })
    },
    error_callback: (error) => {
      options.onError(popupMessage(error))
    },
  })
  client.requestAccessToken({ prompt: 'select_account' })
}
