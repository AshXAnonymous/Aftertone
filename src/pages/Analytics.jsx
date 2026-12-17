import { useStudio } from '../context/StudioContext'
import { rangeLabel } from '../utils/dates'
import { Page, PageHeading } from '../components/common/Page'
import Metrics from '../components/dashboard/Metrics'
import AudienceChart from '../components/analytics/AudienceChart'
import { TopReleases, TrafficSources } from '../components/analytics/AnalyticsBreakdown'

export default function Analytics() {
  const { anchor, range } = useStudio()
  return <Page className="analytics-page">
    <PageHeading title="Analytics" subtitle="Deep dive into your performance and audience.">
      <span className="period-label">Last {range} days · {rangeLabel(anchor, range)}</span>
    </PageHeading>
    <Metrics analytics />
    <AudienceChart title="Views Over Time" comparison className="analytics-chart" />
    <div className="analytics-bottom"><TopReleases /><TrafficSources /></div>
  </Page>
}
