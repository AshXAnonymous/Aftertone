import { ArrowUpRight, Heart, Minimize2 } from 'lucide-react'
import { useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { usePlayer } from '../context/PlayerContext'
import { studioPath, useStudio } from '../context/StudioContext'
import { artistName } from '../data/releases'
import { fullDate, number } from '../utils/dates'
import { playbackTime, previewDuration } from '../utils/player'
import { EmptyState, Status } from '../components/common/Controls'
import { Page } from '../components/common/Page'
import ListeningArtwork from '../components/player/ListeningArtwork'
import ListeningControls from '../components/player/ListeningControls'
import ListeningQueue from '../components/player/ListeningQueue'
import ListeningWaveform from '../components/player/ListeningWaveform'

function ReleaseInformation({ track, duration }) {
  const { openRelease, performance, range } = useStudio()
  const stats = performance.current.releases[track.id]
  const length = duration || previewDuration(track)

  return <section className="listening-release" aria-labelledby="listening-release-heading">
    <header className="listening-release-heading"><h2 id="listening-release-heading">Release Info</h2><Status release={track} /></header>
    <dl className="listening-release-metrics">
      <div><dt>Views</dt><dd>{number(stats.views)}</dd></div>
      <div><dt>Listeners</dt><dd>{number(stats.listeners)}</dd></div>
      <div><dt>Duration</dt><dd>{length ? playbackTime(length) : '–:––'}</dd></div>
    </dl>
    <p className="listening-release-period">Audience totals · Last {range} days</p>
    <div className="listening-notes">
      <h3>Artist notes</h3>
      <p>{track.description || 'No notes for this release.'}</p>
    </div>
    <button className="text-link listening-details-link" type="button" onClick={() => openRelease(track.id)}>View Release Details <ArrowUpRight size={15} /></button>
  </section>
}

export default function NowPlaying() {
  const { track, playing, loading, duration, favourites, toggleFavourite } = usePlayer()
  const { state } = useLocation()
  const navigate = useNavigate()
  const favourite = Boolean(track && favourites.includes(track.id))

  useEffect(() => {
    document.getElementById('main-content')?.focus({ preventScroll: true })
  }, [])

  function minimise() {
    if (state?.fromWorkspace) navigate(-1)
    else navigate(studioPath('/'), { replace: true })
  }

  return <Page className="listening-page">
    <header className="listening-heading">
      <h1>Now Playing</h1>
      <button className="button listening-minimise" type="button" aria-label="Minimise player" title="Minimise player" onClick={minimise}><Minimize2 size={16} />Minimise</button>
    </header>
    {track ? <div className="listening-grid">
      <div className="listening-main">
        <ListeningArtwork track={track} spinning={playing && !loading} />
        <div className="listening-track-heading">
          <div>
            <h2>{track.title}</h2>
            <p><strong>{artistName}</strong><span>{track.type} <span aria-hidden="true">·</span> <time dateTime={track.date}>{fullDate(track.date)}</time></span></p>
          </div>
          <button
            className="icon-button listening-favourite"
            type="button"
            aria-label={'Favourite ' + track.title}
            aria-pressed={favourite}
            title={favourite ? 'Remove from favourites' : 'Add to favourites'}
            onClick={() => toggleFavourite(track.id)}
          ><Heart size={21} fill={favourite ? 'currentColor' : 'none'} /></button>
        </div>
        <ListeningWaveform key={track.audio} track={track} />
        <ListeningControls />
      </div>
      <div className="listening-context">
        <ListeningQueue />
        <ReleaseInformation track={track} duration={duration} />
      </div>
    </div> : <div className="panel"><EmptyState title="No previews available">Reset the demo in Artist Profile to restore the bundled previews.</EmptyState></div>}
  </Page>
}
