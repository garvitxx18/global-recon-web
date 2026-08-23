import { get } from '../../common/api/fetch/get'
import type { ReconSummary } from '../types'

export function fetchReconSummary(runId: string): Promise<ReconSummary> {
  return get<ReconSummary>(`/recon-runs/${runId}/summary`)
}
