import { fetchJob } from './fetch-job'
import type { ReconJob } from '../types'

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export async function pollJob(jobId: string, onTick?: (job: ReconJob) => void): Promise<ReconJob> {
  for (;;) {
    const job = await fetchJob(jobId)
    onTick?.(job)
    if (job.status === 'COMPLETED') {
      return job
    }
    if (job.status === 'FAILED') {
      throw new Error(job.errorMessage || 'Job failed')
    }
    await sleep(700)
  }
}
