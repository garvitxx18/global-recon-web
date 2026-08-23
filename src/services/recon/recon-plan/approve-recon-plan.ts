import { post } from '../../common/api/fetch/post'
import type { ReconPlan } from '../types'

export function approveReconPlan(reconPlanId: string): Promise<ReconPlan> {
  return post<ReconPlan>(`/recon-plans/${reconPlanId}/approve`)
}
