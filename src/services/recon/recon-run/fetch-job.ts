import { get } from '../../common/api/fetch/get'
import type { ReconJob } from '../types'

export function fetchJob(jobId: string): Promise<ReconJob> {
  return get<ReconJob>(`/jobs/${jobId}`)
}
