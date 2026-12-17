export const waveformSamples = 112

const cache = new Map()
let decoder

async function decodePeaks(source) {
  const AudioDecoder = window.OfflineAudioContext || window.webkitOfflineAudioContext
  if (!AudioDecoder) throw new Error('Web Audio decoding is unavailable.')

  const response = await fetch(source, { mode: 'same-origin' })
  if (!response.ok) throw new Error('The preview could not be loaded.')
  decoder ??= new AudioDecoder(1, 1, 44100)
  const audio = await decoder.decodeAudioData(await response.arrayBuffer())
  const peaks = Array(waveformSamples).fill(0)
  for (let channel = 0; channel < audio.numberOfChannels; channel += 1) {
    const samples = audio.getChannelData(channel)
    for (let index = 0; index < waveformSamples; index += 1) {
      const start = Math.floor(index * samples.length / waveformSamples)
      const end = Math.floor((index + 1) * samples.length / waveformSamples)
      let peak = peaks[index]
      for (let sample = start; sample < end; sample += 1) {
        peak = Math.max(peak, Math.abs(samples[sample]))
      }
      peaks[index] = peak
    }
  }
  const loudest = Math.max(...peaks, 0.001)
  return peaks.map((peak) => peak / loudest)
}

export function loadWaveform(source) {
  if (!cache.has(source)) {
    cache.set(source, decodePeaks(source).catch((error) => {
      cache.delete(source)
      throw error
    }))
  }
  return cache.get(source)
}

export function illustrativePeaks(source = '') {
  const seed = [...source].reduce((hash, character) => Math.imul(hash, 31) + character.charCodeAt(0), 0)
  return Array.from({ length: waveformSamples }, (_, index) => {
    const shape = (0.42 + 0.19 * Math.sin(index * 0.51 + seed) + 0.16 * Math.sin(index * 1.83 - seed)) * Math.min(1, index / 5, (waveformSamples - index) / 9)
    return Math.max(0.06, shape)
  })
}
