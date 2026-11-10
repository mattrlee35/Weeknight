export const DAYS = [
  { key: 'mon', label: 'Monday', short: 'Mon' },
  { key: 'tue', label: 'Tuesday', short: 'Tue' },
  { key: 'wed', label: 'Wednesday', short: 'Wed' },
  { key: 'thu', label: 'Thursday', short: 'Thu' },
  { key: 'fri', label: 'Friday', short: 'Fri' },
  { key: 'sat', label: 'Saturday', short: 'Sat' },
  { key: 'sun', label: 'Sunday', short: 'Sun' },
]

export function startOfWeek(date) {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  const weekday = d.getDay()
  const mondayOffset = weekday === 0 ? -6 : 1 - weekday
  d.setDate(d.getDate() + mondayOffset)
  return d
}

export function addDays(date, count) {
  const d = new Date(date)
  d.setDate(d.getDate() + count)
  return d
}

export function toWeekKey(date) {
  const d = startOfWeek(date)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${month}-${day}`
}

export function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function formatWeekRange(start) {
  const end = addDays(start, 6)
  const month = new Intl.DateTimeFormat('en-US', { month: 'short' })
  const day = new Intl.DateTimeFormat('en-US', { day: 'numeric' })
  if (start.getMonth() === end.getMonth()) {
    return `${month.format(start)} ${day.format(start)} – ${day.format(end)}`
  }
  return `${month.format(start)} ${day.format(start)} – ${month.format(end)} ${day.format(end)}`
}

export function formatDayDate(date) {
  return new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' }).format(date)
}
