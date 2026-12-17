import { ArrowDown, ArrowUp, ChevronDown, Pause, Play, X } from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { usePlayer } from '../../context/PlayerContext'
import { capture } from '../../context/StudioContext'
import { artistName } from '../../data/releases'
import { playbackTime, previewDuration } from '../../utils/player'
import Artwork from '../common/Artwork'

const tabs = ['Up Next', 'Recently Played']

function QueueRow({ release, active, playing, buffering, duration, toggle, children }) {
  const PlayIcon = playing ? Pause : Play
  const time = (active ? duration : 0) || previewDuration(release)

  return <li className={'listening-queue-row' + (active ? ' listening-queue-current' : '')}>
    <button className="listening-queue-track" type="button" aria-current={active ? 'true' : undefined} aria-label={(playing ? 'Pause ' : 'Play ') + release.title} aria-description={artistName + (time ? ', ' + playbackTime(time) : '')} onClick={() => toggle(release)}>
      <Artwork art={release.art} decorative />
      <span className="listening-queue-identity"><strong>{release.title}</strong><small>{artistName}</small></span>
      <span className="listening-queue-duration">{time ? playbackTime(time) : '–:––'}</span>
      <span className="listening-queue-action" aria-hidden="true">
        {playing && !buffering ? <span className="listening-equaliser"><i /><i /><i /><i /></span> : <PlayIcon size={15} />}
      </span>
    </button>
    {children}
  </li>
}

export default function ListeningQueue() {
  const { track, playing, loading, duration, toggle, upcoming, recent, queueEdited, moveQueuedTrack, removeQueuedTrack, resetQueue } = usePlayer()
  const [tab, setTab] = useState(0)
  const [expanded, setExpanded] = useState(capture)
  const [editing, setEditing] = useState(false)
  const [announcement, setAnnouncement] = useState('')
  const id = useId()
  const tabRefs = useRef([])
  const editButton = useRef(null)

  function navigateTabs(event, index) {
    const destinations = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }
    const target = destinations[event.key]
    if (target === undefined) return
    event.preventDefault()
    setTab(target)
    tabRefs.current[target].focus()
  }

  function trackRow(release, controls) {
    const active = release.id === track.id
    return <QueueRow key={release.id} release={release} active={active} playing={active && playing} buffering={loading} duration={duration} toggle={toggle}>{controls}</QueueRow>
  }

  function queueActions(release, index) {
    if (!editing) return null
    const move = (direction) => {
      moveQueuedTrack(release.id, direction)
      setAnnouncement(release.title + (direction < 0 ? ' moved earlier.' : ' moved later.'))
    }
    const remove = () => {
      removeQueuedTrack(release.id)
      setAnnouncement(release.title + ' removed from the queue.')
      editButton.current?.focus()
    }
    return <div className="listening-queue-actions" role="group" aria-label={'Manage ' + release.title}>
      <button className="icon-button" type="button" aria-label={'Move ' + release.title + ' earlier'} title="Move earlier" disabled={index === 0} onClick={() => move(-1)}><ArrowUp size={14} /></button>
      <button className="icon-button" type="button" aria-label={'Move ' + release.title + ' later'} title="Move later" disabled={index === upcoming.length - 1} onClick={() => move(1)}><ArrowDown size={14} /></button>
      <button className="icon-button" type="button" aria-label={'Remove ' + release.title + ' from queue'} title="Remove from queue" onClick={remove}><X size={14} /></button>
    </div>
  }

  return <section className="panel listening-queue" aria-label="Playback queue" data-expanded={expanded}>
    <button className="listening-queue-disclosure" type="button" aria-expanded={expanded} aria-controls={id + '-body'} onClick={() => setExpanded(!expanded)}>
      <span>Playback Queue</span>
      <small>{upcoming.length} {upcoming.length === 1 ? 'track' : 'tracks'} queued</small>
      <ChevronDown size={18} aria-hidden="true" />
    </button>
    <div className="listening-queue-body" id={id + '-body'}>
      <div className="listening-queue-heading">
        <div className="listening-tabs" role="tablist" aria-label="Queue and history">
          {tabs.map((label, index) => <button
            key={label}
            type="button"
            role="tab"
            id={id + '-tab-' + index}
            aria-controls={id + '-panel-' + index}
            aria-selected={tab === index}
            tabIndex={tab === index ? 0 : -1}
            ref={(node) => { tabRefs.current[index] = node }}
            onClick={() => setTab(index)}
            onKeyDown={(event) => navigateTabs(event, index)}
          >{label}</button>)}
        </div>
        {tab === 0 && (upcoming.length > 0 || editing || queueEdited) && <button
          type="button"
          className="listening-edit"
          aria-pressed={editing}
          ref={editButton}
          onClick={() => setEditing(!editing)}
        >{editing ? 'Done' : 'Edit queue'}</button>}
      </div>
      <div className="listening-queue-panel" role="tabpanel" id={id + '-panel-0'} aria-labelledby={id + '-tab-0'} hidden={tab !== 0}>
        <ol className="listening-queue-list">
          {trackRow(track)}
          {upcoming.map((release, index) => trackRow(release, queueActions(release, index)))}
        </ol>
        {!upcoming.length && <p className="listening-queue-empty">No tracks are queued after this preview.</p>}
        {editing && queueEdited && <button className="listening-restore" type="button" onClick={() => { resetQueue(); setAnnouncement('Catalogue order restored.'); editButton.current?.focus() }}>Restore catalogue order</button>}
      </div>
      <div className="listening-queue-panel" role="tabpanel" id={id + '-panel-1'} aria-labelledby={id + '-tab-1'} hidden={tab !== 1}>
        {recent.length ? <ol className="listening-queue-list">{recent.map((release) => trackRow(release))}</ol> : <p className="listening-queue-empty">Played previews will appear here.</p>}
      </div>
      <p className="sr-only" role="status">{announcement}</p>
    </div>
  </section>
}
