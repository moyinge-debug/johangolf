import { lazy, Suspense, useEffect, useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import {
  Activity,
  BarChart3,
  BookOpen,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  Download,
  Home,
  Menu,
  Plus,
  Settings,
  Share,
  Smartphone,
  Trophy,
  X,
} from 'lucide-react'
import { Field, Modal } from './components/Modal'
import { dateKey } from './lib/dates'
import { newId } from './lib/id'
import { db, exportData, initializeDatabase } from './storage/db'
import type { PlanActivity, TrainingCategory } from './types'

type PageId = 'dashboard' | 'training' | 'tests' | 'learning' | 'tournaments' | 'statistics'
type LogDraft = { activity?: PlanActivity; date?: string }

const navigation: { id: PageId; label: string; icon: typeof Home }[] = [
  { id: 'dashboard', label: 'Oversikt', icon: Home },
  { id: 'training', label: 'Ukeplan', icon: CalendarDays },
  { id: 'tests', label: 'Tester', icon: ClipboardCheck },
  { id: 'learning', label: 'Læring', icon: BookOpen },
  { id: 'tournaments', label: 'Turneringer', icon: Trophy },
  { id: 'statistics', label: 'Statistikk', icon: BarChart3 },
]

const Dashboard = lazy(() => import('./features/dashboard/Dashboard').then((module) => ({ default: module.Dashboard })))
const TrainingPage = lazy(() => import('./features/training/TrainingPage').then((module) => ({ default: module.TrainingPage })))
const TestsPage = lazy(() => import('./features/tests/TestsPage').then((module) => ({ default: module.TestsPage })))
const LearningPage = lazy(() => import('./features/learning/LearningPage').then((module) => ({ default: module.LearningPage })))
const TournamentsPage = lazy(() => import('./features/tournaments/TournamentsPage').then((module) => ({ default: module.TournamentsPage })))
const StatisticsPage = lazy(() => import('./features/statistics/StatisticsPage').then((module) => ({ default: module.StatisticsPage })))

const pageTitles: Record<PageId, string> = {
  dashboard: 'Oversikt',
  training: 'Ukeplan',
  tests: 'Tester',
  learning: 'Læring',
  tournaments: 'Turneringer',
  statistics: 'Statistikk',
}

function App() {
  const [page, setPage] = useState<PageId>('dashboard')
  const [logDraft, setLogDraft] = useState<LogDraft | null>(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [installHelpOpen, setInstallHelpOpen] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [initializationError, setInitializationError] = useState('')
  const [operationError, setOperationError] = useState('')
  const settings = useLiveQuery(() => db.settings.get('profile'), [])
  const plans = useLiveQuery(() => db.plans.toArray(), [])
  const activePlan = plans?.find((plan) => plan.id === settings?.activePlanId) ?? plans?.[0]

  useEffect(() => {
    initializeDatabase().catch((error: unknown) => {
      console.error('Kunne ikke klargjøre lokal database', error)
      setInitializationError('Appen fikk ikke åpnet den lokale databasen. Prøv å laste siden på nytt.')
    })
  }, [])

  useEffect(() => {
    function onRejectedOperation(event: PromiseRejectionEvent) {
      console.error('En handling i appen kunne ikke fullføres', event.reason)
      setOperationError('Endringen kunne ikke lagres. Prøv igjen, og kontroller at nettleseren tillater lokal lagring.')
    }
    window.addEventListener('unhandledrejection', onRejectedOperation)
    return () => window.removeEventListener('unhandledrejection', onRejectedOperation)
  }, [])

  function navigate(nextPage: PageId) {
    setPage(nextPage)
    setMobileMenuOpen(false)
  }

  async function saveLog(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const durationValue = String(data.get('duration') ?? '').trim()
    const energyValue = String(data.get('energy') ?? '').trim()
    const category = String(data.get('category')) as TrainingCategory
    await db.logs.add({
      id: newId(),
      activityId: logDraft?.activity?.id,
      date: String(data.get('date')),
      category,
      title: String(data.get('title')).trim(),
      duration: durationValue ? Number(durationValue) : undefined,
      time: String(data.get('time') ?? '').trim() || undefined,
      location: String(data.get('location') ?? '').trim() || undefined,
      focus: String(data.get('focus') ?? '').trim() || undefined,
      energy: energyValue ? Number(energyValue) : undefined,
      notes: String(data.get('notes') ?? '').trim() || undefined,
    })
    setLogDraft(null)
  }

  if (initializationError) {
    return <main className="fatal-error"><div><Activity size={32} /><h1>Kunne ikke starte</h1><p>{initializationError}</p><button className="button button-primary" onClick={() => window.location.reload()}>Last inn på nytt</button></div></main>
  }

  const openLog = (activity?: PlanActivity, date?: string) => setLogDraft({ activity, date })
  const PageComponent = {
    dashboard: <Dashboard onNavigate={navigate} onLog={openLog} />,
    training: <TrainingPage onLog={openLog} />,
    tests: <TestsPage />,
    learning: <LearningPage />,
    tournaments: <TournamentsPage />,
    statistics: <StatisticsPage />,
  }[page]

  return (
    <div className="app-shell">
      <aside className={`sidebar ${mobileMenuOpen ? 'mobile-open' : ''}`}>
        <div className="brand">
          <div className="brand-mark"><Activity size={22} strokeWidth={2.2} /></div>
          <span>johan<span className="brand-light">golf</span></span>
          <button className="icon-button mobile-close" aria-label="Lukk meny" onClick={() => setMobileMenuOpen(false)}><X size={19} /></button>
        </div>
        <div className="nav-caption">MENY</div>
        <nav className="side-nav">
          {navigation.map(({ id, label, icon: Icon }) => (
            <button key={id} className={`nav-item ${page === id ? 'active' : ''}`} onClick={() => navigate(id)}>
              <Icon size={18} strokeWidth={1.9} /><span>{label}</span>
              {page === id && <i />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <button className="install-hint" onClick={() => setInstallHelpOpen(true)}>
            <Smartphone size={17} />
            <span><b>Installer på iPhone</b><small>Legg til på Hjem-skjermen</small></span>
            <Share size={15} />
          </button>
          <button className="season-chip" onClick={() => navigate('training')} title="Åpne ukeplan">
            <span className="season-indicator" /><span><b>{activePlan?.name ?? 'Sesongplan'}</b><small>Sesongplan aktiv</small></span><ChevronDown size={15} />
          </button>
          <div className="sidebar-footer">
            <span className="avatar">{settings?.name?.slice(0, 1).toUpperCase() ?? 'J'}</span>
            <span className="user-copy"><b>{settings?.name ?? 'Golfspiller'}</b><small>{settings?.level ?? 'Junior'}{settings?.age ? ` · ${settings.age} år` : ''}</small></span>
            <button className="icon-button" aria-label="Spillerinnstillinger" onClick={() => setProfileOpen(true)}><Settings size={17} /></button>
          </div>
        </div>
      </aside>
      {mobileMenuOpen && <button className="sidebar-scrim" aria-label="Lukk meny" onClick={() => setMobileMenuOpen(false)} />}
      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button className="icon-button mobile-menu-button" aria-label="Åpne meny" onClick={() => setMobileMenuOpen(true)}><Menu size={20} /></button>
            <span>Johans Golfapp</span><span className="topbar-divider">/</span><strong>{pageTitles[page]}</strong>
          </div>
          <div className="topbar-actions">
            <button className="button button-quiet export-button" onClick={() => void exportData()}><Download size={15} /> Eksporter data</button>
            <button className="button button-primary quick-log" onClick={() => openLog()}><Plus size={16} /><span>Loggfør økt</span></button>
          </div>
        </header>
        {operationError && (
          <div className="error-banner" role="alert">
            <span>{operationError}</span>
            <button className="icon-button" aria-label="Lukk feilmelding" onClick={() => setOperationError('')}><X size={16} /></button>
          </div>
        )}
        <Suspense fallback={<div className="page-loading">Laster…</div>}>{PageComponent}</Suspense>
      </main>
      <nav className="mobile-nav">
        {navigation.map(({ id, label, icon: Icon }) => (
          <button key={id} className={page === id ? 'active' : ''} onClick={() => navigate(id)}><Icon size={19} /><span>{label}</span></button>
        ))}
      </nav>

      {logDraft !== null && (
        <LogModal draft={logDraft} onClose={() => setLogDraft(null)} onSubmit={(event) => void saveLog(event)} />
      )}
      {profileOpen && settings && (
        <ProfileModal
          settings={settings}
          onClose={() => setProfileOpen(false)}
          onSubmit={async (event) => {
            event.preventDefault()
            const data = new FormData(event.currentTarget)
            const ageValue = String(data.get('age') ?? '').trim()
            await db.settings.update('profile', {
              name: String(data.get('name')).trim(),
              level: String(data.get('level')).trim(),
              age: ageValue ? Number(ageValue) : undefined,
            })
            setProfileOpen(false)
          }}
        />
      )}
      {installHelpOpen && (
        <Modal
          title="Legg til på iPhone"
          onClose={() => setInstallHelpOpen(false)}
          onSubmit={(event) => {
            event.preventDefault()
            setInstallHelpOpen(false)
          }}
          submitLabel="Skjønner"
        >
          <p className="form-hint">Åpne appen i Safari fra en sikker HTTPS-adresse, og følg stegene under:</p>
          <ol className="install-steps">
            <li><span>1</span><p>Trykk på <b>Del</b>-knappen nederst i Safari.</p></li>
            <li><span>2</span><p>Velg <b>Legg til på Hjem-skjerm</b> i menyen.</p></li>
            <li><span>3</span><p>Trykk <b>Legg til</b>. Hvis valget vises, slå på <b>Åpne som nettapp</b>.</p></li>
          </ol>
          <p className="install-note">Golfappen får eget ikon og åpnes i et eget vindu. Treningsdata lagres lokalt på enheten.</p>
        </Modal>
      )}
    </div>
  )
}

function LogModal({
  draft,
  onClose,
  onSubmit,
}: {
  draft: LogDraft
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  const activity = draft.activity
  return (
    <Modal title="Loggfør trening" onClose={onClose} onSubmit={onSubmit}>
      <p className="form-hint">Ta vare på økta – også en kort treningsøkt teller.</p>
      <div className="form-grid">
        <Field label="Dato"><input name="date" type="date" required defaultValue={draft.date ?? dateKey(new Date())} /></Field>
        <Field label="Kategori">
          <select name="category" defaultValue={activity?.category ?? 'practice'}>
            <option value="organized">Organisert trening</option>
            <option value="morning">Morgen</option>
            <option value="practice">Bane / Sim / egentrening</option>
            <option value="strength">Styrke / fysisk</option>
          </select>
        </Field>
        <Field label="Økt" className="field-full"><input name="title" autoFocus required defaultValue={activity?.title ?? ''} placeholder="Hva trente du på?" /></Field>
        <Field label="Varighet (min)"><input name="duration" type="number" min="1" inputMode="numeric" /></Field>
        <Field label="Tidspunkt"><input name="time" defaultValue={activity?.time ?? ''} placeholder="17:30–18:30" /></Field>
        <Field label="Sted"><input name="location" defaultValue={activity?.location ?? ''} placeholder="Bjaavann, garasje…" /></Field>
        <Field label="Fokus"><input name="focus" placeholder="Putting, tempo…" /></Field>
        <Field label="Energi / følelse (1–5)">
          <select name="energy" defaultValue=""><option value="">Velg</option>{[1, 2, 3, 4, 5].map((value) => <option key={value} value={value}>{value}</option>)}</select>
        </Field>
        <Field label="Notater" className="field-full"><textarea name="notes" rows={3} placeholder="Hva fungerte bra? Hva vil du prøve neste gang?" /></Field>
      </div>
    </Modal>
  )
}

function ProfileModal({
  settings,
  onClose,
  onSubmit,
}: {
  settings: { name: string; age?: number; level: string }
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <Modal title="Spillerprofil" onClose={onClose} onSubmit={onSubmit}>
      <div className="form-grid">
        <Field label="Navn" className="field-full"><input name="name" autoFocus required defaultValue={settings.name} /></Field>
        <Field label="Alder"><input name="age" type="number" min="5" max="99" defaultValue={settings.age ?? ''} /></Field>
        <Field label="Nivå"><input name="level" required defaultValue={settings.level} placeholder="Junior, nybegynner…" /></Field>
      </div>
      <p className="form-hint">Profilen lagres bare lokalt på denne enheten.</p>
    </Modal>
  )
}

export default App
