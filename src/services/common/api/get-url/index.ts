/**
 * COMPANY: replace with the existing get-url helper from the DWS template
 * (typically under services/common/api/get-url). Do not add a second API prefix layer.
 */
const API_PREFIX = '/api/v1'

export function getUrl(path: string): string {
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path
  }
  const normalised = path.startsWith('/') ? path : `/${path}`
  if (normalised.startsWith(API_PREFIX)) {
    return normalised
  }
  return `${API_PREFIX}${normalised}`
}
