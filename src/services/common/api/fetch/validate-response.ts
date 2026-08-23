import { getFetchError } from './get-fetch-error'
import { parseResponse } from './parse-response'

export async function validateResponse(response: Response): Promise<void> {
  if (response.ok) {
    return
  }
  let body: unknown = null
  try {
    body = await parseResponse<unknown>(response)
  } catch {
    body = null
  }
  throw getFetchError(response.status, body, response.statusText)
}
