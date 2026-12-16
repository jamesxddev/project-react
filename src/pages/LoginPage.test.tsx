import { readFileSync } from 'node:fs'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { LoginPage } from './LoginPage.tsx'

describe('LoginPage', () => {
  it('shows a minimalist Google login button without wiring auth', () => {
    const html = renderToStaticMarkup(<LoginPage />)
    const page = readFileSync(new URL('./LoginPage.tsx', import.meta.url), 'utf8')
    const css = readFileSync(new URL('../index.css', import.meta.url), 'utf8')

    expect(html).toContain('aria-label="Login"')
    expect(html).toContain('>Login<')
    expect(html).toContain('Continue with your Google account.')
    expect(html).toContain('Login with Google')
    expect(html).toContain('class="google-mark"')
    expect(html).toContain('fill="#4285F4"')
    expect(html).toContain('fill="#34A853"')
    expect(html).toContain('fill="#FBBC05"')
    expect(html).toContain('fill="#EA4335"')
    expect(html).toContain('type="button"')
    expect(html).not.toContain('href=')
    expect(page).not.toContain('onClick')
    expect(page).not.toContain('oauth')
    expect(page).not.toContain('client_id')
    expect(css).toContain('.login-screen')
    expect(css).toContain('.google-login')
    expect(css).toContain('place-items: center')
  })
})
