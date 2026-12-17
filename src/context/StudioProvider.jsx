import { useEffect, useMemo, useRef, useState } from 'react'
import { capture, StudioContext } from './StudioContext'
import { createDemo, scheduleFor } from '../data/releases'
import { performanceFor } from '../data/performance'

const storageKey = 'aftertone-workspace-v1'

function readWorkspace() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey))
    if (saved?.anchor && Array.isArray(saved.releases)) return saved
  } catch {
    // A blocked or invalid storage entry starts a fresh session.
  }
  return createDemo()
}

export default function StudioProvider({ children }) {
  const [workspace, setWorkspace] = useState(readWorkspace)
  const [range, setRange] = useState(30)
  const [now, setNow] = useState(() => new Date())
  const [panel, setPanel] = useState(null)
  const [toast, setToast] = useState('')
  const [storageAvailable, setStorageAvailable] = useState(true)
  const timer = useRef()
  const { releases, anchor, compactSidebar } = workspace

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(workspace))
    } catch {
      setStorageAvailable(false)
    }
  }, [workspace])

  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    if (capture) return
    const refresh = () => setNow(new Date())
    const interval = setInterval(refresh, 1000 * 15)
    document.addEventListener('visibilitychange', refresh)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [])

  const performance = useMemo(() => performanceFor(releases, anchor, range), [releases, anchor, range])
  const scheduled = useMemo(() => scheduleFor(releases), [releases])
  const latest = useMemo(() => releases.filter(({ status }) => status === 'Published').sort((a, b) => b.date.localeCompare(a.date))[0], [releases])

  function alert(message) {
    setToast(message)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(''), 3000)
  }

  function saveRelease(fields, id) {
    if (id) {
      setWorkspace((old) => ({
        ...old,
        releases: old.releases.map((release) => release.id === id ? { ...release, ...fields } : release),
      }))
      setPanel({ kind: 'release', id })
      alert('Release updated.')
      return
    }
    const newId = crypto.randomUUID()
    setWorkspace((old) => ({ ...old, releases: [...old.releases, { id: newId, ...fields, weight: 0, readiness: {} }] }))
    setPanel({ kind: 'release', id: newId })
    alert(fields.status === 'Scheduled' ? 'Release added to your schedule.' : 'Release added to your catalogue.')
  }

  function toggleCheck(id, key) {
    setWorkspace((old) => ({
      ...old,
      releases: old.releases.map((release) => release.id === id
        ? { ...release, readiness: { ...release.readiness, [key]: !release.readiness?.[key] } }
        : release),
    }))
  }

  function reset() {
    setWorkspace(createDemo())
    setRange(30)
    setPanel(null)
    alert('Demo workspace reset.')
  }

  return (
    <StudioContext.Provider value={{
      releases, scheduled, latest, anchor, now, range, setRange, performance, compactSidebar,
      toggleSidebar: () => setWorkspace((old) => ({ ...old, compactSidebar: !old.compactSidebar })),
      panel, setPanel, openRelease: (id) => setPanel({ kind: 'release', id }),
      saveRelease, toggleCheck, reset, capture, toast, storageAvailable,
    }}>
      {children}
    </StudioContext.Provider>
  )
}
