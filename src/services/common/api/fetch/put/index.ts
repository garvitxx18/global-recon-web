import { getUrl } from '../../get-url'
import { genericFetch } from '../generic-fetch'

export function put<T>(path: string, body?: unknown): Promise<T> {
  return genericFetch<T>(getUrl(path), {
    method: 'PUT',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
}
