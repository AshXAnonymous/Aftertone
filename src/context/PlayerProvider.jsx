import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PlayerContext } from './PlayerContext'
import { useStudio } from './StudioContext'

const storageKey = 'aftertone-player-v1'
const defaults = { order: [], excluded: [], shuffleOrder: null, repeat: false, favourites: [], history: [] }

function readPreferences() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (!saved) return defaults
    const list = (value) => Array.isArray(value) ? [...new Set(value.filter((id) => typeof id === 'string'))] : []
    return {
      order: list(saved.order),
      excluded: list(saved.excluded),
      shuffleOrder: Array.isArray(saved.shuffleOrder) ? list(saved.shuffleOrder) : null,
      repeat: saved.repeat === true,
      favourites: list(saved.favourites),
      history: list(saved.history).slice(0, 24),
    }
  } catch {
    return defaults
  }
}

function orderedTracks(catalogue, { order, shuffleOrder, excluded }) {
  const remaining = new Map(catalogue.filter(({ id }) => !excluded.includes(id)).map((track) => [track.id, track]))
  const arranged = []
  for (const id of shuffleOrder ?? order) {
    if (!remaining.has(id)) continue
    arranged.push(remaining.get(id))
    remaining.delete(id)
  }
  return [...arranged, ...remaining.values()]
}

function shuffledIds(ids) {
  const result = [...ids]
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1))
    const value = result[index]
    result[index] = result[swap]
    result[swap] = value
  }
  return result
}

