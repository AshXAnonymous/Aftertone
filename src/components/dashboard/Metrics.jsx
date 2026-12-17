import { useEffect, useState } from 'react'
import { animate, useReducedMotion } from 'motion/react'
import { Activity, CalendarDays, Disc3, Eye, Heart, UsersRound } from 'lucide-react'
import { capture, useStudio } from '../../context/StudioContext'
import { number } from '../../utils/dates'
import { statusFor } from '../../data/releases'
import { Growth } from '../common/Controls'

function MetricValue({ value, format }) {
  const reduced = useReducedMotion()
  const [displayValue, setDisplayValue] = useState(value)

  useEffect(() => {
    if (capture || reduced) return
    const controls = animate(0, value, { duration: 0.48, ease: 'easeOut', onUpdate: setDisplayValue })
    return () => controls.stop()
  }, [value, reduced])

  return <strong className="metric-value" aria-label={format(value)}><span aria-hidden="true">{format(capture || reduced ? value : displayValue)}</span></strong>
}

export default function Metrics({ analytics = false }) {
  const { performance: { current, previous }, releases, scheduled, now } = useStudio()
  const upcomingCount = scheduled.filter((release) => statusFor(release, now) === 'Scheduled').length
  const rate = current.streams ? current.saves * 100 / current.streams : 0
  const previousRate = previous.streams ? previous.saves * 100 / previous.streams : 0
  const cards = [
    { label: 'Total Views', icon: Eye, value: current.views, previous: previous.views },
    { label: 'Unique Listeners', icon: UsersRound, value: current.listeners, previous: previous.listeners },
    ...(analytics ? [
      { label: 'Streams', icon: Activity, value: current.streams, previous: previous.streams },
      { label: 'Save Rate', icon: Heart, value: rate, previous: previousRate, format: (value) => value.toFixed(1) + '%' },
    ] : [
      { label: 'Total Releases', icon: Disc3, value: releases.length, note: releases.filter(({ status }) => status === 'Published').length + ' published' },
      { label: 'Upcoming Drops', icon: CalendarDays, value: upcomingCount, note: upcomingCount === 1 ? 'Release scheduled' : 'Releases scheduled' },
    ]),
  ]

  return <section className="metrics" aria-label={analytics ? 'Selected period totals' : 'Workspace metrics'}>
    {cards.map(({ label, icon: Icon, value, previous: comparison, note, format = (item) => number(Math.round(item)) }) =>
      <article className="panel metric" key={label}>
        <div className="metric-heading"><h2>{label}</h2><Icon size={17} strokeWidth={1.6} aria-hidden="true" /></div>
        <MetricValue value={value} format={format} />
        <div className="metric-note">{note || <Growth current={value} previous={comparison} suffix />}</div>
      </article>,
    )}
  </section>
}
