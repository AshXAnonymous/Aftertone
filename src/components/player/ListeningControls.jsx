import { Pause, Play, Repeat1, Shuffle, SkipBack, SkipForward } from 'lucide-react'
import { usePlayer } from '../../context/PlayerContext'
import VolumeControl from './VolumeControl'

export default function ListeningControls() {
  const { playing, toggle, skip, shuffle, repeat, toggleShuffle, toggleRepeat, queue } = usePlayer()
  const PlayIcon = playing ? Pause : Play
  const playLabel = playing ? 'Pause playback' : 'Start playback'

  return <div className="listening-transport">
    <div className="listening-transport-group" role="group" aria-label="Playback controls">
      <button className="icon-button listening-mode" type="button" aria-label="Shuffle" aria-pressed={shuffle} title={shuffle ? 'Turn shuffle off' : 'Turn shuffle on'} disabled={!shuffle && queue.length < 2} onClick={toggleShuffle}><Shuffle size={19} /></button>
      <button className="icon-button listening-skip" type="button" aria-label="Previous track" title="Previous track" onClick={() => skip(-1)}><SkipBack size={21} /></button>
      <button className="icon-button listening-play" type="button" aria-label={playLabel} title={playLabel} onClick={() => toggle()}><PlayIcon size={24} fill="currentColor" /></button>
      <button className="icon-button listening-skip" type="button" aria-label="Next track" title="Next track" onClick={() => skip(1)}><SkipForward size={21} /></button>
      <button className="icon-button listening-mode" type="button" aria-label="Repeat current track" aria-pressed={repeat} title={repeat ? 'Turn repeat off' : 'Repeat current track'} onClick={toggleRepeat}><Repeat1 size={20} /></button>
    </div>
    <VolumeControl className="listening-volume" />
  </div>
}
