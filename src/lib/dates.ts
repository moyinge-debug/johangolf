export const weekdays = ['Mandag', 'Tirsdag', 'Onsdag', 'Torsdag', 'Fredag', 'Lørdag', 'Søndag']

export function dateKey(date: Date) {
  const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 10)
}

export function mondayOf(date: Date) {
  const monday = new Date(date)
  monday.setHours(0, 0, 0, 0)
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return monday
}

export function dateForDay(day: number, weekOffset = 0) {
  const date = mondayOf(new Date())
  date.setDate(date.getDate() + day + weekOffset * 7)
  return dateKey(date)
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'short' }).format(new Date(`${value}T12:00:00`))
}

export function weekLabel(weekOffset: number) {
  const from = mondayOf(new Date())
  from.setDate(from.getDate() + weekOffset * 7)
  const to = new Date(from)
  to.setDate(to.getDate() + 6)
  const formatter = new Intl.DateTimeFormat('nb-NO', { day: 'numeric', month: 'short' })
  return `${formatter.format(from)} – ${formatter.format(to)}`
}
