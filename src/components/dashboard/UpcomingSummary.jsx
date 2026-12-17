import { ArrowRight, ChevronRight } from 'lucide-react'
import { useStudio } from '../../context/StudioContext'
import { dayDistance, fullDate } from '../../utils/dates'
import { readinessFor, statusFor } from '../../data/releases'
import Artwork from '../common/Artwork'
import { EmptyState, Status, StudioLink } from '../common/Controls'

export default function UpcomingSummary() {
  const { scheduled, openRelease, now } = useStudio()
  const next = [...scheduled.filter((release) => statusFor(release, now) === 'Scheduled'), ...scheduled.filter((release) => statusFor(release, now) === 'Date passed')].slice(0, 2)
  return <section className="panel upcoming-summary" aria-labelledby="overview-upcoming">
    <div className="panel-heading">
      <div><h2 id="overview-upcoming">Upcoming Drops</h2><p>Your next releases</p></div>
      <StudioLink to="/upcoming" className="text-link">View All <ArrowRight size={14} /></StudioLink>
    </div>
    {next.length ? <div className="upcoming-items">
      {next.map((release) => {
        const remaining = dayDistance(now, release.date)
        const readiness = readinessFor(release)
        const timing = statusFor(release, now) === 'Date passed' ? 'Date passed' : remaining === 0 ? 'Today' : 'In ' + remaining + (remaining === 1 ? ' day' : ' days')
        return <button className="upcoming-item" type="button" key={release.id} onClick={() => openRelease(release.id)}>
          <Artwork art={release.art} decorative />
          <span className="upcoming-item-main"><strong>{release.title}</strong><small>{fullDate(release.date)}</small><Status release={release} /></span>
          <span className="upcoming-item-end"><span>{timing}</span><small>{readiness}% ready</small></span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      })}
    </div> : <EmptyState title="Nothing scheduled">Your next releases will appear here.</EmptyState>}
  </section>
}
