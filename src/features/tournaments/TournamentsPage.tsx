import { useMemo, useState, type FormEvent } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { CalendarDays, MapPin, Plus, Trophy } from 'lucide-react'
import { EmptyState } from '../../components/EmptyState'
import { Field, Modal } from '../../components/Modal'
import { dateKey, formatDate } from '../../lib/dates'
import { newId } from '../../lib/id'
import { db } from '../../storage/db'
import type { Round, Tournament } from '../../types'

export function TournamentsPage() {
  const [showTournamentForm, setShowTournamentForm] = useState(false)
  const [roundTournament, setRoundTournament] = useState<Tournament | 'standalone' | null>(null)
  const [resultTournament, setResultTournament] = useState<Tournament | null>(null)
  const tournaments = useLiveQuery(() => db.tournaments.orderBy('date').toArray(), [])
  const rounds = useLiveQuery(() => db.rounds.orderBy('date').reverse().toArray(), [])
  const today = dateKey(new Date())
  const upcoming = useMemo(() => (tournaments ?? []).filter((tournament) => tournament.date >= today), [tournaments, today])
  const past = useMemo(() => (tournaments ?? []).filter((tournament) => tournament.date < today), [tournaments, today])

  async function addTournament(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    await db.tournaments.add({
      id: newId(),
      name: String(data.get('name')).trim(),
      date: String(data.get('date')),
      location: String(data.get('location') ?? '').trim() || undefined,
      format: String(data.get('format') ?? '').trim() || undefined,
      status: String(data.get('status')) as Tournament['status'],
    })
    setShowTournamentForm(false)
  }

  async function addRound(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    const optionalNumber = (name: string) => {
      const value = String(data.get(name) ?? '').trim()
      return value ? Number(value) : undefined
    }
    const round: Round = {
      id: newId(),
      tournamentId: roundTournament && roundTournament !== 'standalone' ? roundTournament.id : undefined,
      date: String(data.get('date')),
      course: String(data.get('course')).trim(),
      score: Number(data.get('score')),
      par: Number(data.get('par')),
      fairwaysHit: optionalNumber('fairwaysHit'),
      fairwaysTotal: optionalNumber('fairwaysTotal'),
      gir: optionalNumber('gir'),
      putts: optionalNumber('putts'),
      upAndDowns: optionalNumber('upAndDowns'),
      upAndDownAttempts: optionalNumber('upAndDownAttempts'),
      notes: String(data.get('notes') ?? '').trim() || undefined,
    }
    await db.rounds.add(round)
    if (roundTournament && roundTournament !== 'standalone') await db.tournaments.update(roundTournament.id, { status: 'Fullført' })
    setRoundTournament(null)
  }

  async function saveTournamentResult(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!resultTournament) return

    const data = new FormData(event.currentTarget)
    const optionalNumber = (name: string) => {
      const value = String(data.get(name) ?? '').trim()
      return value ? Number(value) : undefined
    }
    const roundScores = String(data.get('roundScores') ?? '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean)
      .map((value) => Number(value))

    await db.tournaments.update(resultTournament.id, {
      status: 'Fullført',
      placement: String(data.get('placement') ?? '').trim() || undefined,
      roundScores: roundScores.length && roundScores.every(Number.isFinite) ? roundScores : undefined,
      finalScore: optionalNumber('finalScore'),
      scoreToPar: optionalNumber('scoreToPar'),
      orderOfMeritPoints: optionalNumber('orderOfMeritPoints'),
      notes: String(data.get('notes') ?? '').trim() || undefined,
    })
    setResultTournament(null)
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Gled deg til neste start</p>
          <h1>Turneringer</h1>
          <p className="muted">Hold oversikt over datoer, baner og rundene du spiller.</p>
        </div>
          <div className="heading-actions">
            <button className="button button-quiet" onClick={() => setRoundTournament('standalone')}><Plus size={16} /> Logg runde</button>
            <button className="button button-primary" onClick={() => setShowTournamentForm(true)}><Plus size={16} /> Legg til turnering</button>
          </div>
      </div>

      <div className="tournament-grid">
        <section className="panel tournament-panel">
          <div className="panel-title"><CalendarDays size={18} /><h2>Kommende</h2></div>
          {upcoming.length ? <div className="tournament-list">
            {upcoming.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} onAddRound={() => setRoundTournament(tournament)} onAddResult={() => setResultTournament(tournament)} />
            ))}
          </div> : <EmptyState>Ingen turneringer planlagt ennå. Legg inn en dato du gleder deg til.</EmptyState>}
        </section>
        <section className="panel tournament-panel">
          <div className="panel-title"><Trophy size={18} /><h2>Tidligere</h2></div>
          {past.length ? <div className="tournament-list">
            {past.map((tournament) => (
              <TournamentCard key={tournament.id} tournament={tournament} onAddRound={() => setRoundTournament(tournament)} onAddResult={() => setResultTournament(tournament)} />
            ))}
          </div> : <EmptyState>Tidligere turneringer dukker opp her.</EmptyState>}
        </section>
      </div>

      <section className="panel rounds-panel">
        <div className="panel-title"><Trophy size={18} /><h2>Runder</h2></div>
        {rounds?.length ? (
          <div className="table-scroll">
            <table>
              <thead><tr><th>Dato</th><th>Bane</th><th>Score</th><th>Fairways</th><th>GIR</th><th>Putter</th></tr></thead>
              <tbody>{rounds.map((round) => (
                <tr key={round.id}>
                  <td>{formatDate(round.date)}</td><td>{round.course}</td><td><strong>{round.score}</strong> ({round.score - round.par >= 0 ? '+' : ''}{round.score - round.par})</td>
                  <td>{round.fairwaysHit !== undefined ? `${round.fairwaysHit}/${round.fairwaysTotal ?? 0}` : '–'}</td>
                  <td>{round.gir ?? '–'}</td><td>{round.putts ?? '–'}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <EmptyState>Registrer en runde for å begynne å samle slagstatistikk.</EmptyState>}
      </section>

      {showTournamentForm && (
        <Modal title="Legg til turnering" onClose={() => setShowTournamentForm(false)} onSubmit={(event) => void addTournament(event)}>
          <div className="form-grid">
            <Field label="Turnering / match" className="field-full"><input name="name" autoFocus required placeholder="Klubbmesterskap" /></Field>
            <Field label="Dato"><input name="date" type="date" required /></Field>
            <Field label="Format"><input name="format" placeholder="Slagspill, match…" /></Field>
            <Field label="Sted"><input name="location" placeholder="Bane" /></Field>
            <Field label="Status">
              <select name="status"><option>Planlagt</option><option>Påmeldt</option><option>Fullført</option></select>
            </Field>
          </div>
        </Modal>
      )}
      {roundTournament && <RoundModal tournament={roundTournament === 'standalone' ? undefined : roundTournament} onClose={() => setRoundTournament(null)} onSubmit={(event) => void addRound(event)} />}
      {resultTournament && (
        <TournamentResultModal
          tournament={resultTournament}
          onClose={() => setResultTournament(null)}
          onSubmit={(event) => void saveTournamentResult(event)}
        />
      )}
    </section>
  )
}

function TournamentCard({ tournament, onAddRound, onAddResult }: { tournament: Tournament; onAddRound: () => void; onAddResult: () => void }) {
  const rounds = useLiveQuery(() => db.rounds.where('tournamentId').equals(tournament.id).toArray(), [tournament.id])
  return (
    <article className="tournament-card">
      <div className="tournament-date"><b>{new Intl.DateTimeFormat('nb-NO', { day: '2-digit' }).format(new Date(`${tournament.date}T12:00:00`))}</b><span>{new Intl.DateTimeFormat('nb-NO', { month: 'short' }).format(new Date(`${tournament.date}T12:00:00`))}</span></div>
      <div className="tournament-info">
        <strong>{tournament.name}</strong>
        <span>{tournament.format || 'Format ikke angitt'} · {tournament.status}</span>
        {tournament.location && <small><MapPin size={12} />{tournament.location}</small>}
        {!!rounds?.length && <small>{rounds.length} {rounds.length === 1 ? 'runde' : 'runder'} registrert</small>}
        {tournament.placement && <small>Plassering: {tournament.placement}</small>}
        {tournament.finalScore !== undefined && (
          <small>
            Totalscore: {tournament.finalScore}
            {tournament.scoreToPar !== undefined && ` (${tournament.scoreToPar >= 0 ? '+' : ''}${tournament.scoreToPar} mot par)`}
          </small>
        )}
        {tournament.orderOfMeritPoints !== undefined && <small>Order of Merit: {tournament.orderOfMeritPoints} poeng</small>}
        {tournament.roundScores?.length && <small>Runder: {tournament.roundScores.join(', ')}</small>}
      </div>
      <div className="tournament-actions">
        <button className="button button-small button-outline" onClick={onAddRound}>Legg til runde</button>
        <button className="text-button" onClick={onAddResult}>{tournament.placement ? 'Rediger resultat' : 'Legg til resultat'}</button>
      </div>
    </article>
  )
}

function TournamentResultModal({
  tournament,
  onClose,
  onSubmit,
}: {
  tournament: Tournament
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <Modal title={`Legg inn resultat · ${tournament.name}`} onClose={onClose} onSubmit={onSubmit}>
      <div className="form-grid">
        <Field label="Plassering"><input name="placement" placeholder="T3, 12 eller 1" defaultValue={tournament.placement ?? ''} /></Field>
        <Field label="Order of Merit-poeng"><input name="orderOfMeritPoints" type="number" step="any" inputMode="decimal" defaultValue={tournament.orderOfMeritPoints ?? ''} /></Field>
        <Field label="Runderesultat"><input name="roundScores" placeholder="72, 69, 70, 68" defaultValue={tournament.roundScores?.join(', ') ?? ''} /></Field>
        <Field label="Totalscore"><input name="finalScore" type="number" step="1" inputMode="decimal" defaultValue={tournament.finalScore ?? ''} /></Field>
        <Field label="Score mot par"><input name="scoreToPar" type="number" step="1" inputMode="decimal" defaultValue={tournament.scoreToPar ?? ''} /></Field>
        <Field label="Notater" className="field-full"><textarea name="notes" rows={2} defaultValue={tournament.notes ?? ''} /></Field>
      </div>
    </Modal>
  )
}

function RoundModal({
  tournament,
  onClose,
  onSubmit,
}: {
  tournament?: Tournament
  onClose: () => void
  onSubmit: (event: FormEvent<HTMLFormElement>) => void
}) {
  return (
    <Modal title={tournament ? `Registrer runde · ${tournament.name}` : 'Logg runde'} onClose={onClose} onSubmit={onSubmit}>
      <div className="form-grid">
        <Field label="Dato"><input name="date" type="date" required defaultValue={tournament?.date ?? dateKey(new Date())} /></Field>
        <Field label="Bane"><input name="course" required defaultValue={tournament?.location ?? ''} /></Field>
        <Field label="Totalscore"><input name="score" type="number" step="1" required inputMode="decimal" /></Field>
        <Field label="Banens par"><input name="par" type="number" min="1" required defaultValue="72" /></Field>
        <Field label="Fairways truffet"><input name="fairwaysHit" type="number" min="0" max="18" /></Field>
        <Field label="Mulige fairways"><input name="fairwaysTotal" type="number" min="0" max="18" /></Field>
        <Field label="Greens in regulation"><input name="gir" type="number" min="0" max="18" /></Field>
        <Field label="Putter"><input name="putts" type="number" min="0" max="100" /></Field>
        <Field label="Up-and-downs gjort"><input name="upAndDowns" type="number" min="0" /></Field>
        <Field label="Up-and-down-forsøk"><input name="upAndDownAttempts" type="number" min="0" /></Field>
        <Field label="Notater" className="field-full"><textarea name="notes" rows={2} /></Field>
      </div>
    </Modal>
  )
}
