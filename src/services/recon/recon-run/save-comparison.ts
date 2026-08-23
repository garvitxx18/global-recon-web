import { post } from '../../common/api/fetch/post'
import type { ComparisonSummary } from '../types'

export function saveComparison(runId: string, name: string): Promise<ComparisonSummary> {
  return post<ComparisonSummary>('/comparisons', { runId, name })
}
