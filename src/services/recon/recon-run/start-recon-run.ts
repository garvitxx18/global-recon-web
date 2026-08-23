import { post } from '../../common/api/fetch/post'
import type { ReconJob } from '../types'

export function startReconRun(reconPlanId: string): Promise<ReconJob> {
  return post<ReconJob>('/recon-runs', { reconPlanId })
}
