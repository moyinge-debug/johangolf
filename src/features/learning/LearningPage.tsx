import { useState } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { Check, ChevronDown, ChevronUp, PencilLine } from 'lucide-react'
import { db } from '../../storage/db'

export function LearningPage() {
  const [expanded, setExpanded] = useState<string | null>(null)
  const topics = useLiveQuery(() => db.topics.orderBy('category').toArray(), [])
  const groups = [...new Set((topics ?? []).map((topic) => topic.category))]

  async function toggle(id: string, completed: boolean) {
    await db.topics.update(id, { completed: !completed })
  }

  async function saveNotes(id: string, notes: string) {
    await db.topics.update(id, { notes: notes.trim() || undefined })
    setExpanded(null)
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">Lær litt hver uke</p>
          <h1>Læring</h1>
          <p className="muted">Golfteori, gode vaner og øvelser du kan gjøre til dine egne.</p>
        </div>
      </div>
      <div className="learning-layout">
        <aside className="learning-intro">
          <div className="intro-icon"><PencilLine size={23} /></div>
          <h2>Små steg gir utvikling</h2>
          <p>Marker temaer du har øvd på, og bruk notatene til å huske hva du vil prøve neste gang.</p>
          <div className="learning-progress">
            <strong>{(topics ?? []).filter((topic) => topic.completed).length} <span>/ {topics?.length ?? 0}</span></strong>
            <small>temaer øvd på</small>
          </div>
        </aside>
        <div className="learning-groups">
          {groups.map((category) => (
            <section className="learning-group" key={category}>
              <h2>{category}</h2>
              {topics?.filter((topic) => topic.category === category).map((topic) => (
                <article className={`learning-card ${topic.completed ? 'is-complete' : ''}`} key={topic.id}>
                  <button className={`complete-button ${topic.completed ? 'checked' : ''}`} aria-label={topic.completed ? 'Marker som ikke øvd på' : 'Marker som øvd på'} onClick={() => void toggle(topic.id, topic.completed)}>
                    {topic.completed && <Check size={14} />}
                  </button>
                  <div className="learning-body">
                    <button className="learning-title" onClick={() => setExpanded(expanded === topic.id ? null : topic.id)}>
                      <strong>{topic.title}</strong>
                      <span>{topic.description}</span>
                    </button>
                    {expanded === topic.id ? (
                      <TopicNotes
                        initialNotes={topic.notes ?? ''}
                        onSave={(notes) => void saveNotes(topic.id, notes)}
                        onCancel={() => setExpanded(null)}
                      />
                    ) : topic.notes ? (
                      <p className="saved-note">«{topic.notes}»</p>
                    ) : null}
                  </div>
                  <button className="icon-button topic-expand" aria-label="Rediger notater" onClick={() => setExpanded(expanded === topic.id ? null : topic.id)}>
                    {expanded === topic.id ? <ChevronUp size={17} /> : <ChevronDown size={17} />}
                  </button>
                </article>
              ))}
            </section>
          ))}
        </div>
      </div>
    </section>
  )
}

function TopicNotes({
  initialNotes,
  onSave,
  onCancel,
}: {
  initialNotes: string
  onSave: (notes: string) => void
  onCancel: () => void
}) {
  const [notes, setNotes] = useState(initialNotes)
  return (
    <div className="topic-notes">
      <textarea rows={3} value={notes} onChange={(event) => setNotes(event.target.value)} placeholder="Skriv egne notater eller huskeliste…" />
      <div>
        <button className="text-button" onClick={onCancel}>Avbryt</button>
        <button className="button button-small button-outline" onClick={() => onSave(notes)}>Lagre notat</button>
      </div>
    </div>
  )
}
