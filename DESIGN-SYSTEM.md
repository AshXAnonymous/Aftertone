# AFTERTONE Design System

## Colour

| Token | Value | Use |
| --- | --- | --- |
| Canvas | `#111110` | Page background |
| Sidebar | `#141413` | Workspace navigation |
| Panel | `#191918` | Cards, charts, and schedules |
| Raised | `#242321` | Secondary controls and hover surfaces |
| Cream | `#EBDCC3` | Editorial headings, metrics, and player transport |
| Soft white | `#F7F5F0` | Primary interface text |
| Secondary | `#B8B1A6` | Metadata and descriptions |
| Muted | `#89847C` | Quiet decorative details |
| Border | `#383530` | Cards, inputs, and separators |
| Emphasised border | `#62594D` | Hover and selected edge treatments |
| Candy Red | `#D24104` | Primary actions, progress, and marks |
| Candy Red hover | `#B83703` | Primary-action hover |
| Accent text | `#F0845A` | Small orange-red text on dark surfaces |
| Focus | `#F18B62` | Two-pixel focus outline |

Primary buttons use white on Candy Red for 4.67:1 contrast. Growth combines directional Lucide icons with signed percentages and a colour cue. Statuses pair a dot with their written names.

## Typography, space, and material

- **Instrument Serif** sets the wordmark, welcome heading, release titles, and section headings. Desktop page titles are 47 px, feature titles are 44–66 px, and panel titles are 25 px. Mobile page titles fall to 36–39 px.
- **Inter** sets navigation, controls, descriptions, metrics, and metadata. The base is 14 px, with compact 10–13 px supporting text. Statistics and time use tabular numerals.
- The spacing scale uses 4, 8, 12, 16, 24, 32, 48, and 64 px as anchors. Fine optical offsets keep labels and icons aligned in denser panels.
- Panels use a 9 px radius and one-pixel warm borders. Controls use 6 px, album sleeves use 4–5 px, and the main transport control is circular.
- The local `public/textures/grain.svg` tiles a monochrome turbulence texture. It uses 2.3% opacity on the canvas and a 4.5% soft-light layer on selected surfaces.

## Components and states

| Component | Size and treatment |
| --- | --- |
| Desktop sidebar | 222 px at standard width, 70 px when collapsed, 68 px at the compact breakpoint |
| Top bar | 61 px on standard desktop, 53 px on short desktop, and 54 px on mobile |
| Content grid | 28 px desktop gutters with a 1568 px content cap. Overview starts with a full-width feature and a four-column metric row, then puts the chart and schedule summary side by side. |
| Buttons | Roughly 38 px high on desktop. Primary actions use Candy Red. Secondary actions use a bordered raised or translucent dark fill. Hover increases contrast, press moves the control 1 px, and keyboard focus has an offset outline. |
| Navigation | 18 px outline icons. The selected route uses orange-red text, a warm fill, and a short orange-red edge. Hover raises the surface. |
| Release cards | Four-column desktop gallery, a 1.13:1 cover, and a visible preview control where audio exists. Hover or focus increases the border contrast. The list view uses 56 px covers and keeps actions near the status. |
| Detail drawer | 432 px wide on desktop and full-width below 680 px. Tabs support arrow keys, Home, and End. |
| Audio player | 76 px tall on standard desktop, 68 px on short desktop, and 92 px on mobile. Artwork and identity stay visible alongside previous, play/pause, next, seek, time, volume, and mute controls. |
| Release readiness | Four equally weighted checks, a five-pixel progress indicator, and a numerical percentage. |

## Charts and responsive behaviour

Audience charts use SVG with an orange-red line and faint fill, neutral horizontal gridlines, cream tooltips, and an accessible daily data table. The Analytics view uses a dashed cream line for the previous period. The doughnut chart uses Candy Red, cream, and two warm neutrals with a visible percentage legend. Views use whole numbers and the vertical axis starts at zero.

At 1030 px and below, the desktop sidebar becomes icon-sized. At 860 px, paired panels stack and the gallery moves to three columns. Below 680 px, the sidebar becomes a navigation drawer, metrics and gallery use two columns, and the player moves the timeline below its controls. The content reserves room for the player and device safe area.

## Motion and capture

Interactions use 170 ms transitions, cover movement uses 240–260 ms, and overlays enter over 240–255 ms. Metrics animate up to 480 ms and chart updates up to 380 ms. Album tilt is limited to roughly 2.5° for fine pointers. The vinyl turns while the corresponding preview plays. Reduced-motion preferences and capture mode suppress the decorative movement. Capture mode also puts the player in document flow, disables chart animation, and freezes the countdown while keeping navigation and dialogs interactive.

## Now Playing

| Component | Size and interaction states |
| --- | --- |
| Listening layout | Asymmetrical artwork and queue columns above 680 px. Mobile places the artwork and large transport first, then an expandable **Playback Queue** and **Release Info**. |
| Cover and vinyl | The current cover and the matching centre label crossfade over 260 ms. Fine-pointer hover reveals the record over 270 ms with up to 2.5° of perspective tilt. The record rotates during playback and pauses at its current angle. |
| SVG waveform | 112 warm-grey bars and a Candy Red played layer follow the native audio position. The range control supports click, drag, and keyboard seeking. Arrow keys move one second, Page Up and Page Down move five seconds, and Home and End go to either boundary. |
| Transport and volume | A 59 px cream play button anchors the transport. Shuffle, repeat, and favourites use accent text and pressed states. Mute and volume share the compact player's controls and state. |
| Up Next and Recently Played | The current track has an accent edge and a moving four-bar equaliser during playback. Queue editing provides buttons for moving or removing upcoming previews and restoring catalogue order. The history lists tracks that actually played. |
| Release Info | Views and listeners come from the studio's active analytics period. The release link opens the existing detail drawer. |

The persistent player opens Now Playing from its cover or expand control. **Minimise** returns to the originating workspace route, with Overview as the destination for direct visits. Both views use the same native audio element. Shuffle starts a new order from the current preview, and repeat loops the current preview. Queue order, removals, shuffle, repeat, favourites, and recent tracks are saved in this browser. Removed previews remain available in My Releases.

The waveform is decoded from the selected preview via Web Audio and cached by source for the session. A deterministic illustrative waveform is shown while decoding or if decoding is unavailable. The displayed position and seeking still use the native audio player. The bundled preview durations come from their WAV headers.

Open [/now-playing?capture=true](http://localhost:5173/now-playing?capture=true) for html.to.design. Capture freezes the waveform at its entry or manually sought position, stops decorative vinyl and equaliser motion, and keeps the queue expanded on mobile. Reduced-motion preferences also disable artwork tilt, decorative rotation, and the equaliser animation.
