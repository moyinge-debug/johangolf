import { useMemo, useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock3, MapPin, Plus, Trash2 } from 'lucide-react'
import { Field, Modal } from '../../components/Modal'
import { categoryLabels } from '../../data/defaults'
import { dateForDay, formatDate, weekdays, weekLabel } from '../../lib/dates'
import { newId } from '../../lib/id'
import { copyActivity, db } from '../../storage/db'
import type { PlanActivity, PlanTemplate, TrainingCategory } from '../../types'

const categoryOrder: TrainingCategory[] = ['organized', 'morning', 'practice', 'strength']

type TrainingPageProps = {
  onLog: (activity?: PlanActivity, date?: string) => void
}

export function TrainingPage({ onLog }: TrainingPageProps) {
  const [weekOffset, setWeekOffset] = useState(0)
  const [editing, setEditing] = useState<PlanActivity | 'new' | null>(null)
  const [seasonName, setSeasonName] = useState<string | null>(null)
  const plans = useLiveQuery(() => db.plans.toArray(), [])
  const settings = useLiveQuery(() => db.settings.get('profile'), [])
  const completions = useLiveQuery(
    () => db.completions.where('date').between(dateForDay(0, weekOffset), dateForDay(6, weekOffset), true, true).toArray(),
    [weekOffset],
  )
  const logs = useLiveQuery(
    () => db.logs.where('date').between(dateForDay(0, weekOffset), dateForDay(6, weekOffset), true, true).toArray(),
    [weekOffset],
  )
  const testResults = useLiveQuery(
    () => db.testResults.where('date').between(dateForDay(0, weekOffset), dateForDay(6, weekOffset), true, true).toArray(),
    [weekOffset],
  )
  const tests = useLiveQuery(() => db.tests.toArray(), [])
  const tournaments = useLiveQuery(
    () => db.tournaments.where('date').between(dateForDay(0, weekOffset), dateForDay(6, weekOffset), true, true).toArray(),
    [weekOffset],
  )
  const rounds = useLiveQuery(
    () => db.rounds.where('date').between(dateForDay(0, weekOffset), dateForDay(6, weekOffset), true, true).toArray(),
    [weekOffset],
  )

  const activePlan = plans?.find((plan) => plan.id === settings?.activePlanId) ?? plans?.[0]
  const completedIds = new Set([
    ...(completions ?? []).map((completion) => `${completion.date}:${completion.activityId}`),
    ...(logs ?? []).filter((log) => log.activityId).map((log) => `${log.date}:${log.activityId}`),
  ])
  const plannedCount = activePlan?.activities.length ?? 0
  const doneCount = activePlan?.activities.reduce((count, activity) =>
    count + (completedIds.has(`${dateForDay(activity.day, weekOffset)}:${activity.id}`) ? 1 : 0), 0,
  ) ?? 0

  async function switchPlan(id: string) {
    await db.settings.update('profile', { activePlanId: id })
  }

  async function toggleCompletion(activity: PlanActivity, date: string) {
    const key = `${date}:${activity.id}`
    if (completedIds.has(key)) {
      await db.completions.delete(key)
      const associatedLog = await db.logs.where({ activityId: activity.id, date }).first()
      if (associatedLog) await db.logs.update(associatedLog.id, { activityId: undefined })
    } else {
      await db.completions.put({ id: key, activityId: activity.id, date })
    }
  }

  async function saveActivity(activity: PlanActivity) {
    if (!activePlan) return
    const activities = editing === 'new'
      ? [...activePlan.activities, activity]
      : activePlan.activities.map((item) => item.id === activity.id ? activity : item)
    await db.plans.update(activePlan.id, { activities })
    setEditing(null)
  }

  async function removeActivity(activity: PlanActivity) {
    if (!activePlan || !window.confirm(`Fjerne «${activity.title}» fra ukeplanen?`)) return
    await db.plans.update(activePlan.id, {
      activities: activePlan.activities.filter((item) => item.id !== activity.id),
    })
    await db.completions.where('activityId').equals(activity.id).delete()
    const linkedLogs = await db.logs.where('activityId').equals(activity.id).toArray()
    await Promise.all(linkedLogs.map((log) => db.logs.update(log.id, { activityId: undefined })))
    setEditing(null)
  }

  async function createSeason(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!seasonName?.trim() || !activePlan) return
    const plan: PlanTemplate = {
      id: newId(),
      name: seasonName.trim(),
      activities: activePlan.activities.map(copyActivity),
    }
    await db.plans.add(plan)
    await switchPlan(plan.id)
    setSeasonName(null)
  }

  const weekActivities = useMemo(() => activePlan?.activities ?? [], [activePlan])

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Planlegg uka di</p>
          <h1>Ukeplan</h1>
          <p className="muted">En plan som kan tilpasses etter dagsform og sesong.</p>
        </div>
        <div className="heading-actions">
          <select
            className="select season-select"
            aria-label="Velg sesongplan"
            value={activePlan?.id ?? ''}
            onChange={(event) => void switchPlan(event.target.value)}
          >
            {plans?.map((plan) => <option key={plan.id} value={plan.id}>{plan.name}</option>)}
          </select>
          <button className="button button-quiet" onClick={() => setSeasonName('')}>
            <Plus size={16} /> Ny sesong
          </button>
          <button className="button button-primary" onClick={() => setEditing('new')}>
            <Plus size={16} /> Ny økt
          </button>
        </div>
      </div>

      <div className="week-toolbar">
        <div className="week-switch">
          <button className="icon-button" aria-label="Forrige uke" onClick={() => setWeekOffset((offset) => offset - 1)}><ArrowLeft size={18} /></button>
          <strong>{weekOffset === 0 ? 'Denne uka' : weekOffset === 1 ? 'Neste uke' : weekLabel(weekOffset)}</strong>
          <button className="icon-button" aria-label="Neste uke" onClick={() => setWeekOffset((offset) => offset + 1)}><ArrowRight size={18} /></button>
          <span className="muted">{weekLabel(weekOffset)}</span>
        </div>
        <div className="completion-label">{doneCount} av {plannedCount} økter gjennomført</div>
      </div>

      <div className="week-grid">
        {weekdays.map((day, dayIndex) => {
          const date = dateForDay(dayIndex, weekOffset)
          const activities = weekActivities
            .filter((activity) => activity.day === dayIndex)
            .sort((a, b) => categoryOrder.indexOf(a.category) - categoryOrder.indexOf(b.category))
          const automaticActivities = [
            ...(testResults ?? [])
              .filter((result) => result.date === date)
              .map((result) => ({
                id: `test-${result.id}`,
                title: tests?.find((test) => test.id === result.testId)?.name ?? 'Utført test',
                details: 'Test gjennomført',
                kind: 'completed' as const,
              })),
            ...(tournaments ?? [])
              .filter((tournament) => tournament.date === date)
              .map((tournament) => ({
                id: `tournament-${tournament.id}`,
                title: tournament.name,
                details: tournament.status === 'Fullført' ? 'Turnering fullført' : `Turnering · ${tournament.status}`,
                kind: tournament.status === 'Fullført' ? 'completed' as const : 'planned' as const,
              })),
            ...(rounds ?? [])
              .filter((round) => round.date === date)
              .map((round) => ({
                id: `round-${round.id}`,
                title: round.course,
                details: `Runde · ${round.score}${round.par ? ` slag (${round.score - round.par >= 0 ? '+' : ''}${round.score - round.par} mot par)` : ''}`,
                kind: 'completed' as const,
              })),
          ]
          return (
            <article className="day-column" key={day}>
              <div className="day-heading">
                <h2>{day}</h2>
                <span>{formatDate(date)}</span>
              </div>
              <div className="day-activities">
                {activities.map((activity) => {
                  const done = completedIds.has(`${date}:${activity.id}`)
                  return (
                    <div className={`activity-card category-${activity.category} ${done ? 'is-complete' : ''}`} key={activity.id}>
                      <button
                        className={`complete-button ${done ? 'checked' : ''}`}
                        aria-label={done ? `Marker ${activity.title} som ikke gjennomført` : `Marker ${activity.title} som gjennomført`}
                        onClick={() => void toggleCompletion(activity, date)}
                      >
                        {done && <Check size={14} />}
                      </button>
                      <button className="activity-main" onClick={() => setEditing(activity)}>
                        <span className="category-name">{categoryLabels[activity.category]}</span>
                        <strong>{activity.title}</strong>
                        {activity.details && <span className="activity-details">{activity.details}</span>}
                        {(activity.time || activity.location) && (
                          <span className="activity-meta">
                            {activity.time && <span><Clock3 size={13} />{activity.time}</span>}
                            {activity.location && <span><MapPin size={13} />{activity.location}</span>}
                          </span>
                        )}
                      </button>
                      <button className="log-activity" title="Loggfør økt" aria-label={`Loggfør ${activity.title}`} onClick={() => onLog(activity, date)}>
                        <Plus size={15} />
                      </button>
                      <button
                        className="remove-activity"
                        title="Fjern økt"
                        aria-label={`Fjern ${activity.title} fra ukeplanen`}
                        onClick={() => void removeActivity(activity)}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )
                })}
                {automaticActivities.map((activity) => (
                  <div className={`activity-card automatic-activity ${activity.kind}`} key={activity.id}>
                    <span className="automatic-marker">{activity.kind === 'completed' ? <Check size={14} /> : <CalendarDays size={14} />}</span>
                    <div className="activity-main">
                      <span className="category-name">{activity.kind === 'completed' ? 'Utført aktivitet' : 'Planlagt aktivitet'}</span>
                      <strong>{activity.title}</strong>
                      <span className="activity-details">{activity.details}</span>
                    </div>
                  </div>
                ))}
                {activities.length === 0 && automaticActivities.length === 0 && <p className="day-empty">Hviledag eller fri planlegging.</p>}
              </div>
            </article>
          )
        })}
      </div>

      <div className="legend-row">
        {categoryOrder.map((category) => <span key={category}><i className={`legend-dot category-${category}`} />{categoryLabels[category]}</span>)}
      </div>

      {editing !== null && activePlan && (
        <ActivityEditor
          activity={editing === 'new' ? undefined : editing}
          onClose={() => setEditing(null)}
          onSave={(activity) => void saveActivity(activity)}
          onDelete={editing === 'new' ? undefined : () => void removeActivity(editing)}
        />
      )}
      {seasonName !== null && (
        <Modal title="Opprett sesongplan" onClose={() => setSeasonName(null)} onSubmit={(event) => void createSeason(event)}>
          <Field label="Navn på sesong">
            <input autoFocus required value={seasonName} onChange={(event) => setSeasonName(event.target.value)} placeholder="For eksempel Turneringssesong" />
          </Field>
          <p className="form-hint">Planen opprettes som en kopi av «{activePlan?.name}», slik at du kan tilpasse den uten å endre originalen.</p>
        </Modal>
      )}
    </section>
  )
}

