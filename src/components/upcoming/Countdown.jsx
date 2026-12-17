import { useEffect, useState } from 'react'
import { useStudio } from '../../context/StudioContext'
import { localDate } from '../../utils/dates'

const units = ['Days', 'Hours', 'Minutes', 'Seconds']

export default function Countdown({ date }) {
  const { capture, now: studioTime } = useStudio()
  const [now, setNow] = useState(Date.now)

  useEffect(() => {
    if (capture) return
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [capture])

  const remaining = localDate(date).getTime() - (capture ? studioTime.getTime() : now)
  if (remaining <= 0) return <div className="countdown-ended">Scheduled date has passed.</div>
  const seconds = Math.floor(remaining / 1000)
  const values = [Math.floor(seconds / 86400), Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]

  return <div className="countdown" role="timer" aria-live="off" aria-label={values.map((value, index) => value + ' ' + units[index]).join(', ')}>
    {values.map((value, index) => <div key={units[index]} aria-hidden="true"><strong>{String(value).padStart(2, '0')}</strong><span>{units[index]}</span></div>)}
  </div>
}
