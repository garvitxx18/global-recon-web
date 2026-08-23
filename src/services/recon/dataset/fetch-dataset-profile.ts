import { get } from '../../common/api/fetch/get'
import type { DatasetProfile } from '../types'

export function fetchDatasetProfile(datasetId: string): Promise<DatasetProfile> {
  return get<DatasetProfile>(`/datasets/${datasetId}/profile`)
}
