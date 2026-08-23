import { get } from '../../common/api/fetch/get'
import type { ReconPlan } from '../types'

export function fetchReconPlan(reconPlanId: string): Promise<ReconPlan> {
  return get<ReconPlan>(`/recon-plans/${reconPlanId}`)
}
