import { CalendarDays, ChevronDown } from 'lucide-react'
import { useStudio } from '../context/StudioContext'
import { ranges } from '../data/performance'
import { rangeLabel } from '../utils/dates'
import { Page, PageHeading } from '../components/common/Page'
import Metrics from '../components/dashboard/Metrics'
import ReleaseHero from '../components/dashboard/ReleaseHero'
import AudienceChart from '../components/analytics/AudienceChart'
import UpcomingSummary from '../components/dashboard/UpcomingSummary'

export default function Overview() {
  const { anchor, range, setRange } = useStudio()
  return <Page className="overview-page">
    <PageHeading title="Welcome back, Alex." subtitle="Here's how your music is performing.">
      <label className="button date-control">
        <CalendarDays size={16} aria-hidden="true" />
        <span>{rangeLabel(anchor, range)}</span>
        <ChevronDown size={14} aria-hidden="true" />
        <select aria-label="Overview date range" value={range} onChange={(event) => setRange(Number(event.target.value))}>
          {ranges.map((value) => <option key={value} value={value}>Last {value} days</option>)}
        </select>
      </label>
    </PageHeading>
    <ReleaseHero />
    <Metrics />
    <div className="overview-bottom">
      <AudienceChart />
      <UpcomingSummary />
    </div>
  </Page>
}
