import { useMemo, useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { BarChart3, Plus, Trophy } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { EmptyState } from '../../components/EmptyState'
import { Field, Modal } from '../../components/Modal'
import { dateKey, formatDate } from '../../lib/dates'
import { newId } from '../../lib/id'
import { bestResult } from '../../lib/statistics'
import { db } from '../../storage/db'
import type { TestCategory, TestDefinition, TestField, TestResult } from '../../types'

const categories: TestCategory[] = ['Putting', 'Chip & Putt', 'Wedge / Range', 'Fysisk']

export function TestsPage() {
  const [resultTest, setResultTest] = useState<TestDefinition | null>(null)
  const [editingResult, setEditingResult] = useState<TestResult | null>(null)
  const [editingTest, setEditingTest] = useState<TestDefinition | 'new' | null>(null)
  const [selected, setSelected] = useState('')
  const [selectedField, setSelectedField] = useState('')
  const [expandedTestId, setExpandedTestId] = useState<string | null>(null)
  const tests = useLiveQuery(() => db.tests.toArray(), [])
  const results = useLiveQuery(() => db.testResults.toArray(), [])

  const currentTest = tests?.find((test) => test.id === selected) ?? tests?.[0]
  const currentField = currentTest?.fields.find((field) => field.id === selectedField) ?? currentTest?.fields[0]
  const chartData = useMemo(() => {
    if (!currentTest || !currentField || !results) return []
    return results
      .filter((result) => result.testId === currentTest.id && Number.isFinite(result.values[currentField.id]))
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((result) => ({
        date: formatDate(result.date),
        value: result.values[currentField.id],
      }))
  }, [currentTest, currentField, results])

  async function saveResult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!resultTest) return
    const formData = new FormData(event.currentTarget)
    const values: Record<string, number> = {}
    for (const field of resultTest.fields) {
      const value = parseResultValue(formData.get(field.id))
      if (value === undefined) return
      values[field.id] = value
    }
    await db.testResults.add({
      id: newId(),
      testId: resultTest.id,
      date: String(formData.get('date')),
      values,
      notes: String(formData.get('notes') ?? '').trim() || undefined,
    })
    setResultTest(null)
  }

  async function updateResult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!editingResult) return
    const test = tests?.find((item) => item.id === editingResult.testId)
    if (!test) return
    const formData = new FormData(event.currentTarget)
    const values: Record<string, number> = {}
    for (const field of test.fields) {
      const value = parseResultValue(formData.get(field.id))
      if (value === undefined) return
      values[field.id] = value
    }
    await db.testResults.update(editingResult.id, {
      date: String(formData.get('date')),
      values,
      notes: String(formData.get('notes') ?? '').trim() || undefined,
    })
    setEditingResult(null)
  }

  async function removeResult(result: TestResult) {
    if (!window.confirm('Slette dette testresultatet?')) return
    await db.testResults.delete(result.id)
    setEditingResult(null)
  }

  async function saveTest(test: TestDefinition) {
    if (editingTest === 'new') await db.tests.add(test)
    else await db.tests.put(test)
    setEditingTest(null)
  }

  async function removeTest(test: TestDefinition) {
    if (!window.confirm(`Slette testen «${test.name}» og alle registrerte resultater?`)) return
    await db.transaction('rw', db.tests, db.testResults, async () => {
      await db.tests.delete(test.id)
      await db.testResults.where('testId').equals(test.id).delete()
    })
    if (expandedTestId === test.id) setExpandedTestId(null)
    if (selected === test.id) setSelected('')
    setEditingTest(null)
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Mål fremgangen</p>
          <h1>Tester</h1>
          <p className="muted">Registrer resultatene dine, finn personlig rekord og se utviklingen.</p>
        </div>
        <button className="button button-primary" onClick={() => setEditingTest('new')}><Plus size={16} /> Egen test</button>
      </div>

      <div className="test-overview">
        <div className="panel chart-panel">
          <div className="panel-heading">
            <div className="panel-title"><BarChart3 size={18} /><h2>Utvikling</h2></div>
            <div className="chart-selectors">
              <select aria-label="Velg test" value={currentTest?.id ?? ''} onChange={(event) => {
                setSelected(event.target.value)
                setSelectedField('')
              }}>
                {tests?.map((test) => <option key={test.id} value={test.id}>{test.name}</option>)}
              </select>
              {currentTest && currentTest.fields.length > 1 && (
                <select aria-label="Velg måling" value={currentField?.id ?? ''} onChange={(event) => setSelectedField(event.target.value)}>
                  {currentTest.fields.map((field) => <option key={field.id} value={field.id}>{field.label}</option>)}
                </select>
              )}
            </div>
          </div>
          {chartData.length > 1 ? (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: -18 }}>
                  <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9ece5" />
                  <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#858a80', fontSize: 11 }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fill: '#858a80', fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="value" name={currentField?.unit} stroke="#27664a" strokeWidth={3} dot={{ fill: '#27664a', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState>Registrer minst to resultater på samme test for å se utviklingsgrafen.</EmptyState>
          )}
        </div>

        <div className="panel pb-panel">
          <div className="panel-title"><Trophy size={18} /><h2>Personlige rekorder</h2></div>
          {tests && results && (
            <div className="pb-list">
              {tests.flatMap((test) => test.fields.map((field) => {
                const best = bestResult(results, test, field.id)
                if (!best) return null
                return (
                  <div className="pb-item" key={`${test.id}-${field.id}`}>
                    <span><strong>{test.name}</strong><small>{field.label}</small></span>
                    <b>{best.values[field.id]} <small>{field.unit}</small></b>
                  </div>
                )
              })).filter(Boolean).slice(0, 5)}
            </div>
          )}
        </div>
      </div>

      <div className="section-title-row">
        <div><h2>Testbibliotek</h2><p className="muted">Velg en test for å registrere resultat.</p></div>
      </div>
      <div className="test-categories">
        {categories.map((category) => {
          const categoryTests = (tests ?? []).filter((test) => test.category === category)
          if (!categoryTests.length) return null
          return (
            <section className="test-category" key={category}>
              <h3>{category}</h3>
              <div className="test-list">
                {categoryTests.map((test) => {
                  const testResults = (results ?? []).filter((result) => result.testId === test.id)
                  const latest = testResults.slice().sort((a, b) => b.date.localeCompare(a.date))[0]
                  const historyIsOpen = expandedTestId === test.id
                  return (
                    <article className="test-card" key={test.id}>
                      <div className="test-card-title">
                        <div>
                          <strong>{test.name}</strong>
                          {test.description && <small>{test.description}</small>}
                        </div>
                        <div className="test-card-actions">
                          <button className="text-button" onClick={() => setEditingTest(test)}>Rediger test</button>
                          <button className="text-button danger-text" onClick={() => void removeTest(test)}>Slett test</button>
                        </div>
                      </div>
                      <div className="test-card-bottom">
                        <span className="latest-result">
                          {latest ? <>Sist · {formatDate(latest.date)} · {test.fields.map((field) => `${latest.values[field.id] ?? '–'} ${field.unit}`).join(' / ')}</> : 'Ingen resultater ennå'}
                        </span>
                        <div className="test-card-actions">
                          <button
                            className="text-button"
                            aria-expanded={historyIsOpen}
                            onClick={() => {
                              setSelected(test.id)
                              setSelectedField('')
                              setExpandedTestId(historyIsOpen ? null : test.id)
                            }}
                          >
                            {historyIsOpen ? 'Skjul historikk' : `Historikk (${testResults.length})`}
                          </button>
                          <button className="button button-small button-outline" onClick={() => setResultTest(test)}><Plus size={14} /> Registrer</button>
                        </div>
                      </div>
                      {historyIsOpen && (
                        <div className="result-history-list">
                          {testResults.length ? testResults
                            .slice()
                            .sort((a, b) => b.date.localeCompare(a.date))
                            .map((result) => (
                              <div className="result-history-row" key={result.id}>
                                <div>
                                  <strong>{formatDate(result.date)}</strong>
                                  <span>{test.fields.map((field) => `${result.values[field.id] ?? '–'} ${field.unit}`).join(' / ')}</span>
                                  {result.notes && <small>{result.notes}</small>}
                                </div>
                                <div className="result-history-actions">
                                  <button className="text-button" onClick={() => setEditingResult(result)}>Rediger</button>
                                  <button className="text-button danger-text" onClick={() => void removeResult(result)}>Slett</button>
                                </div>
                              </div>
                            ))
                            : <p className="result-history-empty">Ingen historiske resultater ennå.</p>}
                        </div>
                      )}
                    </article>
                  )
                })}
              </div>
            </section>
          )
        })}
      </div>

      {resultTest && <ResultModal test={resultTest} onClose={() => setResultTest(null)} onSubmit={(event) => void saveResult(event)} />}
      {editingResult && (
        <ResultModal
          test={tests?.find((test) => test.id === editingResult.testId) ?? currentTest}
          result={editingResult}
          title="Rediger testresultat"
          submitLabel="Lagre endringer"
          onClose={() => setEditingResult(null)}
          onSubmit={(event) => void updateResult(event)}
          onDelete={() => void removeResult(editingResult)}
        />
      )}
      {editingTest !== null && (
        <TestEditor
          test={editingTest === 'new' ? undefined : editingTest}
          onClose={() => setEditingTest(null)}
          onSave={(test) => void saveTest(test)}
          onDelete={editingTest === 'new' ? undefined : () => void removeTest(editingTest)}
        />
      )}
    </section>
  )
}

