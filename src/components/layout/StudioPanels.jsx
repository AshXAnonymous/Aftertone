import { Bell, CalendarDays, ChevronRight, Disc3, RotateCcw, Search, Settings, UserRound } from 'lucide-react'
import { useState } from 'react'
import { usePlayer } from '../../context/PlayerContext'
import { useStudio } from '../../context/StudioContext'
import { artistName, readinessFor, statusFor } from '../../data/releases'
import { fullDate } from '../../utils/dates'
import Artwork from '../common/Artwork'
import { EmptyState } from '../common/Controls'
import Overlay from '../common/Overlay'
import { Avatar, NavItems, Wordmark } from '../navigation/Navigation'
import ReleaseDetails from '../releases/ReleaseDetails'
import ReleaseForm from '../releases/ReleaseForm'

function SearchPanel() {
  const { releases, openRelease } = useStudio()
  const [query, setQuery] = useState('')
  const hits = releases.filter((release) => release.title.toLowerCase().includes(query.trim().toLowerCase()))
  return <div className="search-panel">
    <label className="field-with-icon"><Search size={17} /><input type="search" aria-label="Search the catalogue" placeholder="Find a release by title" data-initial-focus value={query} onChange={(event) => setQuery(event.target.value)} /></label>
    <p className="results-count" role="status">{hits.length} {hits.length === 1 ? 'release' : 'releases'}</p>
    {hits.length ? <div className="quick-results">{hits.map((release) => <button key={release.id} type="button" onClick={() => openRelease(release.id)}>
      <Artwork art={release.art} decorative /><span><strong>{release.title}</strong><small>{release.type} · {fullDate(release.date)}</small></span><ChevronRight size={15} />
    </button>)}</div> : <EmptyState title="No matches">Try another release title.</EmptyState>}
  </div>
}

function Notifications() {
  const { scheduled, latest, openRelease, now } = useStudio()
  const pending = scheduled.slice(0, 5)
  return <div className="utility-content">
    <p className="local-note">Release activity in your demo workspace.</p>
    <div className="notification-list">
      {pending.map((release) => <button type="button" key={release.id} onClick={() => openRelease(release.id)}>
        <CalendarDays size={18} /><span><strong>{release.title}</strong><small>{statusFor(release, now) === 'Date passed' ? 'Scheduled date passed' : 'Scheduled for ' + fullDate(release.date)} · {readinessFor(release)}% ready</small></span><ChevronRight size={15} />
      </button>)}
      {latest && <button type="button" onClick={() => openRelease(latest.id)}>
        <Disc3 size={18} /><span><strong>{latest.title} is out</strong><small>Published {fullDate(latest.date)}</small></span><ChevronRight size={15} />
      </button>}
    </div>
    {!pending.length && !latest && <EmptyState title="You're all caught up"><Bell size={17} aria-hidden="true" /></EmptyState>}
  </div>
}

function Profile() {
  const { setPanel } = useStudio()
  return <div className="utility-content">
    <div className="profile-summary"><Avatar /><div><h3>{artistName}</h3><p>Independent artist · Demo workspace</p></div></div>
    <div className="utility-actions">
      <button className="button" type="button" onClick={() => setPanel({ kind: 'settings' })}><Settings size={16} />Preferences</button>
      <button className="button" type="button" onClick={() => setPanel({ kind: 'reset' })}><RotateCcw size={16} />Reset Demo Data</button>
    </div>
  </div>
}

function SettingsPanel() {
  const { compactSidebar, toggleSidebar, setPanel, storageAvailable } = useStudio()
  return <div className="utility-content">
    <label className="setting">
      <span><strong>Compact desktop sidebar</strong><small>Keep navigation icons visible and free up workspace.</small></span>
      <input type="checkbox" checked={compactSidebar} onChange={toggleSidebar} />
    </label>
    {!storageAvailable && <p className="local-note">Storage is unavailable. Changes will stay in this session.</p>}
    <div className="utility-actions"><button className="button" type="button" onClick={() => setPanel({ kind: 'profile' })}><UserRound size={16} />Artist Profile</button><button className="button" type="button" onClick={() => setPanel({ kind: 'reset' })}><RotateCcw size={16} />Reset Demo Data</button></div>
  </div>
}

function Help() {
  return <div className="utility-content help-content">
    <p>AFTERTONE is an independent prototype for The Moon Devs creative challenge. All artist activity and analytics are fictional.</p>
    <details><summary>How do I preview my releases?</summary><p>Choose Play Preview on a release. The bottom player stays available as you move through the studio.</p></details>
    <details><summary>Where are my changes saved?</summary><p>The demo saves your releases, readiness, and sidebar preference in this browser. Reset Demo Data restores the original catalogue and resets the dates.</p></details>
    <details><summary>Does scheduling publish music?</summary><p>Scheduling adds a date and checklist to this local workspace. It does not send music to a distributor.</p></details>
    <details><summary>How are audience numbers calculated?</summary><p>Views are summed by day. Unique listeners are deduplicated across the selected period. Growth compares with the immediately preceding period of the same length.</p></details>
  </div>
}

function Reset({ onDismiss }) {
  const { reset } = useStudio()
  const { resetPlayer } = usePlayer()
  return <div className="utility-content">
    <p>This will replace your saved releases, scheduled dates, readiness updates, and preferences with a fresh demo.</p>
    <div className="form-actions"><button className="button" type="button" data-initial-focus onClick={onDismiss}>Cancel</button><button className="button button-primary" type="button" onClick={() => { resetPlayer(); reset() }}>Reset Demo Data</button></div>
  </div>
}

export default function StudioPanels() {
  const { panel, setPanel, openRelease, releases, toast, capture } = useStudio()
  if (!panel) return null
  const dismiss = () => setPanel(null)
  const release = releases.find(({ id }) => id === panel.id)
  const panels = {
    release: { title: 'Release Details', variant: 'drawer', content: release && <ReleaseDetails release={release} /> },
    edit: {
      title: release ? 'Edit Release' : panel.status === 'Scheduled' ? 'Schedule Release' : 'New Release',
      variant: 'modal',
      content: <ReleaseForm release={release} initialStatus={panel.status} onCancel={release ? () => openRelease(release.id) : dismiss} />,
    },
    search: { title: 'Search Releases', variant: 'search', content: <SearchPanel /> },
    notifications: { title: 'Notifications', variant: 'utility', content: <Notifications /> },
    settings: { title: 'Settings', variant: 'utility', content: <SettingsPanel /> },
    profile: { title: 'Artist Profile', variant: 'utility', content: <Profile /> },
    help: { title: 'Help & Support', variant: 'utility', content: <Help /> },
    reset: { title: 'Reset Demo Data', variant: 'modal', content: <Reset onDismiss={dismiss} /> },
    nav: { title: 'Navigation', variant: 'nav', content: <><Wordmark onChoose={dismiss} /><NavItems onChoose={dismiss} /></> },
  }
  const { title, variant, content } = panels[panel.kind]
  const close = panel.kind === 'edit' && release ? () => openRelease(release.id) : dismiss
  return <Overlay key={panel.kind + (panel.id ?? '')} title={title} variant={variant} onDismiss={close}>
    {panel.kind === 'release' && toast && !capture && <div className="toast overlay-feedback" role="status">{toast}</div>}
    {content}
  </Overlay>
}
