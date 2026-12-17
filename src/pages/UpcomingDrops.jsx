import { CalendarDays, CalendarPlus, ChevronRight } from 'lucide-react'
import { useState } from 'react'
import { useStudio } from '../context/StudioContext'
import { readinessFor, statusFor } from '../data/releases'
import { fullDate } from '../utils/dates'
import Artwork, { artworkUrl } from '../components/common/Artwork'
import { EmptyState, Status } from '../components/common/Controls'
import { Page, PageHeading } from '../components/common/Page'
import Countdown from '../components/upcoming/Countdown'
import Readiness from '../components/upcoming/Readiness'
import ReleaseCalendar from '../components/upcoming/ReleaseCalendar'

function ScheduleTable({ releases, openRelease }) {
  if (!releases.length) return <EmptyState title="No scheduled releases">Schedule a release to see it here.</EmptyState>
  return <table className="schedule-table">
    <thead><tr><th scope="col">Release</th><th scope="col">Scheduled Date</th><th scope="col">Status</th><th scope="col" className="schedule-action"><span className="sr-only">Manage</span></th></tr></thead>
    <tbody>{releases.map((release) => <tr key={release.id}>
      <td><div className="schedule-title"><Artwork art={release.art} decorative /><div><button type="button" className="title-button" onClick={() => openRelease(release.id)}>{release.title}</button><span>{release.type}</span></div></div></td>
      <td><time dateTime={release.date}>{fullDate(release.date)}</time></td>
      <td><Status release={release} /><span className="schedule-ready">{readinessFor(release)}% ready</span></td>
      <td><button className="icon-button" type="button" aria-label={'Manage ' + release.title} onClick={() => openRelease(release.id)}><ChevronRight size={18} /></button></td>
    </tr>)}</tbody>
  </table>
}

export default function UpcomingDrops() {
  const { scheduled, setPanel, openRelease, now } = useStudio()
  const [view, setView] = useState('schedule')
  const next = scheduled.find((release) => statusFor(release, now) === 'Scheduled') || scheduled.at(-1)
  return <Page className="upcoming-page">
    <PageHeading title="Upcoming Drops" subtitle="Plan, manage, and get your next release live.">
      <button className="button button-primary" type="button" onClick={() => setPanel({ kind: 'edit', status: 'Scheduled' })}><CalendarPlus size={17} />Schedule Release</button>
    </PageHeading>
    {next && <div className="upcoming-feature">
      <section className="panel upcoming-hero grain" aria-labelledby="next-release">
        <div className="hero-landscape" style={{ backgroundImage: 'url(' + artworkUrl(next.art) + ')' }} aria-hidden="true" />
        <div className="hero-copy">
          <div className="hero-eyebrow"><span aria-hidden="true" />{statusFor(next, now) === 'Scheduled' ? 'Next Release' : 'Latest Scheduled Release'}</div>
          <h2 id="next-release"><button type="button" className="title-button" onClick={() => openRelease(next.id)}>{next.title}</button></h2>
          <p className="hero-meta"><CalendarDays size={15} />{fullDate(next.date)}<span aria-hidden="true">·</span>{next.type}</p>
          <Countdown date={next.date} />
        </div>
      </section>
      <section className="panel readiness-panel" aria-label={'Readiness for ' + next.title}><Readiness release={next} /></section>
    </div>}
    <section className="panel schedule-panel" aria-labelledby="release-schedule">
      <div className="panel-heading">
        <div><h2 id="release-schedule">Release Schedule</h2><p>Dates and readiness for your upcoming music</p></div>
        <div className="segments" role="group" aria-label="Schedule view">
          <button type="button" onClick={() => setView('schedule')} aria-pressed={view === 'schedule'}>Schedule</button>
          <button type="button" onClick={() => setView('calendar')} aria-pressed={view === 'calendar'}>Calendar</button>
        </div>
      </div>
      {view === 'schedule' ? <ScheduleTable releases={scheduled} openRelease={openRelease} /> : <ReleaseCalendar releases={scheduled} openRelease={openRelease} />}
    </section>
    <p className="local-note">Scheduling is saved in this browser and does not distribute music.</p>
  </Page>
}