function ResultModal({
  test,
  result,
  title,
  submitLabel,
  onClose,
  onSubmit,
  onDelete,
}: {
  test?: TestDefinition
  result?: TestResult
  title?: string
  submitLabel?: string
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
  onDelete?: () => void
}) {
  if (!test) return null
  return (
    <Modal
      title={title ?? `Registrer · ${test.name}`}
      onClose={onClose}
      onSubmit={onSubmit}
      submitLabel={submitLabel ?? 'Lagre'}
      extraActions={onDelete && <button type="button" className="button button-danger" onClick={onDelete}>Slett resultat</button>}
    >
      <div className="form-grid">
        <Field label="Dato" className="field-full"><input name="date" type="date" required defaultValue={result?.date ?? dateKey(new Date())} /></Field>
        {test.fields.map((field) => (
          <Field key={field.id} label={`${field.label} (${field.unit})`}>
            <SignedNumberInput name={field.id} defaultValue={result?.values[field.id]} />
          </Field>
        ))}
        <Field label="Notater" className="field-full"><textarea name="notes" rows={2} placeholder="Hvordan gikk testen?" defaultValue={result?.notes ?? ''} /></Field>
      </div>
    </Modal>
  )
}

function SignedNumberInput({ name, defaultValue }: { name: string; defaultValue?: number }) {
  const [value, setValue] = useState(defaultValue === undefined ? '' : String(defaultValue))

  function toggleSign() {
    setValue((current) => current.startsWith('-') ? current.slice(1) : `-${current}`)
  }

  return (
    <div className="signed-number-input">
      <input
        name={name}
        type="text"
        inputMode="decimal"
        pattern="[-+]?(\\d+([,.]\\d*)?|[,.]\\d+)"
        required
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
      <button type="button" className="button button-outline" aria-label="Bytt fortegn" onClick={toggleSign}>+/-</button>
    </div>
  )
}

