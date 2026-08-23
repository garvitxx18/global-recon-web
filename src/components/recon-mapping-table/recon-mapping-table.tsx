import type { ReactNode } from 'react'
import { DwsButton } from '../dws-button'
import {
  isNumericRow,
  matchTypeForColumns,
  type DatasetProfile,
  type MatchType,
  type ReconFieldMapping,
  type ReconKeyMapping,
} from '../../services/recon'

const MATCH_TYPES: MatchType[] = ['EXACT', 'CASE_INSENSITIVE', 'DATE_NORMALIZED', 'NUMERIC_TOLERANCE']

function pct(n?: number | null): string {
  if (n == null || Number.isNaN(n)) {
    return '—'
  }
  return `${Math.round(n * 100)}%`
}

function Select({
  value,
  options,
  onChange,
  disabled,
}: {
  value: string
  options: string[]
  onChange: (value: string) => void
  disabled?: boolean
}) {
  return (
    <select
      className="w-full min-w-[8rem] bg-white text-[11px] outline-none"
      value={value}
      disabled={disabled}
      onChange={(event) => onChange(event.target.value)}
    >
      <option value="">select</option>
      {options.map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  )
}

function MappingBlock({
  title,
  hint,
  addLabel = '+ add',
  children,
  onAdd,
  disabled,
}: {
  title: string
  hint?: string
  addLabel?: string
  children: ReactNode
  onAdd: () => void
  disabled?: boolean
}) {
  return (
    <div className="border border-zinc-200">
      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-2 py-1">
        <div>
          <h3 className="text-[11px] uppercase tracking-wider text-zinc-500">{title}</h3>
          {hint ? <p className="text-[10px] font-normal normal-case tracking-normal text-zinc-400">{hint}</p> : null}
        </div>
        <button
          type="button"
          disabled={disabled}
          onClick={onAdd}
          className="text-[11px] text-zinc-500 hover:text-zinc-900 disabled:opacity-40"
        >
          {addLabel}
        </button>
      </div>
      <table className="w-full text-left text-[11px]">
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}

export function ReconMappingTable({
  keys,
  fields,
  leftCols,
  rightCols,
  leftProfile,
  rightProfile,
  disabled,
  onKeys,
  onFields,
}: {
  keys: ReconKeyMapping[]
  fields: ReconFieldMapping[]
  leftCols: string[]
  rightCols: string[]
  leftProfile?: DatasetProfile | null
  rightProfile?: DatasetProfile | null
  disabled?: boolean
  onKeys: (rows: ReconKeyMapping[]) => void
  onFields: (rows: ReconFieldMapping[]) => void
}) {
  return (
    <div className="space-y-3">
      <MappingBlock
        title="Match key — used to join left and right JSON"
        hint="Each row is one part of the join. Add a second or third part when a single field is not unique."
        addLabel="+ add key part"
        disabled={disabled}
        onAdd={() => onKeys([...keys, { leftField: '', rightField: '' }])}
      >
        {keys.map((row, index) => (
          <tr key={`k-${index}`} className="border-t border-zinc-200">
            <td className="p-1">
              <Select
                value={row.leftField}
                options={leftCols}
                disabled={disabled}
                onChange={(leftField) => onKeys(keys.map((item, i) => (i === index ? { ...item, leftField } : item)))}
              />
            </td>
            <td className="p-1 text-center text-zinc-400">⇄</td>
            <td className="p-1">
              <Select
                value={row.rightField}
                options={rightCols}
                disabled={disabled}
                onChange={(rightField) => onKeys(keys.map((item, i) => (i === index ? { ...item, rightField } : item)))}
              />
            </td>
            <td className="p-1 font-mono text-[11px] text-zinc-500">{pct(row.confidence)}</td>
            <td className="p-1 text-right">
              <button
                type="button"
                className="text-[11px] text-zinc-400 hover:text-zinc-900"
                disabled={disabled || keys.length <= 1}
                onClick={() => onKeys(keys.filter((_, i) => i !== index))}
              >
                ×
              </button>
            </td>
          </tr>
        ))}
      </MappingBlock>

      <MappingBlock
        title="Compare fields — uncheck to skip in recon"
        hint="Every non-key field is listed after Suggest. For numbers, set a threshold; a break is only raised when the difference is greater than that value."
        addLabel="+ add field"
        disabled={disabled}
        onAdd={() => onFields([...fields, { leftField: '', rightField: '', matchType: 'EXACT', included: true }])}
      >
        {fields.map((row, index) => (
          <tr key={`f-${index}`} className={`border-t border-zinc-200 ${row.included === false ? 'bg-zinc-50 text-zinc-400' : ''}`}>
            <td className="p-1">
              <label className="flex items-center gap-1.5 text-[10px] uppercase tracking-wide">
                <input
                  type="checkbox"
                  checked={row.included !== false}
                  disabled={disabled}
                  onChange={(event) =>
                    onFields(fields.map((item, i) => (i === index ? { ...item, included: event.target.checked } : item)))
                  }
                />
                {row.included === false ? 'Skip' : 'Keep'}
              </label>
            </td>
            <td className="p-1">
              <Select
                value={row.leftField}
                options={leftCols}
                disabled={disabled}
                onChange={(leftField) =>
                  onFields(
                    fields.map((item, i) => {
                      if (i !== index) {
                        return item
                      }
                      const matchType = matchTypeForColumns(leftField, item.rightField, leftProfile, rightProfile)
                      return {
                        ...item,
                        leftField,
                        matchType,
                        tolerance: matchType === 'NUMERIC_TOLERANCE' ? item.tolerance ?? 0 : item.tolerance,
                      }
                    }),
                  )
                }
              />
            </td>
            <td className="p-1">
              <Select
                value={row.rightField}
                options={rightCols}
                disabled={disabled}
                onChange={(rightField) =>
                  onFields(
                    fields.map((item, i) => {
                      if (i !== index) {
                        return item
                      }
                      const matchType = matchTypeForColumns(item.leftField, rightField, leftProfile, rightProfile)
                      return {
                        ...item,
                        rightField,
                        matchType,
                        tolerance: matchType === 'NUMERIC_TOLERANCE' ? item.tolerance ?? 0 : item.tolerance,
                      }
                    }),
                  )
                }
              />
            </td>
            <td className="p-1">
              <select
                className="w-full bg-transparent text-[11px] outline-none"
                value={row.matchType}
                disabled={disabled || row.included === false}
                onChange={(event) => {
                  const matchType = event.target.value as MatchType
                  onFields(
                    fields.map((item, i) =>
                      i === index
                        ? {
                            ...item,
                            matchType,
                            tolerance: matchType === 'NUMERIC_TOLERANCE' ? item.tolerance ?? 0 : item.tolerance,
                          }
                        : item,
                    ),
                  )
                }}
              >
                {MATCH_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </td>
            <td className="p-1">
              {isNumericRow(row, leftProfile, rightProfile) ? (
                <label className="flex items-center gap-1 text-[10px] text-zinc-500">
                  <span>Threshold</span>
                  <input
                    className="w-16 border border-zinc-200 bg-white px-1 font-mono text-[11px] text-zinc-900 outline-none"
                    type="number"
                    step="any"
                    value={row.tolerance ?? 0}
                    disabled={disabled || row.included === false}
                    onChange={(event) =>
                      onFields(
                        fields.map((item, i) =>
                          i === index ? { ...item, tolerance: event.target.value, matchType: 'NUMERIC_TOLERANCE' } : item,
                        ),
                      )
                    }
                  />
                </label>
              ) : (
                <span className="text-zinc-400">—</span>
              )}
            </td>
            <td className="p-1 text-right">
              <button
                type="button"
                className="text-[11px] text-zinc-400 hover:text-zinc-900"
                disabled={disabled}
                onClick={() => onFields(fields.filter((_, i) => i !== index))}
              >
                ×
              </button>
            </td>
          </tr>
        ))}
      </MappingBlock>
    </div>
  )
}

export function MissingKeyPrompt({
  suggestions,
  disabled,
  onApply,
}: {
  leftCols?: string[]
  rightCols?: string[]
  suggestions: Array<{ left: string; right: string }>
  disabled?: boolean
  onApply: (leftField: string, rightField: string) => void
}) {
  return (
    <div id="match-key-prompt" className="mb-3 border border-amber-200 bg-amber-50 px-3 py-3">
      <p className="text-[13px] font-semibold text-zinc-950">The LLM could not pick a reconciliation key</p>
      <p className="mt-0.5 text-[12px] text-zinc-600">
        Select a common field from each dataset — the values that identify the same record.
      </p>
      {suggestions.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-1.5">
          {suggestions.map((pair) => (
            <DwsButton key={`${pair.left}:${pair.right}`} disabled={disabled} onClick={() => onApply(pair.left, pair.right)}>
              {pair.left} ⇄ {pair.right}
            </DwsButton>
          ))}
        </div>
      ) : null}
    </div>
  )
}