export default function PlayerProvider({ children }) {
  const { releases, latest } = useStudio()
  const audio = useRef(null)
  const trackId = useRef(null)
  const request = useRef(0)
  const [preferences, setPreferences] = useState(readPreferences)
  const { order, excluded, shuffleOrder, repeat, favourites, history } = preferences
  const catalogue = useMemo(() => releases.filter((release) => release.audio), [releases])
  const queue = useMemo(() => orderedTracks(catalogue, { order, excluded, shuffleOrder }), [catalogue, order, excluded, shuffleOrder])
  const defaultTrack = queue.find(({ id }) => id === latest?.id) ?? queue[0] ?? catalogue[0]

  const [selectedId, setSelectedId] = useState(() => defaultTrack?.id ?? null)
  const [playing, setPlaying] = useState(false)
  const [loading, setLoading] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [volume, setVolume] = useState(0.8)
  const [muted, setMuted] = useState(false)
  const [error, setError] = useState('')
  const track = catalogue.find(({ id }) => id === selectedId) ?? defaultTrack
  const trackIndex = queue.findIndex(({ id }) => id === track?.id)
  const shuffle = shuffleOrder !== null
  const getCurrentTime = useCallback(() => audio.current?.currentTime ?? 0, [])

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(preferences))
    } catch {
      // Preferences are still available for this session.
    }
  }, [preferences])

  const loadTrack = useCallback((release) => {
    const player = audio.current
    if (!release?.audio || (trackId.current === release.id && player.getAttribute('src') === release.audio && !player.error)) return
    player.pause()
    trackId.current = release.id
    setPlaying(false)
    setLoading(true)
    setTime(0)
    setDuration(0)
    setError('')
    player.src = release.audio
  }, [])

  useEffect(() => {
    audio.current.volume = 0.8
  }, [])

  useEffect(() => {
    loadTrack(track)
  }, [track, loadTrack])

  function select(release, shouldPlay = true) {
    if (!release?.audio) return
    const player = audio.current
    const playRequest = ++request.current
    setSelectedId(release.id)
    if (excluded.includes(release.id)) {
      setPreferences((old) => ({ ...old, excluded: old.excluded.filter((id) => id !== release.id) }))
    }
    loadTrack(release)
    if (shouldPlay) {
      setError('')
      if (player.readyState < 3) setLoading(true)
      player.play().catch((reason) => {
        if (playRequest === request.current && reason.name !== 'AbortError') {
          setPlaying(false)
          setLoading(false)
          setError('Audio preview could not play. Try another release.')
        }
      })
    }
  }

  function toggle(release = track) {
    if (!release?.audio) return
    const player = audio.current
    if (trackId.current === release.id && !player.paused) {
      request.current += 1
      player.pause()
    } else {
      select(release)
    }
  }

  function seek(value) {
    const player = audio.current
    if (!Number.isFinite(value) || !Number.isFinite(player.duration)) return
    player.currentTime = Math.max(0, Math.min(player.duration, value))
    setTime(player.currentTime)
  }

  function skip(direction, ended = false) {
    const player = audio.current
    const nextIndex = trackIndex + direction
    if (!queue.length || (ended && (trackIndex < 0 || nextIndex >= queue.length))) return
    if (direction < 0 && player.currentTime > 3) {
      seek(0)
      return
    }
    const next = queue[(nextIndex + queue.length) % queue.length]
    if (next.id === trackId.current) seek(0)
    select(next, ended || !player.paused)
  }

  function changeVolume(value) {
    const player = audio.current
    player.volume = value
    if (value) player.muted = false
    setVolume(value)
    setMuted(player.muted)
  }

  function toggleMute() {
    const player = audio.current
    if (!player.volume) {
      changeVolume(0.6)
    } else {
      player.muted = !player.muted
      setMuted(player.muted)
    }
  }

  function toggleFavourite(id) {
    setPreferences((old) => ({
      ...old,
      favourites: old.favourites.includes(id) ? old.favourites.filter((entry) => entry !== id) : [...old.favourites, id],
    }))
  }

  function toggleShuffle() {
    if (!track || (!shuffle && queue.length < 2)) return
    const nextOrder = shuffle ? null : [track.id, ...shuffledIds(queue.filter(({ id }) => id !== track.id).map(({ id }) => id))]
    setPreferences((old) => ({ ...old, shuffleOrder: nextOrder }))
  }

  function moveQueuedTrack(id, direction) {
    const index = queue.findIndex((entry) => entry.id === id)
    const target = index + direction
    if (index <= trackIndex || target <= trackIndex || target >= queue.length) return
    const nextOrder = queue.map((entry) => entry.id)
    nextOrder.splice(index, 1)
    nextOrder.splice(target, 0, id)
    setPreferences((old) => ({ ...old, [shuffle ? 'shuffleOrder' : 'order']: nextOrder }))
  }

  function removeQueuedTrack(id) {
    if (!queue.slice(trackIndex + 1).some((entry) => entry.id === id)) return
    setPreferences((old) => ({ ...old, excluded: [...old.excluded, id] }))
  }

  function resetQueue() {
    setPreferences((old) => ({ ...old, order: [], excluded: [], shuffleOrder: null }))
  }

  function onPlaying() {
    if (audio.current.paused || !trackId.current) return
    const id = trackId.current
    setPlaying(true)
    setLoading(false)
    setPreferences((old) => old.history[0] === id ? old : {
      ...old,
      history: [id, ...old.history.filter((entry) => entry !== id)].slice(0, 24),
    })
  }

  function resetPlayer() {
    const player = audio.current
    request.current += 1
    player.pause()
    trackId.current = null
    player.removeAttribute('src')
    player.load()
    player.muted = false
    player.volume = 0.8
    setSelectedId(null)
    setPlaying(false)
    setLoading(false)
    setTime(0)
    setDuration(0)
    setError('')
    setMuted(false)
    setVolume(0.8)
    setPreferences(defaults)
  }

  return (
    <PlayerContext.Provider value={{
      track, playing, loading, time, duration, volume, muted, error, toggle, skip, seek, changeVolume, toggleMute, resetPlayer, getCurrentTime,
      isPlaying: (id) => playing && trackId.current === id,
      shuffle, repeat, toggleShuffle, toggleRepeat: () => setPreferences((old) => ({ ...old, repeat: !old.repeat })),
      favourites, toggleFavourite,
      queue, upcoming: queue.slice(trackIndex + 1), recent: history.map((id) => catalogue.find((entry) => entry.id === id)).filter(Boolean),
      queueEdited: Boolean(order.length || excluded.length || shuffle),
      moveQueuedTrack, removeQueuedTrack, resetQueue,
    }}>
      <audio
        ref={audio}
        preload="metadata"
        loop={repeat}
        onPlay={(event) => { if (!event.currentTarget.paused) setPlaying(true) }}
        onPlaying={onPlaying}
        onWaiting={(event) => { if (!event.currentTarget.paused) setLoading(true) }}
        onPause={(event) => { if (event.currentTarget.paused) { setPlaying(false); setLoading(false) } }}
        onEnded={(event) => { if (event.currentTarget.ended) { setPlaying(false); skip(1, true) } }}
        onLoadedMetadata={(event) => {
          const player = event.currentTarget
          setDuration(Number.isFinite(player.duration) ? player.duration : 0)
          if (player.paused) setLoading(false)
        }}
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onError={(event) => {
          if (!trackId.current || !event.currentTarget.error) return
          setError('Audio preview unavailable.')
          setPlaying(false)
          setLoading(false)
        }}
      />
      {children}
    </PlayerContext.Provider>
  )
}
