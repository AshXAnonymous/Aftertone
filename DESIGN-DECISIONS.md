# AFTERTONE Design Decisions

## Audience and assumptions

The studio is designed for independent musicians, producers, and emerging artists who publish their own work. The challenge brief supplied three priorities: latest releases, audience views, and upcoming drops. We assumed the first visit is often a quick check between creative tasks, and that an artist preparing a release needs to see both the date and the work still outstanding. These are design assumptions. No interviews, usability studies, or live audience observations informed this prototype.

Alex Morgan gives the workspace a concrete fictional owner. The seed catalogue includes several formats and staggered launch dates so the featured release, comparison charts, and schedule can be explored with meaningful variation.

## Information hierarchy and flow

The Overview opens with the latest published release and two actions. The artist can start a preview immediately or open the release drawer. The workspace metrics communicate overall performance before the chart presents the shape of daily activity. Upcoming dates and readiness sit beside the chart on desktop and follow it on small screens.

The core flow moves from **Overview → After Hours → Play Preview → Release Details**. An artist can look up exact views in the chart, check a release’s stats, and continue listening while visiting Analytics or Upcoming Drops. Catalogue filters, a schedule table, and a calendar support browsing and planning without crowding the Overview.

## Creative direction

Warm black, cream, finely drawn borders, and original monochrome album art establish the studio identity. Serif titles give the music and artist a distinctive voice, while Inter keeps controls and dense data easy to scan. The coastal landscape frames a physical-looking record sleeve without obscuring the release title or actions. Orange-red is reserved for high-priority controls, progress, and current selections.

The supplied written specification described the visual foundation. Its referenced approved image was unavailable in the workspace and attachment. The implemented composition is an interpretation of the written requirements.

## Data and interaction decisions

Unique listeners are deduplicated across releases and days in the selected period. A previous period with zero activity is labelled **New activity** when current activity is positive. This avoids presenting a percentage with a zero denominator.

Scheduled releases use local noon on the selected date and remain editable after the time passes. Checklist progress is derived from four saved values. The release form reuses the same fields for catalogue creation, scheduling, and editing. Edits are local and the reset action has a confirmation. Charts provide exact data through the keyboard, native dialogs manage focus, and the layout adapts controls and information density for small screens.
