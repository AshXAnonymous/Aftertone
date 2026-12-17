import { CalendarDays, Disc3, Save } from 'lucide-react'
import { useState } from 'react'
import { useStudio } from '../../context/StudioContext'
import { artworks, releaseStatuses, releaseTypes } from '../../data/releases'
import { addDays, dateKey, localDate } from '../../utils/dates'
import Artwork from '../common/Artwork'

export default function ReleaseForm({ release, initialStatus, onCancel }) {
  const { saveRelease } = useStudio()
  const [fields, setFields] = useState(() => ({
    title: release?.title ?? '',
    type: release?.type ?? 'Single',
    date: release?.date ?? dateKey(addDays(new Date(), initialStatus === 'Scheduled' ? 7 : 0)),
    description: release?.description ?? '',
    art: release?.art ?? (initialStatus === 'Scheduled' ? 'midnight-echoes' : 'after-hours'),
    status: release?.status ?? initialStatus ?? 'Draft',
  }))
  const [errors, setErrors] = useState({})

  function setValue(event) {
    const { name, value } = event.target
    setFields((old) => ({ ...old, [name]: value }))
    setErrors((old) => ({ ...old, [name]: '', ...(name === 'status' && { date: '' }) }))
  }

  function submit(event) {
    event.preventDefault()
    const values = { ...fields, title: fields.title.trim(), description: fields.description.trim() }
    const issues = {}
    if (!values.title) issues.title = 'Enter a release title.'
    if (!values.date || Number.isNaN(localDate(values.date).getTime())) issues.date = 'Choose a release date.'
    else if (values.status === 'Scheduled' && localDate(values.date) <= new Date() && (release?.status !== 'Scheduled' || values.date !== release?.date)) issues.date = 'Choose a future date for a scheduled release.'
    else if (values.status === 'Published' && values.date > dateKey()) issues.date = 'Choose today or an earlier date for a published release.'
    setErrors(issues)
    const firstError = Object.keys(issues)[0]
    if (firstError) {
      event.currentTarget.elements.namedItem(firstError).focus()
      return
    }
    saveRelease(values, release?.id)
  }

  return <form noValidate onSubmit={submit} className="release-form">
    <label className="form-field"><span>Release title</span><input value={fields.title} onChange={setValue} name="title" placeholder="Enter a title" maxLength={72} required data-initial-focus aria-invalid={Boolean(errors.title)} aria-describedby={errors.title ? 'form-title-error' : undefined} />{errors.title && <small id="form-title-error">{errors.title}</small>}</label>
    <div className="form-columns">
      <label className="form-field"><span><Disc3 size={14} />Format</span><select value={fields.type} onChange={setValue} name="type">{releaseTypes.map((type) => <option key={type}>{type}</option>)}</select></label>
      <label className="form-field"><span><CalendarDays size={14} />Release date</span><input type="date" value={fields.date} onChange={setValue} name="date" required aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? 'form-date-error' : undefined} />{errors.date && <small id="form-date-error">{errors.date}</small>}</label>
    </div>
    <label className="form-field"><span>Status</span><select value={fields.status} onChange={setValue} name="status">{releaseStatuses.map((status) => <option key={status}>{status}</option>)}</select></label>
    <label className="form-field"><span>Description <small>(optional)</small></span><textarea placeholder="A few words about this release" maxLength={360} rows={3} value={fields.description} onChange={setValue} name="description" /></label>
    <fieldset className="art-picker">
      <legend>Artwork</legend>
      <div>{Object.entries(artworks).map(([key, alt]) => <label key={key} title={alt}><input type="radio" name="art" value={key} onChange={setValue} checked={fields.art === key} aria-label={alt} /><Artwork art={key} decorative /></label>)}</div>
    </fieldset>
    {fields.status === 'Scheduled' && <p className="local-note">Releases are scheduled for noon in your device’s time zone and saved in this browser. This prototype does not distribute music.</p>}
    <div className="form-actions">
      <button className="button" type="button" onClick={onCancel}>Cancel</button>
      <button className="button button-primary" type="submit"><Save size={15} />{release ? 'Save Changes' : fields.status === 'Scheduled' ? 'Schedule Release' : 'Create Release'}</button>
    </div>
  </form>
}
