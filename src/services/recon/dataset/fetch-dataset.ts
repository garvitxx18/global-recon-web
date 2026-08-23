import { get } from '../../common/api/fetch/get'
import type { Dataset } from '../types'

export function fetchDataset(datasetId: string): Promise<Dataset> {
  return get<Dataset>(`/datasets/${datasetId}`)
}
