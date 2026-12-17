import { useLayoutEffect } from 'react'
import { Navigate, Route, Routes, useLocation, useMatch } from 'react-router-dom'
import { nowPlayingPath, studioPath, useStudio } from './context/StudioContext'
import StudioProvider from './context/StudioProvider'
import PlayerProvider from './context/PlayerProvider'
import { navigation, Sidebar, Topbar } from './components/navigation/Navigation'
import StudioPanels from './components/layout/StudioPanels'
import Player from './components/player/Player'
import Overview from './pages/Overview'
import Releases from './pages/Releases'
import Analytics from './pages/Analytics'
import UpcomingDrops from './pages/UpcomingDrops'
import NowPlaying from './pages/NowPlaying'
import './styles/listening.css'

function Shell() {
  const { pathname } = useLocation()
  const { capture, compactSidebar, panel, toast, storageAvailable, setPanel } = useStudio()
  const listening = Boolean(useMatch(nowPlayingPath))
  const title = listening ? 'Now Playing' : navigation.find(({ path }) => path === pathname)?.name || 'Overview'

  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    document.title = title + ' | AFTERTONE Artist Studio'
    setPanel(null)
  }, [title, setPanel])

  return <div className={'studio' + (compactSidebar ? ' studio-compact' : '') + (listening ? ' studio-listening' : '')} data-capture={capture || undefined}>
    <a href="#main-content" className="skip-link">Skip to content</a>
    <Sidebar />
    <div className="workspace">
      <Topbar title={title} />
      {!storageAvailable && <p role="status" className="storage-note">Browser storage is unavailable. Changes are kept for this session.</p>}
      <Routes>
        <Route path="/" element={<Overview />} />
        <Route path="/releases" element={<Releases />} />
        <Route path="/analytics" element={<Analytics />} />
        <Route path="/upcoming" element={<UpcomingDrops />} />
        <Route path={nowPlayingPath} element={<NowPlaying />} />
        <Route path="*" element={<Navigate replace to={studioPath('/')} />} />
      </Routes>
    </div>
    {!listening && <Player />}
    <StudioPanels />
    <div className="toast-region" role="status" aria-live="polite">{toast && !capture && !panel && <div className="toast">{toast}</div>}</div>
  </div>
}

export default function App() {
  return <StudioProvider><PlayerProvider><Shell /></PlayerProvider></StudioProvider>
}
