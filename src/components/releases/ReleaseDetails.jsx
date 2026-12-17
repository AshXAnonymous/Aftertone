import { useEffect, useRef, useState } from 'react'
import { CalendarDays, Disc3, Eye, Music2, Pencil, UsersRound } from 'lucide-react'
import { useStudio } from '../../context/StudioContext'
import { fullDate, number, rangeLabel } from '../../utils/dates'
import { artistName } from '../../data/releases'
import Artwork from '../common/Artwork'
import { Growth, PlayRelease, Status } from '../common/Controls'
import Readiness from '../upcoming/Readiness'

const tabs = ['Overview', 'Stats', 'Details']

export default function ReleaseDetails({ release }) {
  const { anchor, range, performance, setPanel } = useStudio()
  const [tab, setTab] = useState('Overview')
  const tabList = useRef(null)
  const [focusTab, setFocusTab] = useState(false)
  const current = performance.current.releases[release.id]
  const previous = performance.previous.releases[release.id]

  useEffect(() => {
    if (focusTab) tabList.current.querySelector('[aria-selected="true"]').focus()
  }, [tab, focusTab])

  function onTabKeys(event) {
    const index = tabs.indexOf(tab)
    const targetIndex = {
      ArrowLeft: (index + tabs.length - 1) % tabs.length, ArrowRight: (index + 1) % tabs.length,
      Home: 0, End: tabs.length - 1,
    }[event.key]
    if (targetIndex === undefined) return
    event.preventDefault()
    setFocusTab(true)
    setTab(tabs[targetIndex])
  }

  return <div className="release-details">
    <div className="detail-art-wrap"><Artwork art={release.art} eager /></div>
    <div className="detail-identity">
      <div><h3>{release.title}</h3><p>{artistName} <span>·</span> {release.type}</p></div>
      <Status release={release} />
    </div>
    <div className="detail-actions">
      <PlayRelease release={release} className="button-primary" />
      <button className="button" type="button" onClick={() => setPanel({ kind: 'edit', id: release.id })}><Pencil size={15} />Edit Release</button>
    </div>
    <dl className="detail-metrics">
      <div><dt><Eye size={15} />Views</dt><dd>{number(current.views)}</dd></div>
      <div><dt><UsersRound size={15} />Listeners</dt><dd>{number(current.listeners)}</dd></div>
    </dl>
    <div className="detail-tabs" role="tablist" ref={tabList} aria-label="Release sections">
      {tabs.map((label) => <button type="button" role="tab" key={label} tabIndex={label === tab ? 0 : -1} id={'release-tab-' + label} aria-selected={label === tab} aria-controls="release-tab-panel" onClick={() => setTab(label)} onKeyDown={onTabKeys}>{label}</button>)}
    </div>
    <section className="detail-section" id="release-tab-panel" role="tabpanel" tabIndex={0} aria-labelledby={'release-tab-' + tab}>
      {tab === 'Overview' && <>
        <h4>About this release</h4>
        <p>{release.description || 'No description has been added.'}</p>
        {release.status === 'Scheduled' && <Readiness release={release} />}
      </>}
      {tab === 'Stats' && <>
        <h4>Performance · {rangeLabel(anchor, range)}</h4>
        <p>Demo activity for this release compared with the preceding {range} days.</p>
        <dl className="detail-facts">
          <div><dt>Views</dt><dd>{number(current.views)} <Growth current={current.views} previous={previous.views} /></dd></div>
          <div><dt>Unique listeners</dt><dd>{number(current.listeners)} <Growth current={current.listeners} previous={previous.listeners} /></dd></div>
          <div><dt>Streams</dt><dd>{number(current.streams)} <Growth current={current.streams} previous={previous.streams} /></dd></div>
        </dl>
      </>}
      {tab === 'Details' && <>
        <h4>Release metadata</h4>
        <dl className="detail-facts">
          <div><dt><Disc3 size={16} />Format</dt><dd>{release.type}</dd></div>
          <div><dt><CalendarDays size={16} />Release date</dt><dd>{fullDate(release.date)}</dd></div>
          <div><dt><Music2 size={16} />Audio</dt><dd>{release.audio ? 'Original demo preview' : 'Unavailable'}</dd></div>
        </dl>
      </>}
    </section>
  </div>
}
