# AFTERTONE — Artist Studio

**Your sound. Your story.**

AFTERTONE is a responsive artist dashboard for independent musicians, emerging artists, and producers. The prototype follows Alex Morgan, a fictional artist, from a quick release and audience check to audio preview and planning the next drop. All activity, metrics, and release information are demonstration data.

## Creative challenge

The Moon Devs UI/UX Designer Intern Vibe Coding Experience challenged applicants to design and build a working screen flow for an AI film and music studio. The selected prompt asked for an artist dashboard where an artist can see their latest releases, views, and upcoming drops at a glance. AFTERTONE is an independent submission prototype.

## What you can do

- See the latest release, period metrics, daily views, and the next two scheduled releases on **Overview**.
- Search, filter, browse, preview, create, and edit the catalogue in **My Releases**. Each release has a details drawer with Overview, Stats, and Details tabs.
- Explore 7-, 30-, and 90-day views, previous-period activity, ranked releases, and traffic sources in **Analytics**.
- Manage dates, track readiness, and switch between a schedule and monthly calendar in **Upcoming Drops**.
- Preview original instrumentals in the persistent player. Playback, seeking, and volume are available across routes.
- Open workspace search with Ctrl+K or Cmd+K. Artist Profile and Settings provide **Reset Demo Data**.

The dashboard pairs a warm monochrome shell with grain, fine borders, Instrument Serif headlines, and original photographic cover art. Orange-red identifies playback, current selections, and key actions. The Overview prioritises the most recent release, current performance, and the next deadlines. See [design decisions](DESIGN-DECISIONS.md) and the [design system](DESIGN-SYSTEM.md).

## Run locally

Use Node.js 20.19+ within the 20.x series or Node.js 22.12+.

```sh
npm ci
npm run dev
```

Vite prints the local URL. Use `npm run lint` and `npm run build` to check the project, then `npm run preview` to serve the production build locally.

## Capture and deploy

- Add `?capture=true` to any route for html.to.design, for example `http://localhost:5173/?capture=true` or `http://localhost:5173/releases?capture=true`. Capture mode places the player after the workspace, freezes the countdown for the current session, and removes decorative motion. Navigation preserves the flag.
- Push the workspace to a GitHub repository and import it into Vercel as a Vite project. Use `npm run build` and the `dist` output directory. The included `vercel.json` serves the React Router app when users refresh a nested route.
- The social image is at `public/artwork/social-preview.jpg`. Once you have a public site URL, set `og:image` in `index.html` to the absolute deployed URL for crawlers that require one.

## Demo data and limits

The first visit seeds a catalogue of five published and two scheduled releases relative to that day. The seed date, local edits, and desktop sidebar preference persist in LocalStorage. Performance is a deterministic snapshot ending on the seed date. It uses daily release-level views, streams, saves, and simulated listener windows. Unique listeners are deduplicated over the chosen period, and growth uses the preceding period of the same length. Created releases start with zero performance data.

Scheduled dates are interpreted as noon in the device’s local time zone. Elapsed dates show **Date passed** and can be rescheduled. Scheduling and readiness are local to the browser. The prototype has no accounts, cross-device sync, audio uploads, live analytics, or distribution integration.

The written design specification was available for this implementation. The approved design image referenced in it was absent, so visual comparison to that image remains open. Future work could include cross-device drafts, uploaded masters and artwork, and connections to authorised reporting and distribution services.

## Stack and asset credits

React and JSX, Vite, Tailwind CSS, Motion for React, Recharts, Lucide React, React Router, native HTML Audio, and LocalStorage. Inter and Instrument Serif are bundled locally from Fontsource and use the SIL Open Font License. Icons are from Lucide, distributed under the ISC license.

The seven covers were generated for AFTERTONE with the built-in OpenAI image generation tool and saved as local JPEGs. The social image uses the After Hours cover and AFTERTONE wordmark. The grain and favicon are original SVGs. Audio previews are original instrumental synth pieces written and rendered as local PCM files by `scripts/generate-audio.js`. Run `npm run generate:audio` to recreate them. The previews were made for this prototype and do not contain commercial recordings.

The AI-assisted workflow used the written brief to map the core flow and implement reusable components, generate the album imagery, synthesise the audio, and verify the rendered product.

<details>
<summary>Artwork prompts and output paths</summary>

Every cover used the following prefix.

> Create a square photographic album cover image, no text or type, no borders. Fine-art analog film black-and-white with subtly warm paper tones, dramatic chiaroscuro, natural grain, editorial premium independent music artwork.

Subjects by output file

- `public/artwork/after-hours.jpg` — a dramatic Pacific coastline seen from low headland in dusk. A broad cliff with rugged rocky textures enters from the right, rolling waves and pale luminous water in foreground, distant sea stacks on left, cloudy sky. A continuous photorealistic landscape, with distinct light at the center-left.
- `public/artwork/midnight-echoes.jpg` — a beautiful sharp waning crescent moon high above overlapping steep alpine mountain ranges at night. Mountains fade into warm grey fog, crisp dark silhouetted foreground with hints of rock texture. A low contrast dark sky behind the moon.
- `public/artwork/parallel-dreams.jpg` — windswept desert dunes, a sea of alternating soft sand and deep-black shadow; surreal yet realistic high angle composition and a strongly arcing diagonal crest, subtly warm neutral monochrome.
- `public/artwork/silent-frequencies.jpg` — a mist-shrouded black alpine lake and a dark conifer forest, many layers of fog and pale mountain silhouettes, soft reflections in the lower half, atmospheric warm grey monochrome.
- `public/artwork/somewhere-else.jpg` — monolithic concrete brutalist architectural stairs and a tall opening through which a shaft of afternoon sunlight floods in, strict geometries, strong chiaroscuro and editorial film grain, warm neutral monochrome.
- `public/artwork/lost-in-sound.jpg` — an aerial close view of a dark stormy sea and foamy surf that resembles ribbons of smoke, pale fluid whitewater and moody warm grey depths, natural realistic analog film.
- `public/artwork/fragments.jpg` — a sculptural close-up of splintered dark slate rocks, two large irregular overlapping fragments split by a diagonal slit of natural light, fine art macro warmth and dark shadows.

</details>
