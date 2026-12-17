import { addDays, dateKey, dayDistance } from '../utils/dates'

export const ranges = [7, 30, 90]
export const sources = [
  { name: 'Streaming platforms', share: 0.58, color: '#d24104' },
  { name: 'Social media', share: 0.24, color: '#ebdcc3' },
  { name: 'Direct links', share: 0.12, color: '#927e6a' },
  { name: 'Other', share: 0.06, color: '#524b41' },
]

const audienceSize = 90000
const dayShape = [0, 0.14, -0.19, 0.22, -0.1, 0.05, 0.2, -0.17, 0.07, 0.31, 0.06, -0.13, 0.09]

function dailyRelease(release, index, day, anchor) {
  if (day < release.date || !release.weight || release.status !== 'Published') return null
  const age = dayDistance(release.date, day)
  const offset = dayDistance(day, anchor)
  const dayFactor = dayShape[((offset + 182) % dayShape.length + dayShape.length) % dayShape.length]
  const trend = Math.max(0.42, 1.16 - offset * 0.005)
  const launch = 1 + 0.57 * Math.exp(-age / 14)
  const views = Math.round(1170 * release.weight * trend * launch * (1 + dayFactor + 0.09 * Math.sin(offset * 0.58 + index)))
  const streams = Math.floor(views * (0.68 + 0.07 * Math.cos(index)))
  const saves = Math.floor(streams * (0.08 + 0.015 * Math.sin(index + offset / 13)))
  const size = Math.floor(views * (0.61 + 0.04 * Math.sin(index)))
  const start = (((182 - offset) * 1741 + index * 647) % audienceSize + audienceSize) % audienceSize
  const end = start + size
  const windows = end > audienceSize ? [[start, audienceSize], [0, end - audienceSize]] : [[start, end]]
  return { views, streams, saves, windows }
}

function uniqueListeners(windows) {
  let covered = 0
  let end = 0
  for (const [start, stop] of windows.sort((a, b) => a[0] - b[0])) {
    covered += Math.max(0, stop - Math.max(start, end))
    end = Math.max(end, stop)
  }
  return covered
}

function buildPeriod(releases, anchor, length, lag) {
  const sums = { views: 0, streams: 0, saves: 0, windows: [] }
  const perRelease = Object.fromEntries(releases.map(({ id }) => [id, { views: 0, streams: 0, saves: 0, windows: [] }]))
  const daily = Array.from({ length }, (_, index) => {
    const date = dateKey(addDays(anchor, index - length + 1 - lag))
    const point = { date, views: 0 }
    releases.forEach((release, releaseIndex) => {
      const sample = dailyRelease(release, releaseIndex, date, anchor)
      if (!sample) return
      point.views += sample.views
      for (const result of [sums, perRelease[release.id]]) {
        result.views += sample.views
        result.streams += sample.streams
        result.saves += sample.saves
        result.windows.push(...sample.windows)
      }
    })
    return point
  })
  const summarize = ({ windows, ...values }) => ({ ...values, listeners: uniqueListeners(windows) })
  return {
    ...summarize(sums), daily,
    releases: Object.fromEntries(Object.entries(perRelease).map(([id, values]) => [id, summarize(values)])),
  }
}

export function performanceFor(releases, anchor, range) {
  const current = buildPeriod(releases, anchor, range, 0)
  const previous = buildPeriod(releases, anchor, range, range)
  const points = current.daily.map((point, index) => ({
    ...point,
    previousViews: previous.daily[index].views,
    previousDate: previous.daily[index].date,
  }))
  let assigned = 0
  const traffic = sources.map((source, index) => {
    const views = index === sources.length - 1 ? current.views - assigned : Math.round(source.share * current.views)
    assigned += views
    return { ...source, percentage: Math.round(source.share * 100), views }
  })
  return { current, previous, points, traffic }
}
