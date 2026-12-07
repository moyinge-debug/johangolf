import type { ReactNode } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { BarChart3, Target, TrendingUp } from 'lucide-react'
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
import { formatDate } from '../../lib/dates'
import { roundAverages } from '../../lib/statistics'
import { db } from '../../storage/db'

export function StatisticsPage() {
  const rounds = useLiveQuery(() => db.rounds.orderBy('date').toArray(), [])
  const values = roundAverages(rounds ?? [])
  const chartData = (rounds ?? []).map((round) => ({
    date: formatDate(round.date),
    score: round.score,
    motPar: round.score - round.par,
  }))

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Se utviklingen din</p>
          <h1>Statistikk</h1>
          <p className="muted">Tallene oppdateres når du legger inn runder.</p>
        </div>
      </div>
      {!rounds?.length ? (
        <div className="panel stats-empty"><EmptyState>Registrer en runde fra turneringssiden for å begynne å bygge statistikk.</EmptyState></div>
      ) : (
        <>
          <div className="dashboard-stats stats-summary">
            <Metric icon={<Target size={18} />} label="Gjennomsnittsscore" value={values.score?.toFixed(1) ?? '–'} />
            <Metric icon={<BarChart3 size={18} />} label="Putter per runde" value={values.putts?.toFixed(1) ?? '–'} />
            <Metric icon={<TrendingUp size={18} />} label="GIR per runde" value={values.gir?.toFixed(1) ?? '–'} />
            <Metric icon={<Target size={18} />} label="Fairways truffet" value={values.fairwayPercent === undefined ? '–' : `${values.fairwayPercent.toFixed(0)}%`} />
            <Metric icon={<TrendingUp size={18} />} label="Up-and-down" value={values.upAndDownPercent === undefined ? '–' : `${values.upAndDownPercent.toFixed(0)}%`} />
          </div>
          <div className="panel stats-chart-panel">
            <div className="panel-title"><TrendingUp size={18} /><h2>Score over tid</h2></div>
            {chartData.length > 1 ? (
              <div className="chart-wrap chart-wrap-large">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData} margin={{ top: 16, right: 16, bottom: 4, left: -16 }}>
                    <CartesianGrid strokeDasharray="3 5" vertical={false} stroke="#e9ece5" />
                    <XAxis dataKey="date" tickLine={false} axisLine={false} tick={{ fill: '#858a80', fontSize: 12 }} />
                    <YAxis tickLine={false} axisLine={false} tick={{ fill: '#858a80', fontSize: 12 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="score" name="Score" stroke="#27664a" strokeWidth={3} dot={{ fill: '#27664a', r: 4 }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : <EmptyState>Legg inn flere runder for å se scoreutviklingen.</EmptyState>}
          </div>
          <p className="form-hint">Statistikken bruker bare feltene som er fylt ut. GIR og fairways vises som gjennomsnitt eller andel av registrerte runder.</p>
        </>
      )}
    </section>
  )
}

function Metric({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="stat-card"><div className="stat-icon">{icon}</div><div><span>{label}</span><strong>{value}</strong></div></div>
}
