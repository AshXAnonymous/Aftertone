import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { dateKey, fullDate, localDate, monthTitle } from '../../utils/dates'

const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

function initialMonth(releases) {
  const first = localDate(releases[0]?.date)
  return new Date(first.getFullYear(), first.getMonth(), 1)
}

export default function ReleaseCalendar({ releases, openRelease }) {
  const [month, setMonth] = useState(() => initialMonth(releases))
  const dayOne = month.getDay()
  const days = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()
  const today = dateKey()

  function move(direction) {
    setMonth((old) => new Date(old.getFullYear(), old.getMonth() + direction, 1))
  }

  return <div className="calendar">
    <header className="calendar-header">
      <h3 aria-live="polite">{monthTitle(month)}</h3>
      <div>
        <button className="icon-button" type="button" aria-label="Previous month" onClick={() => move(-1)}><ChevronLeft size={18} /></button>
        <button className="button" type="button" onClick={() => setMonth(initialMonth([]))}>Today</button>
        <button className="icon-button" type="button" aria-label="Next month" onClick={() => move(1)}><ChevronRight size={18} /></button>
      </div>
    </header>
    <div className="calendar-grid">
      {weekdays.map((day) => <div className="calendar-weekday" key={day}>{day}</div>)}
      {Array.from({ length: Math.ceil((dayOne + days) / 7) * 7 }, (_, index) => {
        const day = index + 1 - dayOne
        if (day < 1 || day > days) return <div className="calendar-day calendar-outside" key={'outside-' + index} aria-hidden="true" />
        const value = dateKey(new Date(month.getFullYear(), month.getMonth(), day))
        const entries = releases.filter((release) => release.date === value)
        return <div className={'calendar-day ' + (value === today ? 'calendar-today' : '')} key={value}>
          <time dateTime={value} aria-current={value === today ? 'date' : undefined}>{day}</time>
          {entries.map((release) => <button type="button" key={release.id} onClick={() => openRelease(release.id)} aria-label={release.title + ', ' + fullDate(value)} title={release.title}><span>{release.title}</span></button>)}
        </div>
      })}
    </div>
  </div>
}