function parseResultValue(value: FormDataEntryValue | null) {
  const normalized = String(value ?? '').trim().replace(',', '.')
  if (!normalized) return undefined
  const parsed = Number(normalized)
  return Number.isFinite(parsed) ? parsed : undefined
}

function TestEditor({
  test,
  onClose,
  onSave,
  onDelete,
}: {
  test?: TestDefinition
  onClose: () => void
  onSave: (test: TestDefinition) => void
  onDelete?: () => void
}) {
  const [name, setName] = useState(test?.name ?? '')
  const [category, setCategory] = useState<TestCategory>(test?.category ?? 'Putting')
  const [fields, setFields] = useState<TestField[]>(test?.fields ?? [
    { id: `result-${newId()}`, label: 'Resultat', unit: 'slag', direction: 'lower' },
  ])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({
      id: test?.id ?? newId(),
      category,
      name: name.trim(),
      fields: fields.map((field) => ({ ...field, label: field.label.trim(), unit: field.unit.trim() })),
    })
  }

  return (
    <Modal
      title={test ? 'Rediger test' : 'Legg til egen test'}
      onClose={onClose}
      onSubmit={submit}
      extraActions={onDelete && <button type="button" className="button button-danger" onClick={onDelete}>Slett test</button>}
    >
      <div className="form-grid">
        <Field label="Testnavn" className="field-full"><input autoFocus required value={name} onChange={(event) => setName(event.target.value)} /></Field>
        <Field label="Kategori">
          <select value={category} onChange={(event) => setCategory(event.target.value as TestCategory)}>
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </Field>
        <div className="field field-full">
          <span>Målinger</span>
          <div className="custom-fields">
            {fields.map((field, index) => (
              <div className="custom-field-row" key={field.id}>
                <input aria-label={`Navn på måling ${index + 1}`} required value={field.label} onChange={(event) => setFields((current) => current.map((item) => item.id === field.id ? { ...item, label: event.target.value } : item))} />
                <input aria-label={`Enhet for måling ${index + 1}`} required value={field.unit} onChange={(event) => setFields((current) => current.map((item) => item.id === field.id ? { ...item, unit: event.target.value } : item))} />
                <select aria-label={`Rekordretning for måling ${index + 1}`} value={field.direction} onChange={(event) => setFields((current) => current.map((item) => item.id === field.id ? { ...item, direction: event.target.value as TestField['direction'] } : item))}>
                  <option value="lower">Lavest er best</option>
                  <option value="higher">Høyest er best</option>
                  <option value="neutral">Ingen PB</option>
                </select>
                {fields.length > 1 && <button type="button" className="icon-button" aria-label="Fjern måling" onClick={() => setFields((current) => current.filter((item) => item.id !== field.id))}>×</button>}
              </div>
            ))}
            <button type="button" className="text-button add-field-button" onClick={() => setFields((current) => [...current, {
              id: `result-${newId()}`,
              label: `Måling ${current.length + 1}`,
              unit: 'slag',
              direction: 'lower',
            }])}><Plus size={14} /> Legg til måling</button>
          </div>
        </div>
      </div>
    </Modal>
  )
}
