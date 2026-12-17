import { createContext, useContext } from 'react'

export const StudioContext = createContext(null)
export const useStudio = () => useContext(StudioContext)
export const capture = new URLSearchParams(window.location.search).get('capture') === 'true'
export const nowPlayingPath = '/now-playing'
export const studioPath = (path) => path + (capture ? '?capture=true' : '')
