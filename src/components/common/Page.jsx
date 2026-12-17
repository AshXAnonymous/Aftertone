import { motion, useReducedMotion } from 'motion/react'
import { capture } from '../../context/StudioContext'

export function Page({ children, className = '' }) {
  const reduceMotion = useReducedMotion() || capture
  return <motion.main
    id="main-content"
    tabIndex={-1}
    className={'page ' + className}
    initial={reduceMotion ? false : { opacity: 0, y: 6 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: reduceMotion ? 0 : 0.24 }}
  >{children}</motion.main>
}

export function PageHeading({ title, subtitle, children }) {
  return <header className="page-heading">
    <div><h1>{title}</h1><p>{subtitle}</p></div>
    {children && <div className="page-actions">{children}</div>}
  </header>
}
