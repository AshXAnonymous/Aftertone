import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import { usePlayer } from '../../context/PlayerContext'
import { capture } from '../../context/StudioContext'
import { illustrativePeaks, loadWaveform, waveformSamples } from '../../utils/waveform'
import { playbackTime, previewDuration } from '../../utils/player'

const barSpacing = 5
const drawingWidth = waveformSamples * barSpacing
const clamp = (value, max) => Math.max(0, Math.min(value, max))

function waveformPath(peaks) {
  return peaks.map((peak, index) => {
    const x = (index + 0.5) * barSpacing
    const height = Math.max(1, peak * 27)
    return 'M' + x + ' ' + (32 - height).toFixed(2) + 'v' + (height * 2).toFixed(2)
  }).join('')
}

export default function ListeningWaveform({ track }) {
  const { time, duration, seek, playing, loading, error, getCurrentTime } = usePlayer()
  const reducedMotion = useReducedMotion()
  const clipId = useId().replace(/[^a-z0-9_-]/gi, '') + '-preview-progress'
  const playedWidth = useRef(null)
  const source = track.audio
  const [decoded, setDecoded] = useState(null)
  const [hover, setHover] = useState(null)
  const [capturedTime, setCapturedTime] = useState(time)
  const total = duration || previewDuration(track)
  const displayedTime = clamp(capture ? capturedTime : time, total)
  const enabled = duration > 0 && !error
  const path = useMemo(() => waveformPath(decoded ?? illustrativePeaks(source)), [decoded, source])

  useEffect(() => {
    let active = true
    loadWaveform(source).then((peaks) => {
      if (active) setDecoded(peaks)
    }).catch(() => {
      // The stable illustrative waveform remains usable with the native timeline.
    })
    return () => { active = false }
  }, [source])

  useEffect(() => {
    if (capture || reducedMotion || !playing || !duration) return
    let frame
    function draw() {
      playedWidth.current?.setAttribute('width', String(drawingWidth * clamp(getCurrentTime() / duration, 1)))
      frame = requestAnimationFrame(draw)
    }
    frame = requestAnimationFrame(draw)
    return () => cancelAnimationFrame(frame)
  }, [duration, playing, reducedMotion, getCurrentTime])

  function setTime(value) {
    seek(value)
    if (capture) setCapturedTime(clamp(value, duration))
  }

  function seekByKey(event) {
    const jumps = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageDown: -5, PageUp: 5 }
    const jump = jumps[event.key]
    if (jump === undefined && event.key !== 'Home' && event.key !== 'End') return
    event.preventDefault()
    if (event.key === 'Home') setTime(0)
    else if (event.key === 'End') setTime(duration)
    else setTime((capture ? displayedTime : getCurrentTime()) + jump)
  }

  function pointerPosition(event) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    return clamp((event.clientX - left) / width, 1)
  }

  function startSeek(event) {
    if (!enabled || !event.isPrimary || event.button !== 0) return
    event.preventDefault()
    const input = event.currentTarget
    input.focus({ preventScroll: true })
    input.setPointerCapture(event.pointerId)
    setTime(pointerPosition(event) * duration)
  }

  function movePointer(event) {
    if (!enabled) return
    const position = pointerPosition(event)
    if (event.currentTarget.hasPointerCapture(event.pointerId)) setTime(position * duration)
    if (!capture && event.pointerType !== 'touch') setHover(position)
  }

  function endSeek(event) {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) setTime(pointerPosition(event) * duration)
  }

  return <section className="listening-waveform" aria-label="Preview timeline">
    <div className="listening-waveform-track" data-waveform-source={decoded ? 'audio' : 'illustrative'}>
      <svg viewBox={'0 0 ' + drawingWidth + ' 64'} preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <defs><clipPath id={clipId}><rect ref={playedWidth} width={total ? drawingWidth * displayedTime / total : 0} height="64" /></clipPath></defs>
        <path className="listening-wave-base" d={path} />
        <path className="listening-wave-played" d={path} clipPath={'url(#' + clipId + ')'} />
      </svg>
      <input
        className="listening-seek"
        type="range"
        min="0"
        max={duration || 1}
        step="any"
        value={enabled ? displayedTime : 0}
        disabled={!enabled}
        aria-label="Seek audio"
        aria-valuetext={playbackTime(displayedTime) + ' of ' + playbackTime(total)}
        onChange={(event) => setTime(Number(event.target.value))}
        onKeyDown={seekByKey}
        onPointerDown={startSeek}
        onPointerMove={movePointer}
        onPointerUp={endSeek}
        onPointerLeave={() => setHover(null)}
      />
      {hover !== null && enabled && <span className="listening-wave-tip" aria-hidden="true" style={{ '--wave-position': hover * 100 + '%' }}>{playbackTime(total * hover)}</span>}
    </div>
    <div className="listening-wave-time">
      <span>{playbackTime(displayedTime)}</span>
      <span className={error ? 'listening-media-error' : undefined} role="status">{error || (loading ? 'Loading preview…' : '')}</span>
      <span>{total ? playbackTime(total) : '–:––'}</span>
    </div>
  </section>
}
