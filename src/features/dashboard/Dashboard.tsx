import { useLiveQuery } from 'dexie-react-hooks'
import { ArrowRight, CalendarDays, CheckCircle2, Clock3, MapPin, Plus, Sparkles, Target, Trophy } from 'lucide-react'
import { categoryLabels } from '../../data/defaults'
import { dateForDay, formatDate, weekdays } from '../../lib/dates'
import { bestResult, roundAverages } from '../../lib/statistics'
import { db } from '../../storage/db'
import type { PlanActivity } from '../../types'

export function Dashboard({
  onNavigate,
  onLog,
}: {
  onNavigate: (page: 'training' | 'tournaments') => void
  onLog: (activity?: PlanActivity, date?: string) => void
}) {
  const plans = useLiveQuery(() => db.plans.toArray(), [])
  const settings = useLiveQuery(() => db.settings.get('profile'), [])
  const logs = useLiveQuery(() => db.logs.toArray(), [])
  const completions = useLiveQuery(() => db.completions.toArray(), [])
  const tests = useLiveQuery(() => db.tests.toArray(), [])
  const results = useLiveQuery(() => db.testResults.toArray(), [])
  const tournaments = useLiveQuery(() => db.tournaments.toArray(), [])
  const rounds = useLiveQuery(() => db.rounds.toArray(), [])

  const today = new Date()
  const todayDate = dateForDay((today.getDay() + 6) % 7)
  const dayIndex = (today.getDay() + 6) % 7
  const todayName = weekdays[dayIndex]
  const plan = plans?.find((item) => item.id === settings?.activePlanId) ?? plans?.[0]
  const todayActivities = plan?.activities.filter((activity) => activity.day === dayIndex) ?? []
  const currentWeek = Array.from({ length: 7 }, (_, index) => dateForDay(index))
  const planned = plan?.activities.length ?? 0
  const done = plan?.activities.filter((activity) =>
    completions?.some((completion) => completion.activityId === activity.id && currentWeek.includes(completion.date))
    || logs?.some((log) => log.activityId === activity.id && currentWeek.includes(log.date)),
  ).length ?? 0
  const upcoming = tournaments?.filter((item) => item.date >= dateForDay(dayIndex)).sort((a, b) => a.date.localeCompare(b.date))[0]
  const latestResult = results?.slice().sort((a, b) => b.date.localeCompare(a.date))[0]
  const latestTest = tests?.find((test) => test.id === latestResult?.testId)
  const testField = latestTest?.fields[0]
  const pb = latestTest && testField && results ? bestResult(results, latestTest, testField.id) : undefined
  const driverTest = tests?.find((test) => test.id === 'driver')
  const driverRecords = driverTest?.fields.map((field) => ({
    field,
    result: results ? bestResult(results, driverTest, field.id) : undefined,
  })) ?? []
  const averages = roundAverages(rounds ?? [])

  return (
    <section className="page-section dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <p className="eyebrow">{new Intl.DateTimeFormat('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' }).format(today)}</p>
          <h1>Hei Johan! <span className="wave">👋</span></h1>
          <p>Små steg, gode økter og mye spilleglede.</p>
        </div>
        <button className="button button-primary" onClick={() => onLog(undefined, todayDate)}><Plus size={16} /> Loggfør økt</button>
      </div>

      <div className="dashboard-stats">
        <div className="stat-card stat-progress">
          <div className="stat-icon"><CheckCircle2 size={18} /></div>
          <div><span>Ukas økter</span><strong>{done}<small> / {planned}</small></strong></div>
          <div className="progress-track"><span style={{ width: `${planned ? Math.min((done / planned) * 100, 100) : 0}%` }} /></div>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Target size={18} /></div>
          <div><span>Snittscore</span><strong>{averages.score?.toFixed(1) ?? '–'}</strong></div>
          <small className="stat-caption">{rounds?.length ? `Basert på ${rounds.length} runder` : 'Loggfør første runde'}</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Trophy size={18} /></div>
          <div><span>Siste testrunde</span><strong className="stat-small">{latestTest?.name ?? '–'}</strong></div>
          <small className="stat-caption">{latestResult && testField ? `${latestResult.values[testField.id]} ${testField.unit} · ${formatDate(latestResult.date)}` : 'Legg inn et testresultat'}</small>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><Sparkles size={18} /></div>
          <div><span>Personlig rekord</span><strong className="stat-small">{pb && testField ? `${pb.values[testField.id]} ${testField.unit}` : '–'}</strong></div>
          <small className="stat-caption">{latestTest?.name ?? 'Dine beste resultater'}</small>
        </div>
      </div>

      {driverTest && (
        <section className="panel driver-records">
          <div className="panel-title"><Trophy size={18} /><h2>Personlige rekorder · Driver</h2></div>
          <div className="driver-record-grid">
            {driverRecords.map(({ field, result }) => (
              <div className="driver-record" key={field.id}>
                <span>{field.label}</span>
                <strong>{result ? `${result.values[field.id]} ${field.unit}` : '–'}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      <div className="dashboard-grid">
        <section className="panel today-panel">
          <div className="panel-heading">
            <div className="panel-title"><CalendarDays size={18} /><h2>{todayName} · Dagens plan</h2></div>
            <button className="text-button" onClick={() => onNavigate('training')}>Se ukeplan <ArrowRight size={14} /></button>
          </div>
          {todayActivities.length ? (
            <div className="today-list">
              {todayActivities.map((activity) => {
                const doneActivity = completions?.some((item) => item.activityId === activity.id && item.date === todayDate)
                  || logs?.some((item) => item.activityId === activity.id && item.date === todayDate)
                return (
                  <div className={`today-activity category-${activity.category}`} key={activity.id}>
                    <span className="today-dot" />
                    <div className="today-activity-info">
                      <strong>{activity.title}</strong>
                      <small>{categoryLabels[activity.category]}</small>
                    </div>
                    <span className="today-time">{activity.time ?? (activity.details?.split('·')[0] ?? '')}</span>
                    {doneActivity
                      ? <span className="done-tag"><CheckCircle2 size={14} /> Ferdig</span>
                      : <button className="icon-button" title="Loggfør økt" onClick={() => onLog(activity, todayDate)}><Plus size={16} /></button>}
                  </div>
                )
              })}
            </div>
          ) : <p className="empty-inline">Ingen planlagte økter i dag. En fin dag for hvile eller litt lek.</p>}
        </section>

        <section className="panel next-event-panel">
          <div className="panel-title"><Trophy size={18} /><h2>Neste turnering</h2></div>
          {upcoming ? (
            <div className="next-event">
              <span className="event-date">{formatDate(upcoming.date)}</span>
              <h3>{upcoming.name}</h3>
              <p>{upcoming.format || 'Golfturnering'}{upcoming.location ? ` · ${upcoming.location}` : ''}</p>
              {upcoming.location && <span className="event-location"><MapPin size={14} />{upcoming.location}</span>}
              <button className="text-button" onClick={() => onNavigate('tournaments')}>Se kalender <ArrowRight size={14} /></button>
            </div>
          ) : (
            <div className="event-empty"><p>Ingen turnering lagt inn ennå.</p><button className="button button-small button-outline" onClick={() => onNavigate('tournaments')}>Legg til turnering</button></div>
          )}
        </section>

        <section className="panel week-panel">
          <div className="panel-heading">
            <div className="panel-title"><Clock3 size={18} /><h2>Uka i korte trekk</h2></div>
            <span className="muted">{done} / {planned} økter</span>
          </div>
          <div className="week-overview">
            {weekdays.map((day, index) => {
              const date = currentWeek[index]
              const dayActivities = plan?.activities.filter((activity) => activity.day === index) ?? []
              const count = dayActivities.filter((activity) =>
                completions?.some((item) => item.activityId === activity.id && item.date === date)
                || logs?.some((item) => item.activityId === activity.id && item.date === date),
              ).length
              return (
                <button className={`week-day ${index === dayIndex ? 'today' : ''}`} key={day} onClick={() => onNavigate('training')}>
                  <span>{day.slice(0, 2)}</span>
                  <i className={count === dayActivities.length && dayActivities.length ? 'day-done' : ''}>{count || dayActivities.length}</i>
                </button>
              )
            })}
          </div>
        </section>

        <section className="panel recent-panel">
          <div className="panel-heading">
            <div className="panel-title"><Target size={18} /><h2>Siste økter</h2></div>
          </div>
          {logs?.length ? (
            <div className="recent-list">
              {logs.slice().sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4).map((log) => (
                <div className="recent-item" key={log.id}>
                  <span className={`recent-mark category-${log.category}`} />
                  <div><strong>{log.title}</strong><small>{formatDate(log.date)}{log.location ? ` · ${log.location}` : ''}</small></div>
                  {log.duration ? <span className="muted">{log.duration} min</span> : null}
                </div>
              ))}
            </div>
          ) : <p className="empty-inline">Øktene du logger vises her.</p>}
        </section>
      </div>
    </section>
  )
}
