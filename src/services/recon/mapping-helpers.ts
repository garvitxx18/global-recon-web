import type {
  ColumnProfile,
  DatasetProfile,
  MatchType,
  ReconFieldMapping,
  ReconKeyMapping,
} from './types'

const IDENTIFIER_LEAVES = new Set([
  'id',
  'tradeid',
  'transactionid',
  'orderid',
  'securityid',
  'isin',
  'portfolioid',
  'accountid',
  'brokerid',
  'orderreference',
  'reference',
])

export function fieldLeaf(path: string): string {
  const parts = path.split('.')
  return (parts[parts.length - 1] ?? path).replace(/\[\]/g, '')
}

function identifierToken(path: string): string {
  return fieldLeaf(path).replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
}

/**
 * Identifier fields are case-sensitive. TRD-A100 and trd-a100 are different keys.
 * Do not default these to CASE_INSENSITIVE.
 */
export function isIdentifierField(path: string): boolean {
  const token = identifierToken(path)
  if (!token) {
    return false
  }
  if (IDENTIFIER_LEAVES.has(token)) {
    return true
  }
  return token.endsWith('id') && token.length > 2
}

export function isNumericType(type?: string | null): boolean {
  const value = (type ?? '').toUpperCase()
  return value === 'INTEGER' || value === 'DECIMAL' || value === 'NUMBER' || value === 'NUMERIC'
}

export function columnType(profile: DatasetProfile | null | undefined, name: string): string {
  return profile?.columns.find((column) => column.columnName === name)?.type ?? ''
}

export function isNumericRow(
  row: Pick<ReconFieldMapping, 'leftField' | 'rightField' | 'matchType'>,
  leftProfile?: DatasetProfile | null,
  rightProfile?: DatasetProfile | null,
): boolean {
  return (
    row.matchType === 'NUMERIC_TOLERANCE' ||
    isNumericType(columnType(leftProfile, row.leftField)) ||
    isNumericType(columnType(rightProfile, row.rightField))
  )
}

export function matchTypeForColumns(
  leftField: string,
  rightField: string,
  leftProfile?: DatasetProfile | null,
  rightProfile?: DatasetProfile | null,
): MatchType {
  if (isIdentifierField(leftField) || isIdentifierField(rightField)) {
    return 'EXACT'
  }
  const leftType = columnType(leftProfile, leftField).toUpperCase()
  const rightType = columnType(rightProfile, rightField).toUpperCase()
  if (leftType.includes('DATE') || rightType.includes('DATE')) {
    return 'DATE_NORMALIZED'
  }
  if (isNumericType(leftType) || isNumericType(rightType)) {
    return 'NUMERIC_TOLERANCE'
  }
  const leaf = `${fieldLeaf(leftField)} ${fieldLeaf(rightField)}`.toLowerCase()
  if (/\b(currency|ccy|currencycode)\b/.test(leaf)) {
    return 'CASE_INSENSITIVE'
  }
  return 'EXACT'
}

function normalizeName(name: string): string {
  return fieldLeaf(name).toLowerCase().replace(/[^a-z0-9]/g, '')
}

function scoreColumns(left: ColumnProfile, right: ColumnProfile): number {
  const a = normalizeName(left.columnName)
  const b = normalizeName(right.columnName)
  if (a === b) {
    return 0.99
  }
  if (a.includes(b) || b.includes(a)) {
    return 0.8
  }
  if (left.type === right.type) {
    return 0.35
  }
  return 0.1
}

export function completeCompareFields(
  leftProfile: DatasetProfile | null | undefined,
  rightProfile: DatasetProfile | null | undefined,
  keys: ReconKeyMapping[],
): ReconFieldMapping[] {
  const leftCols = leftProfile?.columns ?? []
  const rightCols = rightProfile?.columns ?? []
  const usedLeft = new Set(keys.map((row) => row.leftField).filter(Boolean))
  const usedRight = new Set(keys.map((row) => row.rightField).filter(Boolean))
  const leftoverLeft = leftCols.filter((column) => !usedLeft.has(column.columnName))
  const leftoverRight = rightCols.filter((column) => !usedRight.has(column.columnName))
  const claimed = new Set<string>()
  const rows: ReconFieldMapping[] = []
  for (const left of leftoverLeft) {
    let best: ColumnProfile | undefined
    let bestScore = -1
    for (const right of leftoverRight) {
      if (claimed.has(right.columnName)) {
        continue
      }
      const score = scoreColumns(left, right)
      if (score > bestScore) {
        bestScore = score
        best = right
      }
    }
    if (!best) {
      continue
    }
    claimed.add(best.columnName)
    const matchType = matchTypeForColumns(left.columnName, best.columnName, leftProfile, rightProfile)
    rows.push({
      leftField: left.columnName,
      rightField: best.columnName,
      matchType,
      tolerance: matchType === 'NUMERIC_TOLERANCE' ? 0 : null,
      included: true,
    })
  }
  return rows.length ? rows : [{ leftField: '', rightField: '', matchType: 'EXACT', included: true }]
}

export function withoutKeyFields(fields: ReconFieldMapping[], keys: ReconKeyMapping[]): ReconFieldMapping[] {
  const leftKey = new Set(keys.map((row) => row.leftField).filter(Boolean))
  const rightKey = new Set(keys.map((row) => row.rightField).filter(Boolean))
  return fields.filter((row) => !leftKey.has(row.leftField) && !rightKey.has(row.rightField))
}

export function toToleranceNumber(value: number | string | null | undefined): number | null {
  if (value === '' || value == null) {
    return null
  }
  const next = Number(value)
  return Number.isNaN(next) ? null : next
}

function fieldTokens(name: string): string[] {
  return name
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .split(/[\s_\-./]+/)
    .map((part) => part.toLowerCase())
    .filter((part) => part.length > 1)
}

function fieldKey(name: string): string {
  return fieldTokens(name).join('')
}

function pairScore(left: string, right: string): number {
  const a = fieldKey(left)
  const b = fieldKey(right)
  if (!a || !b) {
    return 0
  }
  if (a === b) {
    return 1
  }
  if (a.includes(b) || b.includes(a)) {
    return 0.82
  }
  const leftTokens = new Set(fieldTokens(left))
  const rightTokens = new Set(fieldTokens(right))
  let overlap = 0
  leftTokens.forEach((token) => {
    if (rightTokens.has(token)) {
      overlap += 1
    }
  })
  if (overlap === 0) {
    return 0
  }
  return overlap / Math.max(leftTokens.size, rightTokens.size)
}

export function suggestKeyPairs(left: ColumnProfile[], right: ColumnProfile[]): Array<{ left: string; right: string }> {
  const scored: Array<{ left: string; right: string; score: number }> = []
  for (const leftCol of left) {
    for (const rightCol of right) {
      let score = pairScore(leftCol.columnName, rightCol.columnName)
      if (score <= 0) {
        continue
      }
      if ((leftCol.uniqueRatio ?? 0) >= 0.8 && (rightCol.uniqueRatio ?? 0) >= 0.8) {
        score += 0.08
      }
      scored.push({ left: leftCol.columnName, right: rightCol.columnName, score })
    }
  }
  scored.sort((a, b) => b.score - a.score)
  const seen = new Set<string>()
  const pairs: Array<{ left: string; right: string }> = []
  for (const row of scored) {
    const id = `${row.left}::${row.right}`
    if (seen.has(id)) {
      continue
    }
    seen.add(id)
    pairs.push({ left: row.left, right: row.right })
    if (pairs.length === 6) {
      break
    }
  }
  return pairs
}
