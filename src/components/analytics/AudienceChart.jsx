import { useId } from 'react'
import { useReducedMotion } from 'motion/react'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { useStudio } from '../../context/StudioContext'
import { compactNumber, fullDate, number, rangeLabel, shortDate } from '../../utils/dates'
import { RangeTabs } from '../common/Controls'

function ChartTooltip({ active, payload, comparison }) {
  if (!active || !payload?.length) return null
  const point = payload[0].payload
  return <div className="chart-tooltip">
    <strong>{fullDate(point.date)}</strong>
    <span>{number(point.views)} views</span>
    {comparison && <span className="prior-tooltip">{shortDate(point.previousDate)} · {number(point.previousViews)} views</span>}
  </div>
}

export default function AudienceChart({ title = 'Audience Performance', comparison = false, className = '' }) {
  const { range, anchor, performance: { points, current }, capture } = useStudio()
  const reduceMotion = useReducedMotion()
  const baseId = useId().replace(/[^a-z0-9]/gi, '')
  const gradientId = baseId + '-views-fill'
  const tickCount = range === 90 ? 6 : 5
  const tickIndexes = Array.from({ length: tickCount }, (_, index) => Math.round(index * (range - 1) / (tickCount - 1)))
  const ticks = tickIndexes.map((index) => points[index].date)
  const maxViews = Math.max(...points.map((point) => comparison ? Math.max(point.views, point.previousViews) : point.views))
  const step = maxViews > 6000 ? 2500 : maxViews > 2000 ? 1000 : 500
  const yTicks = Array.from({ length: Math.max(2, Math.ceil(maxViews / step)) + 1 }, (_, index) => index * step)

  return <section className={'panel audience-panel ' + className} aria-labelledby={baseId + '-title'}>
    <div className="panel-heading chart-heading">
      <div><h2 id={baseId + '-title'}>{title}</h2><p>Daily views across your releases</p></div>
      <RangeTabs />
    </div>
    {comparison && <div className="chart-legend">
      <span><i />Current period</span><span><i className="comparison-swatch" />Previous period</span>
    </div>}
    <div className="chart-plot" role="group" aria-label={number(current.views) + ' total views from ' + rangeLabel(anchor, range) + '. Use the arrow keys in the chart or open the daily data table.'}>
      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
        <AreaChart accessibilityLayer data={points} margin={{ top: 10, right: 10, bottom: 0, left: 0 }}>
          <defs>
            <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="#d24104" stopOpacity={0.24} />
              <stop offset="100%" stopColor="#d24104" stopOpacity={0.015} />
            </linearGradient>
          </defs>
          <CartesianGrid vertical={false} stroke="#37332e" strokeDasharray="3 4" />
          <XAxis dataKey="date" ticks={ticks} tickFormatter={shortDate} axisLine={false} tickLine={false} tickMargin={9} interval={0} padding={{ left: 10, right: 13 }} tick={{ fill: '#aaa294', fontSize: 10 }} />
          <YAxis width={39} ticks={yTicks} tickFormatter={compactNumber} axisLine={false} tickLine={false} tickMargin={7} tick={{ fill: '#aaa294', fontSize: 10 }} allowDecimals={false} domain={[0, yTicks.at(-1)]} />
          <Tooltip content={<ChartTooltip comparison={comparison} />} cursor={{ stroke: '#796c5c', strokeDasharray: '3 4' }} />
          {comparison && <Area name="Previous period" type="monotone" dataKey="previousViews" stroke="#cbbba2" strokeDasharray="5 5" strokeWidth={1.4} fill="none" isAnimationActive={false} activeDot={false} />}
          <Area name="Views" type="monotone" dataKey="views" stroke="#e45622" strokeWidth={2} fill={'url(#' + gradientId + ')'} activeDot={{ r: 4, fill: '#f07141', stroke: '#191918', strokeWidth: 2 }} isAnimationActive={!capture && !reduceMotion} animationDuration={380} animationEasing="ease-out" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
    <details className="chart-data">
      <summary>Daily data</summary>
      <div className="chart-table" tabIndex={0} role="region" aria-label="Daily views table">
        <table>
          <thead><tr><th scope="col">Date</th><th scope="col">Views</th>{comparison && <><th scope="col">Prior date</th><th scope="col">Prior views</th></>}</tr></thead>
          <tbody>{points.map((point) => <tr key={point.date}><td>{shortDate(point.date)}</td><td>{number(point.views)}</td>{comparison && <><td>{shortDate(point.previousDate)}</td><td>{number(point.previousViews)}</td></>}</tr>)}</tbody>
        </table>
      </div>
    </details>
  </section>
}
