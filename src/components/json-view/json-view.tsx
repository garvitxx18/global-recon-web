export type JsonValue =
  | null
  | boolean
  | number
  | string
  | JsonValue[]
  | { [key: string]: JsonValue }

export function coerceJson(value: unknown): JsonValue {
  if (value == null) {
    return null
  }
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (
      (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
      (trimmed.startsWith('[') && trimmed.endsWith(']'))
    ) {
      try {
        return coerceJson(JSON.parse(trimmed) as unknown)
      } catch {
        return value
      }
    }
    return value
  }
  if (Array.isArray(value)) {
    return value.map(coerceJson)
  }
  if (typeof value === 'object') {
    const out: { [key: string]: JsonValue } = {}
    for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
      out[key] = coerceJson(nested)
    }
    return out
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return value
  }
  return String(value)
}

function isObject(value: JsonValue): value is { [key: string]: JsonValue } {
  return value != null && typeof value === 'object' && !Array.isArray(value)
}

function highlightClass(side: 'left' | 'right' | 'none'): string {
  if (side === 'left') {
    return 'bg-rose-100 text-rose-800'
  }
  if (side === 'right') {
    return 'bg-emerald-100 text-emerald-800'
  }
  return 'bg-amber-100 text-amber-800'
}

function JsonNode({
  value,
  indent,
  highlight,
  side,
  trailing,
}: {
  value: JsonValue
  indent: number
  highlight: Set<string>
  side: 'left' | 'right' | 'none'
  trailing?: boolean
}) {
  const pad = '  '.repeat(indent)
  const comma = trailing ? ',' : ''

  if (value == null) {
    return (
      <>
        <span className="text-zinc-400">null</span>
        {comma}
      </>
    )
  }
  if (typeof value === 'string') {
    return (
      <>
        <span className="text-emerald-800">"{value}"</span>
        {comma}
      </>
    )
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return (
      <>
        <span className="text-sky-800">{String(value)}</span>
        {comma}
      </>
    )
  }
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return (
        <>
          []{comma}
        </>
      )
    }
    return (
      <>
        {'[\n'}
        {value.map((item, index) => (
          <span key={index}>
            {pad}  <JsonNode value={item} indent={indent + 1} highlight={highlight} side={side} trailing={index < value.length - 1} />
            {'\n'}
          </span>
        ))}
        {pad}]{comma}
      </>
    )
  }
  if (isObject(value)) {
    const entries = Object.entries(value)
    if (entries.length === 0) {
      return (
        <>
          {'{}'}
          {comma}
        </>
      )
    }
    return (
      <>
        {'{\n'}
        {entries.map(([key, nested], index) => {
          const mark = highlight.has(key) ? highlightClass(side) : ''
          return (
            <span key={key}>
              {pad}  <span className={mark}>{`"${key}"`}</span>
              {': '}
              <JsonNode
                value={nested}
                indent={indent + 1}
                highlight={highlight}
                side={side}
                trailing={index < entries.length - 1}
              />
              {'\n'}
            </span>
          )
        })}
        {pad}{'}'}
        {comma}
      </>
    )
  }
  return null
}

export function JsonTree({
  value,
  highlight = [],
  side = 'none',
}: {
  value: unknown
  highlight?: string[]
  side?: 'left' | 'right' | 'none'
}) {
  return (
    <pre className="overflow-auto font-mono text-[10px] leading-4 text-zinc-800">
      <JsonNode value={coerceJson(value)} indent={0} highlight={new Set(highlight)} side={side} />
    </pre>
  )
}

export function JsonDiffPair({
  left,
  right,
  leftFields = [],
  rightFields = [],
}: {
  left?: Record<string, unknown> | null
  right?: Record<string, unknown> | null
  leftFields?: string[]
  rightFields?: string[]
}) {
  return (
    <div className="grid gap-2 lg:grid-cols-2">
      <div className="border border-zinc-200 bg-zinc-50 p-2">
        <p className="mb-1 text-[10px] uppercase tracking-wide text-zinc-400">Left</p>
        {left ? <JsonTree value={left} highlight={leftFields} side="left" /> : <p className="text-[11px] text-zinc-400">—</p>}
      </div>
      <div className="border border-zinc-200 bg-zinc-50 p-2">
        <p className="mb-1 text-[10px] uppercase tracking-wide text-zinc-400">Right</p>
        {right ? <JsonTree value={right} highlight={rightFields} side="right" /> : <p className="text-[11px] text-zinc-400">—</p>}
      </div>
    </div>
  )
}
