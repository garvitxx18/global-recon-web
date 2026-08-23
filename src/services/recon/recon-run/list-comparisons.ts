import { get } from '../../common/api/fetch/get'
import { pageContent, type ComparisonSummary, type PageResponse } from '../types'

export async function listComparisons(saved?: boolean): Promise<ComparisonSummary[]> {
  const params = new URLSearchParams({ page: '0', size: '50' })
  if (saved != null) {
    params.set('saved', String(saved))
  }
  const page = await get<PageResponse<ComparisonSummary>>(`/comparisons?${params}`)
  return pageContent(page)
}
