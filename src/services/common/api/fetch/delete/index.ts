import { getUrl } from '../../get-url'
import { genericFetch } from '../generic-fetch'

export function del<T>(path: string): Promise<T> {
  return genericFetch<T>(getUrl(path), { method: 'DELETE' })
}
