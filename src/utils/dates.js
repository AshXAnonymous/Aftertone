const dateFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const axisFormat = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric' })
const monthFormat = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' })
const numberFormat = new Intl.NumberFormat('en-US')
const compactFormat = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 })

export function localDate(value) {
  if (!value) return new Date()
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return new Date(value + 'T12:00:00')
  return new Date(value)
}

export function dateKey(value = new Date()) {
  const date = localDate(value)
  const pad = (part) => String(part).padStart(2, '0')
  return [date.getFullYear(), pad(date.getMonth() + 1), pad(date.getDate())].join('-')
}

export function addDays(value, count) {
  const date = localDate(value)
  date.setDate(date.getDate() + count)
  return date
}

export const fullDate = (value) => dateFormat.format(localDate(value))
export const shortDate = (value) => axisFormat.format(localDate(value))
export const monthTitle = (value) => monthFormat.format(localDate(value))
export const dayDistance = (from, to) => {
  const dayNumber = (value) => {
    const date = localDate(value)
    return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  }
  return dayNumber(to) - dayNumber(from)
}
export const rangeLabel = (end, range) => shortDate(addDays(end, 1 - range)) + ' – ' + shortDate(end)
export const number = (value) => numberFormat.format(value)
export const compactNumber = (value) => compactFormat.format(value)