function ActivityEditor({
  activity,
  onClose,
  onSave,
  onDelete,
}: {
  activity?: PlanActivity
  onClose: () => void
  onSave: (activity: PlanActivity) => void
  onDelete?: () => void
}) {
  const [day, setDay] = useState(activity?.day ?? 0)
  const [category, setCategory] = useState<TrainingCategory>(activity?.category ?? 'practice')
  const [title, setTitle] = useState(activity?.title ?? '')
  const [time, setTime] = useState(activity?.time ?? '')
  const [location, setLocation] = useState(activity?.location ?? '')
  const [details, setDetails] = useState(activity?.details ?? '')

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSave({
      id: activity?.id ?? newId(),
      day,
      category,
      title: title.trim(),
      time: time.trim() || undefined,
      location: location.trim() || undefined,
      details: details.trim() || undefined,
    })
  }

  return (
    <Modal
      title={activity ? 'Rediger økt' : 'Legg til økt'}
      onClose={onClose}
      onSubmit={submit}
      extraActions={onDelete && <button type="button" className="button button-danger" onClick={onDelete}><Trash2 size={15} /> Fjern økt</button>}
    >
      <div className="form-grid">
        <Field label="Dag">
          <select value={day} onChange={(event) => setDay(Number(event.target.value))}>
            {weekdays.map((weekday, index) => <option key={weekday} value={index}>{weekday}</option>)}
          </select>
        </Field>
        <Field label="Kategori">
          <select value={category} onChange={(event) => setCategory(event.target.value as TrainingCategory)}>
            {Object.entries(categoryLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </Field>
        <Field label="Økt" className="field-full"><input autoFocus required value={title} onChange={(event) => setTitle(event.target.value)} /></Field>
        <Field label="Tidspunkt"><input value={time} onChange={(event) => setTime(event.target.value)} placeholder="17:30–19:00" /></Field>
        <Field label="Sted"><input value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Bjaavann" /></Field>
        <Field label="Beskrivelse" className="field-full"><textarea rows={3} value={details} onChange={(event) => setDetails(event.target.value)} /></Field>
      </div>
    </Modal>
  )
}

