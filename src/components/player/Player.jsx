import { Maximize2, Pause, Play, SkipBack, SkipForward } from 'lucide-react'
import { usePlayer } from '../../context/PlayerContext'
import { nowPlayingPath } from '../../context/StudioContext'
import { artistName } from '../../data/releases'
import { playbackTime } from '../../utils/player'
import Artwork from '../common/Artwork'
import { StudioLink } from '../common/Controls'
import VolumeControl from './VolumeControl'

const playerEntry = { fromWorkspace: true }

export default function Player() {
  const { track, playing, time, duration, error, toggle, skip, seek } = usePlayer()
  const PlayIcon = playing ? Pause : Play
  return <section className="player" aria-label="Audio preview player">
    <div className="player-track">
      {track && <StudioLink to={nowPlayingPath} state={playerEntry} className="player-artwork-link" aria-label={'Open Now Playing for ' + track.title} title="Open Now Playing"><Artwork art={track.art} decorative eager /></StudioLink>}
      <div><strong>{track?.title || 'Audio preview'}</strong><span>{track ? artistName : 'No preview selected'}</span></div>
    </div>
    <div className="player-center">
      <div className="player-controls">
        <button className="icon-button" type="button" aria-label="Previous track" disabled={!track} onClick={() => skip(-1)}><SkipBack size={17} fill="currentColor" /></button>
        <button className="icon-button player-play" type="button" aria-label={playing ? 'Pause playback' : 'Start playback'} disabled={!track} onClick={() => toggle()}><PlayIcon size={17} fill="currentColor" /></button>
        <button className="icon-button" type="button" aria-label="Next track" disabled={!track} onClick={() => skip(1)}><SkipForward size={17} fill="currentColor" /></button>
      </div>
      <div className="player-timeline">
        <span>{playbackTime(time)}</span>
        <input type="range" className="slider" min="0" max={duration || 1} step="0.01" disabled={!duration} value={duration ? Math.min(time, duration) : 0} style={{ '--progress': (duration ? time / duration * 100 : 0) + '%' }} onChange={(event) => seek(Number(event.target.value))} aria-label="Seek audio" aria-valuetext={playbackTime(time) + ' of ' + playbackTime(duration)} />
        <span>{playbackTime(duration)}</span>
      </div>
    </div>
    <VolumeControl className="player-volume">
      <StudioLink to={nowPlayingPath} state={playerEntry} className="icon-button player-expand" aria-label="Expand player" title="Expand player"><Maximize2 size={16} /></StudioLink>
    </VolumeControl>
    {error && <p className="player-error" role="status">{error}</p>}
  </section>
}
