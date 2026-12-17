import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { artworks } from '../../data/releases'
import { capture } from '../../context/StudioContext'
import Artwork from '../common/Artwork'

function ArtworkLayer({ art, still }) {
  if (still) return <div className="listening-art-layer"><Artwork art={art} decorative eager /></div>
  return <AnimatePresence initial={false}>
    <motion.div
      className="listening-art-layer"
      key={art}
      initial={{ opacity: 0, scale: 1.025 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.26, ease: 'easeOut' }}
    ><Artwork art={art} decorative eager /></motion.div>
  </AnimatePresence>
}

export default function ListeningArtwork({ track, spinning }) {
  const reduceMotion = useReducedMotion()
  const still = reduceMotion || capture

  function tilt(event) {
    if (still || event.pointerType !== 'mouse' || !window.matchMedia('(min-width: 681px) and (hover: hover) and (pointer: fine)').matches) return
    const stage = event.currentTarget
    const { top, left, height, width } = stage.getBoundingClientRect()
    stage.style.setProperty('--record-tilt-x', ((0.5 - (event.clientY - top) / height) * 5) + 'deg')
    stage.style.setProperty('--record-tilt-y', (((event.clientX - left) / width - 0.5) * 5) + 'deg')
  }

  function clearTilt(event) {
    event.currentTarget.style.removeProperty('--record-tilt-x')
    event.currentTarget.style.removeProperty('--record-tilt-y')
  }

  return <figure className="listening-stage grain" role="img" aria-label={artworks[track.art] ?? 'Release artwork'} onPointerMove={tilt} onPointerLeave={clearTilt}>
    <div className="listening-record-assembly">
      <div className="listening-vinyl-position">
        <div className={'listening-vinyl' + (spinning ? ' listening-vinyl-spinning' : '')}>
          <div className="listening-vinyl-label"><ArtworkLayer art={track.art} still={still} /></div>
        </div>
      </div>
      <div className="listening-cover"><ArtworkLayer art={track.art} still={still} /></div>
    </div>
  </figure>
}
