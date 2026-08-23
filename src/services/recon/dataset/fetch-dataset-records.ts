import { get } from '../../common/api/fetch/get'
import { pageContent, type DatasetRecordView, type PageResponse } from '../types'

export async function fetchDatasetRecords(datasetId: string, size = 12): Promise<DatasetRecordView[]> {
  const page = await get<PageResponse<DatasetRecordView>>(`/datasets/${datasetId}/records?page=0&size=${size}`)
  return pageContent(page)
}
