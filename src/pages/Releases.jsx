import { ChevronRight, LayoutGrid, List, Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { useStudio } from '../context/StudioContext'
import { releaseStatuses, releaseTypes } from '../data/releases'
import { fullDate } from '../utils/dates'
import Artwork from '../components/common/Artwork'
import { EmptyState, PlayRelease, Status } from '../components/common/Controls'
import { Page, PageHeading } from '../components/common/Page'

function ReleaseCard({ release, list, onSelect }) {
  return <article className={'panel release-card ' + (list ? 'release-row' : '')}>
    <button type="button" className="release-cover" aria-label={'Open ' + release.title} onClick={onSelect}>
      <Artwork art={release.art} />
    </button>
    <div className="release-card-info">
      <div><h2><button className="title-button" type="button" onClick={onSelect}>{release.title}</button></h2><p>{release.type} <span>·</span> {fullDate(release.date)}</p></div>
      <Status release={release} />
    </div>
    <div className="release-card-actions">
      <PlayRelease release={release} iconOnly className="release-preview" />
      <button className="icon-button release-open" type="button" aria-label={'View details for ' + release.title} onClick={onSelect}><ChevronRight size={16} /></button>
    </div>
  </article>
}

export default function Releases() {
  const { releases, setPanel, openRelease } = useStudio()
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [status, setStatus] = useState('')
  const [view, setView] = useState('grid')
  const results = releases.filter((release) =>
    release.title.toLowerCase().includes(query.trim().toLowerCase()) &&
    (!type || release.type === type) &&
    (!status || release.status === status),
  ).sort((a, b) => {
    if (a.status === b.status) return b.date.localeCompare(a.date)
    return releaseStatuses.indexOf(a.status) - releaseStatuses.indexOf(b.status)
  })

  return <Page className="releases-page">
    <PageHeading title="My Releases" subtitle="All your music in one place.">
      <button className="button button-primary" type="button" onClick={() => setPanel({ kind: 'edit' })}><Plus size={17} />New Release</button>
    </PageHeading>
    <section aria-label="Release catalogue">
      <div className="release-toolbar">
        <label className="field-with-icon"><Search size={17} /><input type="search" placeholder="Search releases" aria-label="Filter releases by title" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <select className="select-control" aria-label="Release type" value={type} onChange={(event) => setType(event.target.value)}><option value="">All types</option>{releaseTypes.map((item) => <option key={item}>{item}</option>)}</select>
        <select className="select-control" aria-label="Release status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All statuses</option>{releaseStatuses.map((item) => <option key={item}>{item}</option>)}</select>
        <div className="segments view-switch" role="group" aria-label="Catalogue layout">
          <button type="button" aria-label="Grid view" aria-pressed={view === 'grid'} onClick={() => setView('grid')}><LayoutGrid size={16} /></button>
          <button type="button" aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}><List size={17} /></button>
        </div>
      </div>
      <p className="results-count" role="status">{results.length} {results.length === 1 ? 'release' : 'releases'}</p>
      {results.length ? <div className={view === 'grid' ? 'release-grid' : 'release-list'}>
        {results.map((release) => <ReleaseCard key={release.id} release={release} list={view === 'list'} onSelect={() => openRelease(release.id)} />)}
      </div> : <EmptyState title="No matching releases">Try a different title or clear a filter.</EmptyState>}
    </section>
  </Page>
}
