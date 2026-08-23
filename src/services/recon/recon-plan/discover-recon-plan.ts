import { post } from '../../common/api/fetch/post'
import type { ReconJob } from '../types'

export function discoverReconPlan(
  leftDatasetId: string,
  rightDatasetId: string,
  notes?: string,
): Promise<ReconJob> {
  return post<ReconJob>('/recon-plans/discover', {
    leftDatasetId,
    rightDatasetId,
    notes: notes?.trim() || undefined,
  })
}
