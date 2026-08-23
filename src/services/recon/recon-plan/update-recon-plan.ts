import { put } from '../../common/api/fetch/put'
import { toToleranceNumber } from '../mapping-helpers'
import type { ReconPlan, UpdateReconPlanBody } from '../types'

export function updateReconPlan(reconPlanId: string, body: UpdateReconPlanBody): Promise<ReconPlan> {
  return put<ReconPlan>(`/recon-plans/${reconPlanId}`, {
    leftDatasetId: body.leftDatasetId,
    rightDatasetId: body.rightDatasetId,
    userNotes: body.userNotes,
    approve: body.approve ?? false,
    keyMappings: body.keyMappings
      .filter((row) => row.leftField.trim() && row.rightField.trim())
      .map((row) => ({
        leftField: row.leftField,
        rightField: row.rightField,
        confidence: row.confidence ?? null,
      })),
    fieldMappings: body.fieldMappings
      .filter((row) => row.leftField.trim() && row.rightField.trim())
      .map((row) => ({
        leftField: row.leftField,
        rightField: row.rightField,
        matchType: row.matchType,
        tolerance:
          row.matchType === 'NUMERIC_TOLERANCE' ? (toToleranceNumber(row.tolerance) ?? 0) : toToleranceNumber(row.tolerance),
        confidence: row.confidence ?? null,
        included: row.included !== false,
      })),
  })
}
