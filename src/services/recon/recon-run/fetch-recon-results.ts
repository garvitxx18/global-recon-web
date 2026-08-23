import { get } from '../../common/api/fetch/get'
import type { PageResponse, ReconResult, ReconStatus } from '../types'

export function fetchReconResults(
  runId: string,
  options?: { status?: ReconStatus | 'ALL'; page?: number; size?: number },
): Promise<PageResponse<ReconResult>> {
  const params = new URLSearchParams({
    page: String(options?.page ?? 0),
    size: String(options?.size ?? 50),
  })
  if (options?.status && options.status !== 'ALL') {
    params.set('status', options.status)
  }
  return get<PageResponse<ReconResult>>(`/recon-runs/${runId}/results?${params}`)
}
