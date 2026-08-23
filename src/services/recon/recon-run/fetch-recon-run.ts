import { get } from '../../common/api/fetch/get'
import type { ReconRun } from '../types'

export function fetchReconRun(runId: string): Promise<ReconRun> {
  return get<ReconRun>(`/recon-runs/${runId}`)
}
