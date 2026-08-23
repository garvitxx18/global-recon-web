import { useCallback, useEffect, useMemo, useState } from 'react'
import { DwsButton } from '../../components/dws-button'
import { ErrorMessage } from '../../components/error'
import { MissingKeyPrompt, ReconMappingTable } from '../../components/recon-mapping-table'
import { ReconResultGrid } from '../../components/recon-result-grid'
import { ReconResultSummary } from '../../components/recon-result-summary'
import { ReconUpload } from '../../components/recon-upload'
import {
  completeCompareFields,
  fetchDataset,
  fetchDatasetProfile,
  fetchDatasetRecords,
  fetchReconPlan,
  fetchReconResults,
  fetchReconRun,
  discoverReconPlan,
  listComparisons,
  pageContent,
  pageTotal,
  pollJob,
  saveComparison,
  startReconRun,
  suggestKeyPairs,
  updateReconPlan,
  uploadDataset,
  withoutKeyFields,
  type ComparisonSummary,
  type Dataset,
  type DatasetProfile,
  type DatasetRecordView,
  type ReconFieldMapping,
  type ReconJob,
  type ReconKeyMapping,
  type ReconPlan,
  type ReconResult,
  type ReconRun,
  type ReconStatus,
} from '../../services/recon'
import {
  getLocalUserEmail,
  isValidEmail,
  ping,
  setLocalUserEmail,
} from '../../services/common/api/fetch/generic-fetch'

type Busy = 'idle' | 'upload-left' | 'upload-right' | 'discover' | 'approve' | 'run' | 'results' | 'save' | 'load'
type View = 'workspace' | 'saved'

function jobLabel(job?: ReconJob | null): string {
  if (!job) {
    return ''
  }
  return `${job.type.replaceAll('_', ' ')} · ${job.status}`
}

function formatWhen(iso?: string | null): string {
  if (!iso) {
    return '—'
  }
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) {
    return iso
  }
  return date.toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
}

function pct(n?: number | null): string {
  if (n == null || Number.isNaN(n)) {
    return '—'
  }
  return `${Math.round(n * 100)}%`
}

