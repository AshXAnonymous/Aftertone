import { ArrowDownRight, ArrowUpRight, Minus, Pause, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { studioPath, useStudio } from '../../context/StudioContext'
import { usePlayer } from '../../context/PlayerContext'
import { ranges } from '../../data/performance'
import { statusFor } from '../../data/releases'

export function StudioLink({ to, ...props }) {
  return <Link to={studioPath(to)} {...props} />
}

export function PlayRelease({ release, iconOnly = false, className = '' }) {
  const { isPlaying, toggle } = usePlayer()
  if (!release?.audio) return iconOnly ? null : <span className="muted small">Preview unavailable</span>
  const active = isPlaying(release.id)
  const Icon = active ? Pause : Play
  return (
    <button className={(iconOnly ? 'icon-button ' : 'button ') + className} type="button" aria-label={(active ? 'Pause ' : 'Play ') + release.title + ' preview'} onClick={() => toggle(release)}>
      <Icon size={16} fill="currentColor" aria-hidden="true" />
      {!iconOnly && (active ? 'Pause' : 'Play Preview')}
    </button>
  )
}

export function Growth({ current, previous, suffix = false }) {
  if (!previous) {
    return <span className="growth neutral"><Minus size={13} />{current ? 'New activity' : 'No activity'}</span>
  }
  const change = (current - previous) / previous * 100
  const Icon = change > 0 ? ArrowUpRight : change < 0 ? ArrowDownRight : Minus
  const label = (change > 0 ? '+' : change < 0 ? '−' : '') + Math.abs(change).toFixed(1) + '%'
  return <span className={'growth ' + (change > 0 ? 'positive' : change < 0 ? 'negative' : 'neutral')}><Icon size={13} aria-hidden="true" />{label}{suffix && <span className="muted"> vs prior period</span>}</span>
}

export function RangeTabs() {
  const { range, setRange } = useStudio()
  return <div className="segments" role="group" aria-label="Analytics date range">
    {ranges.map((value) => <button type="button" key={value} aria-pressed={range === value} onClick={() => setRange(value)}>{value}D</button>)}
  </div>
}

export function Status({ release }) {
  const { now } = useStudio()
  const status = statusFor(release, now)
  return <span className={'status status-' + status.toLowerCase().replaceAll(' ', '-')}><span aria-hidden="true" />{status}</span>
}

export function EmptyState({ title, children }) {
  return <div className="empty-state"><h3>{title}</h3>{children && <p>{children}</p>}</div>
}
