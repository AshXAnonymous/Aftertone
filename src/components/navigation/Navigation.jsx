import { Activity, AudioLines, Bell, CalendarDays, ChevronDown, ChevronRight, CircleHelp, Disc3, LayoutGrid, Menu, PanelLeftClose, PanelLeftOpen, Search, Settings } from 'lucide-react'
import { useEffect } from 'react'
import { NavLink, useLocation, useMatch } from 'react-router-dom'
import { nowPlayingPath, studioPath, useStudio } from '../../context/StudioContext'
import { artistName } from '../../data/releases'
import { StudioLink } from '../common/Controls'

export const navigation = [
  { path: '/', name: 'Overview', icon: LayoutGrid },
  { path: '/releases', name: 'My Releases', icon: Disc3 },
  { path: '/analytics', name: 'Analytics', icon: Activity },
  { path: '/upcoming', name: 'Upcoming Drops', icon: CalendarDays },
  { path: nowPlayingPath, name: 'Now Playing', icon: AudioLines },
]

export function Wordmark({ onChoose }) {
  return <StudioLink to="/" className="wordmark" aria-label="Aftertone Artist Studio home" onClick={onChoose}>
    <strong>aftertone<span>.</span></strong><span>Artist Studio</span>
  </StudioLink>
}

export function NavItems({ onChoose }) {
  const { setPanel } = useStudio()
  const { state } = useLocation()
  const inPlayer = useMatch(nowPlayingPath)
  const playerEntry = inPlayer ? state : { fromWorkspace: true }
  return <div className="nav-content">
    <p className="nav-label">Workspace</p>
    <nav className="nav-links" aria-label="Workspace">
      {navigation.map(({ path, name, icon: Icon }) => <NavLink end={path === '/'} key={path} to={studioPath(path)} state={path === nowPlayingPath ? playerEntry : undefined} title={name} onClick={onChoose} className={({ isActive }) => 'nav-item' + (isActive ? ' nav-active' : '')}>
        <Icon size={18} strokeWidth={1.7} aria-hidden="true" /><span>{name}</span>
      </NavLink>)}
    </nav>
    <p className="nav-label secondary-label">Studio</p>
    <div className="nav-links">
      <button className="nav-item" type="button" title="Settings" onClick={() => setPanel({ kind: 'settings' })}><Settings size={18} strokeWidth={1.7} /><span>Settings</span></button>
      <button className="nav-item" type="button" title="Help & Support" onClick={() => setPanel({ kind: 'help' })}><CircleHelp size={18} strokeWidth={1.7} /><span>Help & Support</span></button>
    </div>
  </div>
}

export function Avatar() {
  return <span className="avatar" aria-hidden="true">AM</span>
}

export function Sidebar() {
  const { compactSidebar, toggleSidebar, setPanel } = useStudio()
  const CollapseIcon = compactSidebar ? PanelLeftOpen : PanelLeftClose
  return <aside className="sidebar grain" aria-label="Artist Studio sidebar">
    <div className="sidebar-top"><Wordmark /><StudioLink className="compact-wordmark" to="/" aria-label="Aftertone home">a<span>.</span></StudioLink></div>
    <NavItems />
    <div className="sidebar-bottom">
      <p className="sidebar-tagline">Your sound. Your story.</p>
      <button className="sidebar-artist" title={artistName} type="button" onClick={() => setPanel({ kind: 'profile' })}>
        <Avatar /><span><strong>{artistName}</strong><small>Demo workspace</small></span>
      </button>
      <button type="button" className="icon-button collapse-sidebar" onClick={toggleSidebar} title={compactSidebar ? 'Expand sidebar' : 'Collapse sidebar'} aria-label={compactSidebar ? 'Expand sidebar' : 'Collapse sidebar'}><CollapseIcon size={18} /></button>
    </div>
  </aside>
}

export function Topbar({ title }) {
  const { setPanel, scheduled, latest } = useStudio()

  useEffect(() => {
    function onSearch(event) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setPanel((current) => current ? current : { kind: 'search' })
      }
    }
    window.addEventListener('keydown', onSearch)
    return () => window.removeEventListener('keydown', onSearch)
  }, [setPanel])

  return <header className="topbar">
    <button className="icon-button mobile-menu" type="button" aria-label="Open navigation" onClick={() => setPanel({ kind: 'nav' })}><Menu size={22} /></button>
    <div className="breadcrumbs" aria-label="Current workspace page"><span>Workspace</span><ChevronRight size={13} aria-hidden="true" /><strong>{title}</strong></div>
    <div className="topbar-actions">
      <span className="demo-label">Demo data</span>
      <button className="top-search" type="button" aria-label="Search releases" aria-keyshortcuts="Control+K Meta+K" onClick={() => setPanel({ kind: 'search' })}><Search size={17} /><span>Search releases</span><kbd aria-hidden="true">{navigator.platform.startsWith('Mac') ? '⌘ K' : 'Ctrl K'}</kbd></button>
      <button className="icon-button notification-button" type="button" aria-label="Notifications" onClick={() => setPanel({ kind: 'notifications' })}><Bell size={19} />{(scheduled.length > 0 || latest) && <span aria-hidden="true" />}</button>
      <button className="top-profile" type="button" aria-label="Artist profile" onClick={() => setPanel({ kind: 'profile' })}><Avatar /><span>{artistName}</span><ChevronDown size={13} /></button>
    </div>
  </header>
}
