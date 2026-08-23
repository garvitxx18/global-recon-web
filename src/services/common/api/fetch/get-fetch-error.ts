export class FetchError extends Error {
  readonly status: number
  readonly code?: string

  constructor(message: string, status: number, code?: string) {
    super(message)
    this.name = 'FetchError'
    this.status = status
    this.code = code
  }
}

export function getFetchError(status: number, body: unknown, fallback: string): FetchError {
  const payload = body as { message?: string; error?: string } | null
  const message = payload?.message || payload?.error || fallback
  return new FetchError(message, status, payload?.error)
}
