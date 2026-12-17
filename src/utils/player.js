import previewDurations from '../data/previewDurations.json'

export function playbackTime(seconds) {
  const whole = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0))
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0')
}

export function previewDuration(release) {
  return previewDurations[release?.audio] ?? 0
}
