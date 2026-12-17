import { artworks } from '../../data/releases'

export const artworkUrl = (art) => '/artwork/' + (Object.hasOwn(artworks, art) ? art : 'after-hours') + '.jpg'

export default function Artwork({ art, className = '', decorative = false, eager = false }) {
  return <img className={'artwork ' + className} src={artworkUrl(art)} alt={decorative ? '' : (artworks[art] || 'Aftertone release artwork')} loading={eager ? 'eager' : 'lazy'} decoding="async" width="720" height="720" />
}
