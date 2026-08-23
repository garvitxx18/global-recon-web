export type DatasetStatus = 'UPLOADING' | 'NORMALIZED' | 'PROFILED' | 'FAILED'
export type JobStatus = 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED'
export type JobType = 'MAPPING_DISCOVERY' | 'RECON_RUN'
export type ReconPlanStatus = 'DRAFT' | 'APPROVED' | 'DISCOVERY_FAILED'
export type ReconRunStatus = 'PENDING' | 'RUNNING' | 'COMPLETED' | 'FAILED'
export type MatchType = 'EXACT' | 'CASE_INSENSITIVE' | 'DATE_NORMALIZED' | 'NUMERIC_TOLERANCE'
export type MappingPurpose = 'KEY' | 'COMPARE'
export type ReconStatus =
  | 'MATCHED'
  | 'BREAK'
  | 'ONLY_IN_LEFT'
  | 'ONLY_IN_RIGHT'
  | 'DUPLICATE_LEFT'
  | 'DUPLICATE_RIGHT'
  | 'AMBIGUOUS'

export interface Dataset {
  id: string
  name: string
  originalFilename: string
  format: string
  status: DatasetStatus
  rowCount: number
  errorMessage?: string | null
  ownerEmail?: string | null
  ingestionNotes?: string | null
  recordPath?: string | null
  createdAt: string
  updatedAt: string
}

export interface ColumnProfile {
  columnName: string
  type: string
  nullCount: number
  nullPercentage: number
  distinctCount: number
  uniqueRatio: number
  sampleValues: string[]
  minimum?: string | null
  maximum?: string | null
}

export interface DatasetProfile {
  datasetId: string
  rowCount: number
  columns: ColumnProfile[]
}

export interface ReconJob {
  id: string
  type: JobType
  status: JobStatus
  leftDatasetId?: string | null
  rightDatasetId?: string | null
  reconPlanId?: string | null
  resultId?: string | null
  ownerEmail?: string | null
  notes?: string | null
  errorMessage?: string | null
  createdAt: string
  startedAt?: string | null
  completedAt?: string | null
}

export interface ReconKeyMapping {
  id?: string
  leftField: string
  rightField: string
  confidence?: number | null
  sortOrder?: number
}

export interface ReconFieldMapping {
  id?: string
  leftField: string
  rightField: string
  matchType: MatchType
  tolerance?: number | string | null
  confidence?: number | null
  sortOrder?: number
  included?: boolean
}

export interface ReconPlan {
  id: string
  leftDatasetId: string
  rightDatasetId: string
  ownerEmail?: string | null
  userNotes?: string | null
  status: ReconPlanStatus
  overallConfidence?: number | null
  warnings?: string | null
  createdAt: string
  approvedAt?: string | null
  keyMappings: ReconKeyMapping[]
  fieldMappings: ReconFieldMapping[]
}

export interface UpdateReconPlanBody {
  leftDatasetId?: string
  rightDatasetId?: string
  userNotes?: string
  approve?: boolean
  keyMappings: ReconKeyMapping[]
  fieldMappings: ReconFieldMapping[]
}

export interface DatasetRecordView {
  id: string
  rowIndex: number
  payload: Record<string, unknown>
}

export interface ComparisonSummary {
  runId: string
  name?: string | null
  status: ReconRunStatus
  reconPlanId: string
  leftDatasetId: string
  rightDatasetId: string
  leftDatasetName: string
  rightDatasetName: string
  matchedCount: number
  breakCount: number
  onlyInLeftCount: number
  onlyInRightCount: number
  startedAt: string
  completedAt?: string | null
  savedAt?: string | null
}

export interface ReconRun {
  id: string
  reconPlanId: string
  ownerEmail?: string | null
  status: ReconRunStatus
  matchedCount: number
  breakCount: number
  onlyInLeftCount: number
  onlyInRightCount: number
  duplicateLeftCount: number
  duplicateRightCount: number
  ambiguousCount: number
  processedCount: number
  name?: string | null
  savedAt?: string | null
  errorMessage?: string | null
  startedAt: string
  completedAt?: string | null
}

export type ReconSummary = Record<string, number>

export interface ReconDifference {
  leftField: string
  rightField: string
  leftValue: string | null
  rightValue: string | null
}

export interface ReconResult {
  id: string
  runId: string
  status: ReconStatus
  leftRecordId?: string | null
  rightRecordId?: string | null
  reconKey: string
  differences: ReconDifference[]
  leftPayload?: Record<string, unknown> | null
  rightPayload?: Record<string, unknown> | null
}

export interface PageResponse<T> {
  content?: T[]
  totalElements?: number
  totalPages?: number
  number?: number
  size?: number
  page?: {
    totalElements?: number
    totalPages?: number
    number?: number
    size?: number
  }
}

export function pageContent<T>(page: PageResponse<T> | T[]): T[] {
  if (Array.isArray(page)) {
    return page
  }
  return page.content ?? []
}

export function pageTotal<T>(page: PageResponse<T> | T[]): number {
  if (Array.isArray(page)) {
    return page.length
  }
  return page.totalElements ?? page.page?.totalElements ?? pageContent(page).length
}
