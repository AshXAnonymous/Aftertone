import { Check } from 'lucide-react'
import { useStudio } from '../../context/StudioContext'
import { checklist, readinessFor } from '../../data/releases'

export default function Readiness({ release }) {
  const { toggleCheck } = useStudio()
  const progress = readinessFor(release)

  return <div className="readiness">
    <div className="readiness-header"><h3>Release Readiness</h3><strong>{progress}%</strong></div>
    <progress className="readiness-progress" max="100" value={progress} aria-label="Release readiness" />
    <fieldset>
      <legend className="sr-only">Readiness checklist for {release.title}</legend>
      {checklist.map(([key, label]) =>
        <label key={key}>
          <input type="checkbox" checked={Boolean(release.readiness?.[key])} onChange={() => toggleCheck(release.id, key)} />
          <span className="check-icon" aria-hidden="true"><Check size={12} /></span>
          <span>{label}</span>
        </label>,
      )}
    </fieldset>
  </div>
}
