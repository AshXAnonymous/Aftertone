import { ArrowUpRight, Disc3 } from 'lucide-react'
import { usePlayer } from '../../context/PlayerContext'
import { useStudio } from '../../context/StudioContext'
import { compactNumber, fullDate, number } from '../../utils/dates'
import Artwork, { artworkUrl } from '../common/Artwork'
import { EmptyState, PlayRelease } from '../common/Controls'

export default function ReleaseHero() {
  const { latest, openRelease, performance, capture } = useStudio()
  const { isPlaying } = usePlayer()
  if (!latest) return <section className="panel"><EmptyState title="No published releases">Publish a release to feature it here.</EmptyState></section>
  const stats = performance.current.releases[latest.id]

  function tilt(event) {
    if (capture || event.pointerType !== 'mouse' || !window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return
    const item = event.currentTarget
    const bounds = item.getBoundingClientRect()
    item.style.setProperty('--tilt-x', ((0.5 - (event.clientY - bounds.top) / bounds.height) * 5) + 'deg')
    item.style.setProperty('--tilt-y', (((event.clientX - bounds.left) / bounds.width - 0.5) * 5) + 'deg')
  }

  return <section className="panel release-hero grain" aria-labelledby="latest-release-title">
    <div className="hero-landscape" style={{ backgroundImage: 'url(' + artworkUrl(latest.art) + ')' }} aria-hidden="true" />
    <div className="hero-copy">
      <div className="hero-eyebrow"><span aria-hidden="true" />Latest Release</div>
      <h2 id="latest-release-title">{latest.title}</h2>
      <p className="hero-meta"><Disc3 size={14} aria-hidden="true" />{latest.type}<span aria-hidden="true">·</span>{fullDate(latest.date)}</p>
      <div className="hero-actions">
        <PlayRelease release={latest} className="button-primary" />
        <button className="button button-ghost" type="button" onClick={() => openRelease(latest.id)}>View Release <ArrowUpRight size={15} /></button>
      </div>
      <dl className="hero-stats">
        <div><dt>Views</dt><dd title={number(stats.views)}>{compactNumber(stats.views)}</dd></div>
        <div><dt>Listeners</dt><dd title={number(stats.listeners)}>{compactNumber(stats.listeners)}</dd></div>
      </dl>
    </div>
    <div className="hero-sleeve" onPointerMove={tilt} onPointerLeave={(event) => { event.currentTarget.style.removeProperty('--tilt-x'); event.currentTarget.style.removeProperty('--tilt-y') }}>
      <div className={'vinyl ' + (isPlaying(latest.id) ? 'vinyl-playing' : '')} aria-hidden="true"><span /></div>
      <Artwork art={latest.art} className="hero-artwork" eager />
    </div>
  </section>
}