export function GlobalReconPage() {
  const [email, setEmail] = useState(() => getLocalUserEmail())
  const [apiOk, setApiOk] = useState<boolean | null>(null)
  const [busy, setBusy] = useState<Busy>('idle')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [leftNotes, setLeftNotes] = useState('')
  const [rightNotes, setRightNotes] = useState('')
  const [leftRecordPath, setLeftRecordPath] = useState('')
  const [rightRecordPath, setRightRecordPath] = useState('')
  const [comparisonNotes, setComparisonNotes] = useState('')

  const [left, setLeft] = useState<Dataset | null>(null)
  const [right, setRight] = useState<Dataset | null>(null)
  const [leftProfile, setLeftProfile] = useState<DatasetProfile | null>(null)
  const [rightProfile, setRightProfile] = useState<DatasetProfile | null>(null)
  const [leftRecords, setLeftRecords] = useState<DatasetRecordView[]>([])
  const [rightRecords, setRightRecords] = useState<DatasetRecordView[]>([])

  const [job, setJob] = useState<ReconJob | null>(null)
  const [plan, setPlan] = useState<ReconPlan | null>(null)
  const [keys, setKeys] = useState<ReconKeyMapping[]>([])
  const [fields, setFields] = useState<ReconFieldMapping[]>([])
  const [needsUserKey, setNeedsUserKey] = useState(false)

  const [run, setRun] = useState<ReconRun | null>(null)
  const [filter, setFilter] = useState<ReconStatus | 'ALL'>('ALL')
  const [results, setResults] = useState<ReconResult[]>([])
  const [resultTotal, setResultTotal] = useState(0)
  const [page, setPage] = useState(0)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [view, setView] = useState<View>('workspace')
  const [saveName, setSaveName] = useState('')
  const [saved, setSaved] = useState<ComparisonSummary[]>([])
  const [recent, setRecent] = useState<ComparisonSummary[]>([])

  useEffect(() => {
    if (!email) {
      setApiOk(null)
      return
    }
    void ping().then(setApiOk)
    void refreshComparisons()
    const id = window.setInterval(() => {
      void ping().then(setApiOk)
    }, 8000)
    return () => window.clearInterval(id)
  }, [email])

  useEffect(() => {
    setFields((rows) => {
      const next = withoutKeyFields(rows, keys)
      if (next.length === rows.length && next.every((row, index) => row === rows[index])) {
        return rows
      }
      return next
    })
  }, [keys])

  const step = useMemo(() => {
    if (run) {
      return 4
    }
    if (keys.some((row) => row.leftField && row.rightField)) {
      return 3
    }
    if (left && right) {
      return 2
    }
    return 1
  }, [left, right, keys, run])

  const leftCols = leftProfile?.columns.map((c) => c.columnName) ?? []
  const rightCols = rightProfile?.columns.map((c) => c.columnName) ?? []
  const keySuggestions = useMemo(
    () => suggestKeyPairs(leftProfile?.columns ?? [], rightProfile?.columns ?? []),
    [leftProfile, rightProfile],
  )

  const runAction = useCallback(async (label: Busy, work: () => Promise<void>) => {
    setBusy(label)
    setError('')
    try {
      await work()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed')
    } finally {
      setBusy('idle')
    }
  }, [])

  async function refreshComparisons() {
    try {
      const [named, unnamed] = await Promise.all([listComparisons(true), listComparisons(false)])
      setSaved(named)
      setRecent(unnamed)
    } catch {
      setSaved([])
      setRecent([])
    }
  }

  function resetWorkspace() {
    setLeft(null)
    setRight(null)
    setLeftProfile(null)
    setRightProfile(null)
    setLeftRecords([])
    setRightRecords([])
    setJob(null)
    setPlan(null)
    setKeys([])
    setFields([])
    setNeedsUserKey(false)
    setRun(null)
    setResults([])
    setSelectedId(null)
    setSaveName('')
    setLeftNotes('')
    setRightNotes('')
    setLeftRecordPath('')
    setRightRecordPath('')
    setComparisonNotes('')
    setNote('')
    setView('workspace')
  }

  function signOut() {
    setLocalUserEmail('')
    setEmail('')
    setApiOk(null)
    setSaved([])
    setRecent([])
    resetWorkspace()
  }

  async function onUpload(side: 'left' | 'right', file: File) {
    await runAction(side === 'left' ? 'upload-left' : 'upload-right', async () => {
      setNote(`Uploading ${file.name}…`)
      const notes = side === 'left' ? leftNotes : rightNotes
      const recordPath = side === 'left' ? leftRecordPath : rightRecordPath
      const dataset = await uploadDataset(file, { notes, recordPath })
      const [profile, records] = await Promise.all([fetchDatasetProfile(dataset.id), fetchDatasetRecords(dataset.id, 12)])
      if (side === 'left') {
        setLeft(dataset)
        setLeftProfile(profile)
        setLeftRecords(records)
      } else {
        setRight(dataset)
        setRightProfile(profile)
        setRightRecords(records)
      }
      const nextLeft = side === 'left' ? dataset : left
      const nextRight = side === 'right' ? dataset : right
      setPlan(null)
      setNeedsUserKey(false)
      const nextLeftProfile = side === 'left' ? profile : leftProfile
      const nextRightProfile = side === 'right' ? profile : rightProfile
      if (nextLeft && nextRight) {
        setKeys([{ leftField: '', rightField: '' }])
        setFields(completeCompareFields(nextLeftProfile, nextRightProfile, []))
      } else {
        setKeys([])
        setFields([])
      }
      setRun(null)
      setResults([])
      setSelectedId(null)
      setNote(`${dataset.name} · ${dataset.rowCount} JSON rows · ${dataset.status}`)
    })
  }

  async function promptForManualKey(previousKeys: ReconKeyMapping[], previousFields: ReconFieldMapping[]) {
    const keptKeys = previousKeys.some((row) => row.leftField && row.rightField)
    const nextKeys = keptKeys ? previousKeys : [{ leftField: '', rightField: '' }]
    setKeys(nextKeys)
    setFields(
      withoutKeyFields(
        previousFields.some((row) => row.leftField && row.rightField)
          ? previousFields
          : completeCompareFields(leftProfile, rightProfile, nextKeys),
        nextKeys,
      ),
    )
    setNeedsUserKey(!keptKeys)
    setRun(null)
    setResults([])
    setSelectedId(null)
    setNote('Select a common field from each dataset to join records')
  }

  async function onDiscover() {
    if (!left || !right) {
      return
    }
    await runAction('discover', async () => {
      const previousKeys = keys
      const previousFields = fields
      setNote('Queuing mapping discovery…')
      const queued = await discoverReconPlan(left.id, right.id, comparisonNotes)
      setJob(queued)
      let done: ReconJob
      try {
        done = await pollJob(queued.id, (next) => {
          setJob(next)
          setNote(jobLabel(next))
        })
      } catch {
        await promptForManualKey(previousKeys, previousFields)
        return
      }
      if (!done.resultId) {
        await promptForManualKey(previousKeys, previousFields)
        return
      }
      const nextPlan = await fetchReconPlan(done.resultId)
      setPlan(nextPlan)
      const llmKeys = nextPlan.keyMappings ?? []
      const nextKeys = llmKeys.length
        ? llmKeys
        : previousKeys.some((row) => row.leftField && row.rightField)
          ? previousKeys
          : [{ leftField: '', rightField: '' }]
      if (llmKeys.length > 0) {
        setNeedsUserKey(false)
        setNote(`Plan ${nextPlan.id} · ${nextPlan.status}`)
      } else {
        setNeedsUserKey(!nextKeys.some((row) => row.leftField && row.rightField))
        setNote('LLM did not return a key — select a common field from each dataset')
      }
      setKeys(nextKeys)
      const mappedFields = (nextPlan.fieldMappings ?? []).map((row) => ({
        ...row,
        included: row.included !== false,
        matchType: row.matchType || 'EXACT',
        tolerance: row.matchType === 'NUMERIC_TOLERANCE' ? row.tolerance ?? 0 : row.tolerance,
      }))
      setFields(
        withoutKeyFields(
          mappedFields.length ? mappedFields : completeCompareFields(leftProfile, rightProfile, nextKeys),
          nextKeys,
        ),
      )
      setRun(null)
      setResults([])
      setSelectedId(null)
    })
  }

  function newPlanId(): string {
    return `RP-${crypto.randomUUID().replace(/-/g, '').slice(0, 12).toUpperCase()}`
  }

  async function persistPlan(approve: boolean): Promise<ReconPlan> {
    if (!left || !right) {
      throw new Error('Upload both files first')
    }
    const planId = plan?.id || newPlanId()
    const savedPlan = await updateReconPlan(planId, {
      leftDatasetId: left.id,
      rightDatasetId: right.id,
      userNotes: comparisonNotes,
      approve,
      keyMappings: keys,
      fieldMappings: fields,
    })
    setPlan(savedPlan)
    return savedPlan
  }

  async function loadResults(runId: string, status: ReconStatus | 'ALL', nextPage: number) {
    const payload = await fetchReconResults(runId, { status, page: nextPage, size: 40 })
    const rows = pageContent(payload)
    setResults(rows)
    setResultTotal(pageTotal(payload))
    setPage(nextPage)
    setSelectedId(rows[0]?.id ?? null)
  }

  async function onRun() {
    await runAction('run', async () => {
      const current = await persistPlan(true)
      setNote('Queuing reconciliation…')
      const queued = await startReconRun(current.id)
      setJob(queued)
      const done = await pollJob(queued.id, (next) => {
        setJob(next)
        setNote(jobLabel(next))
      })
      if (!done.resultId) {
        throw new Error('Run finished without a run id')
      }
      const nextRun = await fetchReconRun(done.resultId)
      setRun(nextRun)
      setFilter('ALL')
      await loadResults(nextRun.id, 'ALL', 0)
      setSaveName(nextRun.name?.trim() || `${left?.name ?? 'Left'} vs ${right?.name ?? 'Right'}`)
      setNote(`Run ${nextRun.id} · ${nextRun.status}`)
    })
  }

  const locked = busy !== 'idle'
  const hasKey = keys.some((row) => row.leftField.trim() && row.rightField.trim())
  const pageTitle = view === 'saved' ? 'Saved comparisons' : run?.name || 'New comparison'
  const pageSubtitle =
    view === 'saved'
      ? 'Reopen a named break report without re-uploading files.'
      : 'Load two books. The LLM can suggest mappings; you set the match key and drop fields you do not want compared.'

  if (!email) {
    return (
      <EmailGate
        onSubmit={(value) => {
          setLocalUserEmail(value)
          setEmail(getLocalUserEmail())
          setError('')
        }}
      />
    )
  }

  return (
    <div className="flex min-h-full flex-col bg-zinc-50 text-zinc-900">
      <header className="bg-zinc-950 text-white">
        <div className="flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-4">
            <div className="flex items-baseline gap-2">
              <span className="text-[13px] font-semibold tracking-[0.2em] uppercase">Global Recon</span>
              <span className="text-[11px] text-zinc-500">|</span>
              <span className="text-[11px] tracking-wide text-zinc-300">Reconciliation</span>
            </div>
            <nav className="flex text-[11px] uppercase tracking-[0.14em]">
              {(['workspace', 'saved'] as View[]).map((item) => (
                <button
                  key={item}
                  type="button"
                  onClick={() => {
                    setView(item)
                    if (item === 'saved') {
                      void refreshComparisons()
                    }
                  }}
                  className={`border-b-2 px-3 py-1 ${
                    view === item ? 'border-white text-white' : 'border-transparent text-zinc-400 hover:text-white'
                  }`}
                >
                  {item === 'workspace' ? 'Workspace' : 'Saved'}
                </button>
              ))}
            </nav>
          </div>
          <div className="flex items-center gap-4 text-[11px] text-zinc-400">
            <span className="font-mono">{email}</span>
            <button type="button" className="text-zinc-500 hover:text-white" onClick={signOut}>
              Sign out
            </button>
            <span className="font-mono">{job ? jobLabel(job) : note || 'idle'}</span>
            <span className="flex items-center gap-1.5">
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${apiOk ? 'bg-emerald-400' : 'bg-zinc-600'}`} />
              {apiOk == null ? 'checking' : apiOk ? 'api' : 'offline'}
            </span>
          </div>
        </div>
      </header>

      <div className="border-b border-zinc-200 bg-white px-4 py-3">
        <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-400">
          Reconciliation / {view === 'saved' ? 'Saved comparisons' : 'Workspace'}
        </p>
        <div className="mt-1 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[18px] font-semibold tracking-tight text-zinc-950">{pageTitle}</h1>
            <p className="mt-0.5 text-[12px] text-zinc-500">{pageSubtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <DwsButton onClick={resetWorkspace}>New</DwsButton>
            {view === 'workspace' && run ? (
              <>
                <input
                  className="h-7 w-56 border border-zinc-300 bg-white px-2 text-[11px] outline-none focus:border-zinc-950"
                  value={saveName}
                  placeholder="Comparison name"
                  onChange={(event) => setSaveName(event.target.value)}
                />
                <DwsButton
                  variant="primary"
                  disabled={locked}
                  onClick={() =>
                    void runAction('save', async () => {
                      const named = await saveComparison(run.id, saveName.trim() || `${left?.name ?? 'Left'} vs ${right?.name ?? 'Right'}`)
                      setRun({ ...run, name: named.name, savedAt: named.savedAt })
                      setSaveName(named.name ?? saveName)
                      setNote(`Saved · ${named.name}`)
                      await refreshComparisons()
                    })
                  }
                >
                  {busy === 'save' ? 'Saving…' : run.savedAt ? 'Update save' : 'Save comparison'}
                </DwsButton>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {view === 'workspace' ? <Stepper step={step} /> : null}
      <ErrorMessage message={error} />

      {view === 'saved' ? (
        <SavedComparisons
          saved={saved}
          recent={recent}
          locked={locked}
          onOpen={(item) =>
            void runAction('load', async () => {
              const [nextRun, nextPlan, leftDataset, rightDataset] = await Promise.all([
                fetchReconRun(item.runId),
                fetchReconPlan(item.reconPlanId),
                fetchDataset(item.leftDatasetId),
                fetchDataset(item.rightDatasetId),
              ])
              const [nextLeftProfile, nextRightProfile, nextLeftRecords, nextRightRecords] = await Promise.all([
                fetchDatasetProfile(leftDataset.id),
                fetchDatasetProfile(rightDataset.id),
                fetchDatasetRecords(leftDataset.id, 12),
                fetchDatasetRecords(rightDataset.id, 12),
              ])
              setLeft(leftDataset)
              setRight(rightDataset)
              setLeftNotes(leftDataset.ingestionNotes ?? '')
              setRightNotes(rightDataset.ingestionNotes ?? '')
              setLeftRecordPath(leftDataset.recordPath ?? '')
              setRightRecordPath(rightDataset.recordPath ?? '')
              setComparisonNotes(nextPlan.userNotes ?? '')
              setLeftProfile(nextLeftProfile)
              setRightProfile(nextRightProfile)
              setLeftRecords(nextLeftRecords)
              setRightRecords(nextRightRecords)
              setPlan(nextPlan)
              setNeedsUserKey(false)
              setKeys(nextPlan.keyMappings.length ? nextPlan.keyMappings : [{ leftField: '', rightField: '' }])
              setFields(
                nextPlan.fieldMappings.length
                  ? nextPlan.fieldMappings.map((row) => ({ ...row, included: true }))
                  : [{ leftField: '', rightField: '', matchType: 'EXACT', included: true }],
              )
              setRun(nextRun)
              setSaveName(nextRun.name?.trim() || item.name || `${leftDataset.name} vs ${rightDataset.name}`)
              setFilter('ALL')
              await loadResults(nextRun.id, 'ALL', 0)
              setView('workspace')
              setNote(`Opened · ${nextRun.name || nextRun.id}`)
            })
          }
        />
      ) : (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2">
            <ReconUpload
              title="Left source"
              dataset={left}
              profile={leftProfile}
              records={leftRecords}
              notes={leftNotes}
              recordPath={leftRecordPath}
              busy={busy === 'upload-left'}
              disabled={locked}
              onNotes={setLeftNotes}
              onRecordPath={setLeftRecordPath}
              onFile={(file) => void onUpload('left', file)}
            />
            <ReconUpload
              title="Right source"
              dataset={right}
              profile={rightProfile}
              records={rightRecords}
              notes={rightNotes}
              recordPath={rightRecordPath}
              busy={busy === 'upload-right'}
              disabled={locked}
              onNotes={setRightNotes}
              onRecordPath={setRightRecordPath}
              onFile={(file) => void onUpload('right', file)}
            />
          </div>

          <section className="border-t border-zinc-200 bg-white px-4 py-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-[13px] font-semibold text-zinc-950">
                  Suggested mapping
                  {plan ? (
                    <span className="ml-2 text-[11px] font-normal uppercase tracking-wide text-zinc-500">
                      {plan.status === 'DRAFT' ? 'review' : plan.status}
                      {plan.overallConfidence != null ? ` · ${pct(plan.overallConfidence)}` : ''}
                    </span>
                  ) : null}
                </h2>
                <p className="text-[11px] text-zinc-500">
                  If the LLM cannot pick a key, you will be asked to select a common field from each dataset.
                </p>
              </div>
              <div className="flex gap-1.5">
                <DwsButton disabled={locked || !left || !right} onClick={() => void onDiscover()}>
                  {busy === 'discover' ? 'Suggesting…' : 'Suggest mapping'}
                </DwsButton>
                <DwsButton
                  disabled={locked || !left || !right || !hasKey}
                  onClick={() =>
                    void runAction('approve', async () => {
                      setNote('Saving plan…')
                      const savedPlan = await persistPlan(true)
                      setNote(`Plan ${savedPlan.id} approved`)
                    })
                  }
                >
                  {busy === 'approve' ? 'Saving…' : 'Save mapping'}
                </DwsButton>
                <DwsButton variant="primary" disabled={locked || !left || !right || !hasKey} onClick={() => void onRun()}>
                  {busy === 'run' ? 'Running…' : 'Run recon'}
                </DwsButton>
              </div>
            </div>
            <label className="mb-3 block">
              <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-400">Comparison notes for the LLM</span>
              <textarea
                className="h-16 w-full resize-y border border-zinc-300 bg-white px-2 py-1.5 text-[12px] outline-none focus:border-zinc-950"
                placeholder="Example: ignore header/single-entry fields. Each file has tradeList and securityList — compare only tradeList."
                value={comparisonNotes}
                disabled={locked}
                onChange={(event) => setComparisonNotes(event.target.value)}
              />
            </label>
            {needsUserKey && !hasKey ? (
              <MissingKeyPrompt
                leftCols={leftCols}
                rightCols={rightCols}
                suggestions={keySuggestions}
                disabled={locked}
                onApply={(leftField, rightField) => {
                  const nextKeys = [{ leftField, rightField }]
                  setKeys(nextKeys)
                  setFields((rows) => withoutKeyFields(rows, nextKeys))
                  setNeedsUserKey(false)
                }}
              />
            ) : plan?.warnings ? (
              <p className="mb-2 border border-amber-200 bg-amber-50 px-2 py-1 text-[11px] text-amber-900">{plan.warnings}</p>
            ) : null}
            {!left || !right ? (
              <p className="text-[11px] text-zinc-500">Upload both files, then set a match key or suggest a mapping.</p>
            ) : (
              <ReconMappingTable
                keys={keys}
                fields={fields}
                leftCols={leftCols}
                rightCols={rightCols}
                leftProfile={leftProfile}
                rightProfile={rightProfile}
                disabled={locked}
                onKeys={setKeys}
                onFields={setFields}
              />
            )}
          </section>

          <section className="border-t border-zinc-200 px-4 py-3">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-[13px] font-semibold text-zinc-950">
                Break report
                {run ? (
                  <span className="ml-2 text-[11px] font-normal uppercase tracking-wide text-zinc-500">{run.status}</span>
                ) : null}
              </h2>
              <ReconResultSummary run={run} />
            </div>
            {run ? (
              <ReconResultGrid
                rows={results}
                filter={filter}
                selectedId={selectedId}
                resultTotal={resultTotal}
                page={page}
                locked={locked}
                onFilter={(next) => {
                  setFilter(next)
                  void runAction('results', async () => {
                    await loadResults(run.id, next, 0)
                  })
                }}
                onSelect={setSelectedId}
                onPage={(delta) => {
                  const next = Math.max(0, page + delta)
                  void runAction('results', async () => {
                    await loadResults(run.id, filter, next)
                  })
                }}
              />
            ) : null}
          </section>
        </>
      )}
    </div>
  )
}

function Stepper({ step }: { step: number }) {
  const items = ['Upload', 'Suggest', 'Review', 'Results']
  return (
    <nav className="flex items-center border-b border-zinc-200 bg-white px-6 py-3" aria-label="Progress">
      {items.map((label, index) => {
        const n = index + 1
        const done = step > n
        const current = step === n
        return (
          <div key={label} className="flex items-center">
            {index > 0 ? (
              <div className={`mx-3 h-px w-10 ${done || current ? 'bg-emerald-400' : 'bg-zinc-200'}`} aria-hidden />
            ) : null}
            <div className="flex items-center gap-2">
              <span
                className={
                  done
                    ? 'flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-white'
                    : current
                      ? 'flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-500'
                      : 'flex h-5 w-5 items-center justify-center rounded-full bg-zinc-50 text-[10px] text-zinc-400 ring-1 ring-zinc-200'
                }
              >
                {done ? '✓' : n}
              </span>
              <span className={`text-[12px] ${done || current ? 'text-zinc-900' : 'text-zinc-400'}`}>{label}</span>
            </div>
          </div>
        )
      })}
    </nav>
  )
}

function EmailGate({ onSubmit }: { onSubmit: (email: string) => void }) {
  const [value, setValue] = useState('')
  const [message, setMessage] = useState('')
  return (
    <div className="flex min-h-full items-center justify-center bg-zinc-50 px-4">
      <form
        className="w-full max-w-md border border-zinc-200 bg-white p-6 shadow-sm"
        onSubmit={(event) => {
          event.preventDefault()
          if (!isValidEmail(value)) {
            setMessage('Enter your company email, for example name@company.com')
            return
          }
          onSubmit(value)
        }}
      >
        <p className="text-[10px] uppercase tracking-[0.16em] text-zinc-400">Global Recon</p>
        <h1 className="mt-1 text-[18px] font-semibold tracking-tight text-zinc-950">Sign in with your email</h1>
        <p className="mt-1 text-[12px] text-zinc-500">
          Every upload, mapping, and run is stored against this email. You will only see your own reconciliations.
        </p>
        <label className="mt-4 block">
          <span className="mb-1 block text-[10px] uppercase tracking-wide text-zinc-400">Company email</span>
          <input
            type="email"
            autoComplete="email"
            autoFocus
            className="h-9 w-full border border-zinc-300 px-2 text-[13px] outline-none focus:border-zinc-950"
            placeholder="you@company.com"
            value={value}
            onChange={(event) => {
              setValue(event.target.value)
              setMessage('')
            }}
          />
        </label>
        {message ? <p className="mt-2 text-[12px] text-rose-700">{message}</p> : null}
        <button type="submit" className="mt-4 h-9 w-full bg-zinc-950 text-[12px] font-medium uppercase tracking-wide text-white">
          Continue
        </button>
      </form>
    </div>
  )
}

function SavedComparisons({
  saved,
  recent,
  locked,
  onOpen,
}: {
  saved: ComparisonSummary[]
  recent: ComparisonSummary[]
  locked: boolean
  onOpen: (item: ComparisonSummary) => void
}) {
  return (
    <div className="px-4 py-4">
      <ComparisonTable heading="Named" empty="No saved comparisons yet. Run a recon in Workspace, then Save comparison." rows={saved} locked={locked} onOpen={onOpen} />
      <div className="mt-6">
        <ComparisonTable heading="Recent unsaved" empty="Completed runs appear here until you save them." rows={recent} locked={locked} onOpen={onOpen} />
      </div>
    </div>
  )
}

function ComparisonTable({
  heading,
  empty,
  rows,
  locked,
  onOpen,
}: {
  heading: string
  empty: string
  rows: ComparisonSummary[]
  locked: boolean
  onOpen: (item: ComparisonSummary) => void
}) {
  return (
    <section>
      <h2 className="mb-2 text-[13px] font-semibold text-zinc-950">{heading}</h2>
      <div className="overflow-x-auto border border-zinc-200 bg-white">
        <table className="w-full text-left text-[12px]">
          <thead className="bg-zinc-50 text-[10px] uppercase tracking-wider text-zinc-500">
            <tr>
              <th className="px-3 py-2">Name</th>
              <th className="px-3 py-2">Sources</th>
              <th className="px-3 py-2">Matched</th>
              <th className="px-3 py-2">Breaks</th>
              <th className="px-3 py-2">When</th>
              <th className="px-3 py-2" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-3 py-4 text-zinc-500">
                  {empty}
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.runId} className="border-t border-zinc-100">
                  <td className="px-3 py-2 font-medium text-zinc-900">{row.name || row.runId}</td>
                  <td className="px-3 py-2 text-zinc-600">
                    {row.leftDatasetName} <span className="text-zinc-400">vs</span> {row.rightDatasetName}
                  </td>
                  <td className="px-3 py-2 font-mono text-emerald-700">{row.matchedCount}</td>
                  <td className="px-3 py-2 font-mono text-rose-700">{row.breakCount}</td>
                  <td className="px-3 py-2 font-mono text-zinc-500">{formatWhen(row.savedAt || row.completedAt || row.startedAt)}</td>
                  <td className="px-3 py-2 text-right">
                    <DwsButton disabled={locked} onClick={() => onOpen(row)}>
                      Open
                    </DwsButton>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
