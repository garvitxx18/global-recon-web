import { getUrl } from '../../get-url'
import { genericFetch } from '../generic-fetch'

export function post<T>(path: string, body?: unknown): Promise<T> {
  const init: RequestInit = { method: 'POST' }
  if (body instanceof FormData) {
    init.body = body
  } else if (body !== undefined) {
    init.body = JSON.stringify(body)
  }
  return genericFetch<T>(getUrl(path), init)
}
