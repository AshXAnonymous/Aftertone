import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts'
import { useStudio } from '../../context/StudioContext'
import { number } from '../../utils/dates'
import Artwork from '../common/Artwork'
import { EmptyState, Growth } from '../common/Controls'

export function TopReleases() {
  const { releases, openRelease, performance: { current, previous } } = useStudio()
  const ranking = releases.filter(({ id }) => current.releases[id].views > 0)
    .sort((a, b) => current.releases[b.id].views - current.releases[a.id].views)
  return <section className="panel breakdown-panel" aria-labelledby="top-releases">
    <div className="panel-heading"><div><h2 id="top-releases">Top Performing Releases</h2><p>Ranked by views in the selected period</p></div></div>
    {ranking.length ? <div className="ranking">
      <div className="ranking-head" aria-hidden="true"><span>Rank / Release</span><span>Views</span><span>Growth</span></div>
      <ol>{ranking.map((release, index) => <li key={release.id}>
        <button type="button" className="ranking-row" onClick={() => openRelease(release.id)}>
          <span><small>{index + 1}</small><Artwork art={release.art} decorative /><strong>{release.title}</strong></span>
          <span aria-label={number(current.releases[release.id].views) + ' views'}>{number(current.releases[release.id].views)}</span>
          <Growth current={current.releases[release.id].views} previous={previous.releases[release.id].views} />
        </button>
      </li>)}</ol>
    </div> : <EmptyState title="No views in this period" />}
  </section>
}

export function TrafficSources() {
  const { performance: { traffic, current } } = useStudio()
  return <section className="panel breakdown-panel traffic-panel" aria-labelledby="traffic-sources">
    <div className="panel-heading"><div><h2 id="traffic-sources">Traffic Sources</h2><p>Share of views in the selected period</p></div></div>
    {current.views ? <>
      <div className="traffic-chart" aria-hidden="true">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart><Pie data={traffic} dataKey="percentage" nameKey="name" innerRadius="65%" outerRadius="92%" paddingAngle={3} stroke="none" isAnimationActive={false}>
            {traffic.map((source) => <Cell key={source.name} fill={source.color} />)}
          </Pie></PieChart>
        </ResponsiveContainer>
        <div className="traffic-total"><strong>100%</strong><span>of views</span></div>
      </div>
      <ul className="traffic-legend">
        {traffic.map((source) => <li key={source.name}><i style={{ backgroundColor: source.color }} aria-hidden="true" /><span>{source.name}</span><strong title={number(source.views) + ' views'}>{source.percentage}%</strong></li>)}
      </ul>
    </> : <EmptyState title="No traffic in this period" />}
  </section>
}
