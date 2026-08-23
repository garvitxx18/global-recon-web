/**
 * COMPANY: delete this stand-in and import genericFetch from the existing
 * DWS fetch utilities. Recon services must keep calling get / post / put / delete
 * from services/common/api/fetch — do not introduce a second HTTP client.
 *
 * COMPANY: X-User-Email is only for local standalone testing. On the company
 * laptop, authentication is handled by the existing gateway / SSO. Remove this header.
 */
import { validateResponse } from './validate-response'
import { parseResponse } from './parse-response'

const EMAIL_KEY = 'global-recon.user-email'
const EMAIL_HEADER = 'X-User-Email'

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim().toLowerCase())
}

export function getLocalUserEmail(): string {
  try {
    return (localStorage.getItem(EMAIL_KEY) ?? '').trim().toLowerCase()
  } catch {
    return ''
  }
}

export function setLocalUserEmail(email: string): void {
  try {
    const value = email.trim().toLowerCase()
    if (value) {
      localStorage.setItem(EMAIL_KEY, value)
    } else {
      localStorage.removeItem(EMAIL_KEY)
    }
  } catch {
    /* ignore quota / private mode */
  }
}

function withCommonHeaders(init?: RequestInit): RequestInit {
  const headers = new Headers(init?.headers)
  const email = getLocalUserEmail()
  if (email) {
    headers.set(EMAIL_HEADER, email)
  }
  const body = init?.body
  if (body && !(body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  return { ...init, headers }
}

export async function genericFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, withCommonHeaders(init))
  await validateResponse(response)
  return parseResponse<T>(response)
}

export async function ping(): Promise<boolean> {
  if (!getLocalUserEmail()) {
    return false
  }
  try {
    const response = await fetch('/api/v1/datasets', withCommonHeaders())
    return response.ok
  } catch {
    return false
  }
}
