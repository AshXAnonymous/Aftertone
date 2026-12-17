import { addDays, dateKey, localDate } from '../utils/dates'

export const artistName = 'Alex Morgan'
export const releaseTypes = ['Single', 'EP', 'Album']
export const releaseStatuses = ['Published', 'Scheduled', 'Draft']
export const checklist = [
  ['audio', 'Audio Master'],
  ['artwork', 'Artwork'],
  ['metadata', 'Metadata'],
  ['distribution', 'Distribution preparation'],
]

export const artworks = {
  'after-hours': 'Rocky coastline overlooking rolling surf at dusk',
  'parallel-dreams': 'Curving desert dunes in light and shadow',
  'silent-frequencies': 'Fog drifting over a forested alpine lake',
  'somewhere-else': 'Sunlight falling across a concrete stairway',
  'lost-in-sound': 'White surf curling across a dark sea',
  fragments: 'Angular fragments of dark slate',
  'midnight-echoes': 'A crescent moon over layered alpine peaks',
}

const catalogue = [
  { id: 'after-hours', title: 'After Hours', type: 'Single', offset: -8, weight: 1.32, description: 'A late-night instrumental built around soft keys, a slow pulse, and the feeling of watching the tide come in.' },
  { id: 'parallel-dreams', title: 'Parallel Dreams', type: 'EP', offset: -37, weight: 1.06, description: 'Dreamlike textures and unhurried rhythms, written across a series of quiet mornings.' },
  { id: 'silent-frequencies', title: 'Silent Frequencies', type: 'Album', offset: -63, weight: 0.92, description: 'A collection of piano sketches and ambient pieces shaped by stillness and distance.' },
  { id: 'somewhere-else', title: 'Somewhere Else', type: 'Single', offset: -94, weight: 0.61, description: 'A reflective synth piece with a looping bass motif and a slowly opening arrangement.' },
  { id: 'fragments', title: 'Fragments', type: 'EP', offset: -190, weight: 0.52, description: 'Small ideas collected over time, arranged into a set of spare instrumental pieces.' },
  { id: 'midnight-echoes', title: 'Midnight Echoes', type: 'Single', offset: 12, weight: 0, checks: [true, true, true, false], description: 'A moonlit instrumental with a restless arpeggio and a deep, spacious rhythm.' },
  { id: 'lost-in-sound', title: 'Lost in Sound', type: 'EP', offset: 26, weight: 0, checks: [true, true, false, false], description: 'An atmospheric EP shaped by reverb, field-inspired textures, and the pull of the ocean.' },
]

export function createDemo(date = new Date()) {
  const anchor = dateKey(date)
  return {
    anchor,
    compactSidebar: false,
    releases: catalogue.map(({ offset, checks, ...release }) => ({
      ...release,
      art: release.id,
      audio: '/audio/' + release.id + '.wav',
      date: dateKey(addDays(anchor, offset)),
      status: offset > 0 ? 'Scheduled' : 'Published',
      readiness: Object.fromEntries(checklist.map(([key], index) => [key, checks?.[index] ?? offset < 0])),
    })),
  }
}

export function statusFor(release, now = new Date()) {
  return release.status === 'Scheduled' && localDate(release.date) <= now ? 'Date passed' : release.status
}

export function scheduleFor(releases) {
  return releases.filter((release) => release.status === 'Scheduled').sort((a, b) => a.date.localeCompare(b.date))
}

export function readinessFor(release) {
  return Math.round(checklist.filter(([key]) => release.readiness?.[key]).length * 100 / checklist.length)
}
