import { mkdir, writeFile } from 'node:fs/promises'

const sampleRate = 22050
const tau = Math.PI * 2
const directory = new URL('../public/audio/', import.meta.url)

const pieces = [
  { name: 'after-hours', bpm: 82, chords: [[45, 60, 64, 67], [41, 57, 60, 64], [48, 55, 59, 64], [43, 57, 60, 65]], riff: [2, 3, 1, 2, 3, 2, 1, 3], color: 0.24, beat: 0.8 },
  { name: 'parallel-dreams', bpm: 94, chords: [[40, 55, 59, 62], [43, 57, 62, 66], [38, 54, 57, 64], [45, 55, 59, 61]], riff: [1, 2, 3, 2, 1, 3, 2, 3], color: 0.42, beat: 0.72 },
  { name: 'silent-frequencies', bpm: 72, chords: [[50, 57, 60, 65], [46, 57, 62, 65], [41, 53, 60, 64], [48, 55, 62, 64]], riff: [2, 1, 3, 2, 1, 2, 3, 1], color: 0.12, beat: 0.39 },
  { name: 'somewhere-else', bpm: 103, chords: [[42, 57, 61, 64], [38, 54, 57, 61], [45, 56, 59, 64], [40, 54, 59, 63]], riff: [1, 3, 2, 3, 3, 2, 1, 2], color: 0.51, beat: 0.92 },
  { name: 'fragments', bpm: 87, chords: [[44, 59, 63, 66], [40, 56, 63, 66], [47, 54, 58, 63], [42, 56, 59, 65]], riff: [3, 2, 3, 1, 2, 3, 2, 1], color: 0.28, beat: 0.58 },
  { name: 'midnight-echoes', bpm: 90, chords: [[48, 55, 58, 63], [44, 55, 60, 63], [46, 53, 57, 62], [43, 58, 62, 65]], riff: [2, 3, 2, 1, 3, 2, 3, 1], color: 0.38, beat: 1 },
  { name: 'lost-in-sound', bpm: 75, chords: [[43, 58, 62, 65], [39, 55, 62, 65], [46, 57, 62, 65], [41, 57, 60, 67]], riff: [1, 3, 2, 1, 3, 2, 1, 2], color: 0.18, beat: 0.52 },
]

const frequency = (note) => 440 * 2 ** ((note - 69) / 12)
const tone = (hz, time) => Math.sin(tau * hz * time)

function keys(hz, time, brightness) {
  const envelope = Math.min(1, time / 0.016) * Math.exp(-time * 3.1)
  return envelope * (tone(hz, time) + brightness * tone(hz * 2.003, time) * Math.exp(-time * 3) + 0.12 * tone(hz * 3.994, time) * Math.exp(-time * 6))
}

function makeWave({ bpm, chords, riff, color, beat }) {
  const pulse = 60 / bpm
  const bar = pulse * 4
  const length = bar * 8
  const count = Math.floor(length * sampleRate)
  const hz = chords.map((chord) => chord.map(frequency))
  const pcm = Buffer.alloc(44 + count * 2)
  const put16 = (offset, value) => pcm.writeUInt16LE(value, offset)
  const put32 = (offset, value) => pcm.writeUInt32LE(value, offset)
  pcm.write('RIFF', 0)
  put32(4, pcm.length - 8)
  pcm.write('WAVEfmt ', 8)
  put32(16, 16)
  put16(20, 1)
  put16(22, 1)
  put32(24, sampleRate)
  put32(28, sampleRate * 2)
  put16(32, 2)
  put16(34, 16)
  pcm.write('data', 36)
  put32(40, count * 2)

  let seed = 71
  for (let index = 0; index < count; index += 1) {
    const t = index / sampleRate
    const measure = Math.floor(t / bar)
    const inBar = t % bar
    const chord = hz[measure % hz.length]
    const stepLength = pulse / 2
    const step = Math.min(7, Math.floor(inBar / stepLength))
    const leadTime = inBar % stepLength
    const chordEnvelope = Math.min(1, inBar / 0.24, (bar - inBar) / 0.32)
    const modulation = tone(0.42, t) * 0.17
    const pad = chordEnvelope * chord.reduce((sum, value) => sum + tone(value, t) + 0.28 * tone(value * 1.003, t + modulation), 0) * 0.038
    const lead = 0.135 * keys(chord[riff[step]] * (step % 3 === 0 ? 2 : 1), leadTime, color)
    const delay = t >= 0.26 ? 0.042 * keys(chord[riff[(step + 7) % 8]], (inBar + stepLength - 0.26) % stepLength, color) : 0
    const bass = 0.105 * chordEnvelope * tone(chord[0] / 2, t) * (0.7 + 0.3 * Math.cos(tau * leadTime / stepLength))
    const kickTime = inBar % (pulse * 2)
    const kick = 0.25 * beat * Math.sin(tau * (41 * kickTime + 4.2 * (1 - Math.exp(-kickTime * 15)))) * Math.exp(-kickTime * 17) * Math.min(1, kickTime * 1700)
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    const shaker = (seed / 2147483648 - 1) * Math.exp(-leadTime * 31) * Math.min(1, leadTime * 3500) * (step % 2 ? 0.048 : 0.013) * beat
    const room = Math.min(1, t / 0.42, (length - t) / 1.25)
    pcm.writeInt16LE(Math.round(Math.tanh(pad + lead + delay + bass + kick + shaker) * room * 31500), 44 + index * 2)
  }
  return pcm
}

await mkdir(directory, { recursive: true })
const durations = {}
for (const piece of pieces) {
  const audio = makeWave(piece)
  const file = piece.name + '.wav'
  await writeFile(new URL(file, directory), audio)
  durations['/audio/' + file] = audio.readUInt32LE(40) / audio.readUInt32LE(28)
}
await writeFile(new URL('../src/data/previewDurations.json', import.meta.url), JSON.stringify(durations, Object.keys(durations).sort(), 2) + '\n')
