import { Volume2, VolumeX } from 'lucide-react'
import { usePlayer } from '../../context/PlayerContext'

export default function VolumeControl({ className, children }) {
  const { volume, muted, changeVolume, toggleMute } = usePlayer()
  const quiet = muted || volume === 0
  const VolumeIcon = quiet ? VolumeX : Volume2
  const action = quiet ? 'Unmute audio' : 'Mute audio'
  const level = quiet ? 0 : volume
  const percentage = Math.round(level * 100) + '%'

  return <div className={className}>
    <button className="icon-button" type="button" aria-label={action} title={action} onClick={toggleMute}><VolumeIcon size={17} /></button>
    <input type="range" className="slider" min="0" max="1" step="0.02" value={level} style={{ '--progress': percentage }} onChange={(event) => changeVolume(Number(event.target.value))} aria-label="Volume" aria-valuetext={percentage} />
    {children}
  </div>
}
