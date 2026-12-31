# Portfolio

A personal portfolio site. Built around a narrative intro sequence and a scroll-driven 3D background, with distinct visual character in every section.

## Run locally

```sh
npm ci
npm run dev
```

The portfolio is at `/`; the standalone contact card is at `/connect` on the same server. Select a numbered capability chip to see concrete project evidence and jump to the relevant work panel. The panel surface or its keyboard-accessible project title opens a case study; repository and demo links remain separate.

To check the production output:

```sh
npm run build
npm run preview
```

## Regression checks

```sh
npm run test:portfolio
```

The tests cover background music focus/visibility, finite navigation sounds, pane audio cancellation, success-only intro outcomes and lifecycle, pointer tilt/reset, pointer-versus-keyboard focus modality, stable reveal targets, reversible card-to-dialog FLIP geometry, ambient frame budgeting, project evidence mappings and QR geometry. Browser verification should additionally exercise the first fast scroll, touch-only capability chips, modal focus/close and the external links.

Performance notes: the three large legacy project images have high-quality WebP alternatives (342,240 bytes total versus 3,771,172 bytes of original PNGs; originals retained as fallbacks). Their dimensions are reserved, with lazy/async decoding and eager promotion for explicit project jumps. The ambient Three.js scene batches the 26 lines into a single draw group, caps background rendering at 60 Hz on desktop / 30 Hz on narrow or coarse devices, and pauses on modal, blur and hidden-tab states. Reduced motion is a static frame. The D20 model preload is retained. The retired glass branch and failure audio are no longer part of the build, eliminating both video preloads and their timing dependency.

The server-delivered HTML contains a readable, semantic version of the portfolio generated from the same profile and project data as the interactive application. A short unobtrusive splash prevents the static document from flashing during normal JavaScript startup. React removes the fallback only after its first layout commit; if the entry script fails or does not mount within 12 seconds the readable fallback is restored. Without JavaScript, the evidence, results, limitations and repository links remain usable. Both the main website and contact card include canonical/OG metadata and a 1200×630 social share image.

## Source layout

| Path | Purpose |
|---|---|
| `src/components/Portfolio.jsx` | Main portfolio sections |
| `src/components/NavDot.jsx` | Four section-scroll buttons with whoosh feedback; no URL hashes |
| `src/components/voxel-connect/` | The main page's gold V ↔ QR section: React controls, Three.js renderer, voxel mapping, styles, QR data, and geometry checks |
| `connect.html` | The separate `/connect` contact page, including its styles; no JavaScript required |
| `public/assets/qr.svg`, `qr.png` | Supplied QR artwork encoding `https://vhades.dpdns.org/connect` |
| `public/assets/resume.pdf` | Resume downloaded from the contact page |
| `dist/` | Generated deployment output, excluded from Git |
| `wrangler.jsonc` | Cloudflare Worker `portfolio`, serving static files from `dist` |

`src/components/voxel-connect/` is source code for one portfolio section, not a website route. It is bundled by Vite; visitors do not navigate to that directory. Implementation notes and checks are in [its README](src/components/voxel-connect/README.md).

## Deploy to Cloudflare

### Cloudflare Workers (current hosting)

The repository includes `wrangler.jsonc` for the existing Worker named `portfolio`. It publishes `dist` as static assets. Wrangler is pinned in `package-lock.json` so deployments use the checked version.

In **Workers & Pages → portfolio → Settings → Builds**, use:

| Setting | Value |
|---|---|
| Root directory | Repository root |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` (or `npm run deploy`) |
| Production branch | The branch connected to this Worker |

Commit and push the changes, including `wrangler.jsonc` and `package-lock.json`, to that branch. The next build deploys the portfolio and contact page together. There is no separate `/connect` upload or DNS record to add. The existing custom domain must remain attached to this Worker.

The build emits `dist/index.html` and `dist/connect.html`. The configured `auto-trailing-slash` HTML handling serves `connect.html` at `/connect`. See [Workers HTML handling](https://developers.cloudflare.com/workers/static-assets/routing/advanced/html-handling/).

If the build succeeds but deploy reports `Error parsing file: .../vite.config.js`, check that `wrangler.jsonc` is committed at the configured root. Without it, Wrangler enters [automatic framework configuration](https://developers.cloudflare.com/workers/framework-guides/automatic-configuration/); this site already builds with Vite and only needs its output uploaded.

To validate the deployment package locally without uploading it:

```sh
npm run build
npx wrangler deploy --dry-run
npx wrangler dev --local
```

Open the local address printed by Wrangler and check `/`, `/connect`, and both downloads. For a manual production deployment after building, run `npm run deploy` using a Cloudflare login authorized for the existing Worker.

### Cloudflare Pages (alternative hosting)

Use the existing Pages project connected to this repository:

| Setting | Value |
|---|---|
| Root directory | Repository root |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Production branch | The branch configured in your Pages project |

Commit the new source files, contact page, QR assets, and any intended resume update along with the existing file changes. Push to the configured production branch; with automatic deployments enabled, Pages builds and publishes both pages together. If using Direct Upload instead, build locally and upload the complete `dist` directory to the existing project. Do not upload only `index.html` or the raw `src` directory.

The build emits `dist/index.html` and `dist/connect.html`. Cloudflare Pages automatically serves the latter at `/connect`; no separate project, subdomain, DNS record, or custom rewrite is needed with the default Pages setup. This is Cloudflare's documented [HTML route matching](https://developers.cloudflare.com/pages/configuration/serving-pages/). Build settings are documented [here](https://developers.cloudflare.com/pages/configuration/build-configuration/).

The QR click target is the root-relative path `/connect`. On localhost it opens the local contact page; on `https://vhades.dpdns.org` it opens `https://vhades.dpdns.org/connect`. The QR image itself always encodes that live URL, including when scanned from a local preview.

After deployment, open `/connect` directly and refresh it, check the phone and email links and resume download, and check that the fourth dot scrolls to the V/QR section while the URL stays on `/`. Custom Pages Functions or redirect rules that intercept `/connect` must allow the contact asset through. This repository does not contain the account's dashboard settings, so those settings have not been inspected.

---

## Stack

| Layer | Technology |
|---|---|
| UI framework | React 19 |
| 3D background | Three.js 0.179 (instanced mesh rendering) |
| Animation | GSAP 3.13 + ScrollTrigger |
| Die | model-viewer 4.2 (Google/Polymer) |
| Build | Vite 7 |
| Icons | Phosphor Icons |
| Fonts | Manrope (body), Cinzel (serif accents) |

---

## Intro Sequence

The site opens with a full-screen D20 intro on the first visit in a tab session before the main portfolio is revealed. Completion/skip is stored in sessionStorage, so reloads in that tab go straight to the portfolio. The D20 icon on the hero can replay the intro; reduced motion automatically bypasses it. The model and intro-only audio are only fetched for the intro. Background music on a direct portfolio visit waits for a genuine interaction.

### The Die

The original 3D D20 drops in, rotates and presents **Roll for Perception**. Clicking or pressing Space/Enter winds it up, bounces it against viewport boundaries, slows and lands on a calibrated face. DC 11; the outcome is sampled uniformly from 11 to 20 (inclusive), so every roll succeeds. Rolls 11–19 show **Success**; 20 shows **Critical Success**. After the result hold, background music begins and the intro dissolves into the portfolio. The Portfolio skip button remains available even while the model loads or the roll is in flight.

### Skip intro

A pill button fixed to the top-right corner throughout the entire intro — a FastForward icon (▶▶) followed by the label "Portfolio". Clicking it stops any in-progress audio, plays a woosh, starts the background music, and jumps to the portfolio.

---

## Main Site

### 3D Background

A continuous field of 180 floating tetrahedra fills the entire page behind the content. The scene renders in two GPU draw calls using instanced meshes — one batch for the 154 charcoal fragments, one for the 26 gold accent fragments.

**At rest** the fragments drift gently, each spinning on its own axis at a slightly different rate. A warm gold point light moves slowly with the cursor, casting shifting highlights across the metallic surfaces. Most fragments are dark charcoal; roughly one in eleven is gold.

**On scroll** the field comes alive. Each fragment follows a shared spiral path, but depth determines how far along that path it sits at any moment — close fragments lead, far fragments trail, exactly like differential rotation in a galaxy. As you scroll deeper the close fragments surge toward the camera, growing visibly larger. The orbit radius is wide enough that the nearest pieces exit the screen entirely before the page ends. Fine connective lines float in the mid-ground, adding structure to the depth.

### Hero

The opening section of the portfolio. A large typographic mark dominates the left column. Below it sits a discipline line in gold uppercase and a short personal statement in muted body text. A portrait photograph occupies the right column with a soft gold gradient overlay and a shallow gold border.

### Skills

The capability map presents six evidence-backed groups: Machine Learning & Data, Deep Learning & Reinforcement, Computer Vision, Robotics & Autonomous Systems, Programming & Software, and Systems & Performance. Each numbered chip expands to show the projects where that skill was applied, with a short explanation and a smooth jump to the project. All displayed chips have at least one project mapping, and the chess engine’s Web Worker concurrency refers to offloading search from the UI thread, not parallel tree search.

### Projects

Project panels stacked vertically. Each panel has a copy column on the left and a project screenshot on the right. The screenshot is contained at its natural aspect ratio, centered in a grid-patterned well — it scales down to fit the panel at any viewport width without ever stretching.

Every panel tilts in 3D toward the cursor while the pointer is inside it (desktop/fine-pointer devices only), with a radial gold highlight that tracks cursor position. The tilt reads the flat layout bounds rather than the bent element bounds, so the hover zone stays stable. Panels without a linked repository have their link icon dimmed.

### Contact

A full-viewport closing section with a rotating gold voxel V. CONNECT rearranges the same cubes into the supplied QR; BACK reverses the transformation. The settled QR is stable for scanning and links to `/connect` when tapped. The canvas is transparent so it blends into the section's dark background without a tinted rectangle. Rendering pauses off-screen, and reduced motion skips the movement.

### Standalone contact page

`/connect` is a standalone business card with a fine gold border on every screen size. Laptops use a wide card with identity and contact details in two columns; phones use a portrait card with spacing adjusted for shorter displays. Its styles are embedded in the document to prevent an unstyled flash. It has no portfolio scripts, intro, audio, or WebGL, and contains six actions:

| Action | Destination |
|---|---|
| Phone | Tap to call +91 95832 21281 |
| LinkedIn | Existing LinkedIn profile, in a new tab |
| GitHub | Existing GitHub profile, in a new tab |
| Resume | Download the existing PDF |
| Portfolio | Main homepage |
| Email | Existing mailto address |

Vite builds both `index.html` and `connect.html`. Both the development server and production preview resolve `/connect`; Cloudflare deployment is covered above. Contact details are edited directly in `connect.html`; the resume remains `public/assets/resume.pdf`. The contact-file download has been removed.

---

## Sound Design

All audio respects browser autoplay policy — sounds only play after the first user interaction. Audio bytes are prefetched with `fetch()` on page load and decoded through Web Audio when needed.

The background music clock pauses when the document is hidden or window focus is lost, and resumes from the same position only after visibility and focus return. Intro, hover, internal navigation, skip, download and detail-pane sound effects stop immediately on either event; pending decodes are invalidated so old cues cannot resume on return. An interrupted dice roll finishes visually without replaying its remaining soundtrack. Only repository/live-demo hyperlinks from a project card or its detail pane use the separate finite woosh clock that can finish through the tab switch. An unfocused page accepts no new cue, and stale decodes are discarded.

Run `npm run test:audio` for the focus, visibility, and asynchronous-loading regression checks. To check in a browser, start the music, switch tabs, switch to another application while the page remains visible, and return. Music should pause in both cases and resume at the same position.

| Moment | Sound |
|---|---|
| Roll button click | woosh2 (launches bounce) |
| Die hitting viewport wall | impact tick (plays on every bounce, no cooldown) |
| Success / Critical Success reveal | success tone + background music starts |
| Project inspection open / close | selected short navigation-derived cues |
| Skip intro click | woosh + background music starts |
| Button / link hover | subtle tick |
| Sidebar nav click | woosh |
| Project GitHub / live-demo outbound link | finite independent woosh |
| Resume download / contact navigation / skill jump | focus-gated woosh |
| Background music | loops through the main portfolio |

---

## Interaction Details

- **Cursor** - the usual cursor is retained; interactive links and controls provide their existing pointer behavior.
- **Scroll** — the 3D background responds continuously to scroll position. The hero blurs in, section headings translate up, skill rows stagger in horizontally, and project panels blur in. The closing voxel section starts rendering when visible. Each main section occupies at least one full viewport height.
- **Keyboard** — the die can be rolled with Space or Enter. The skip button is always reachable by tab.
- **Tap highlight** — the `-webkit-tap-highlight-color` flash is suppressed globally on all interactive elements and throughout the intro sequence for consistent mobile behaviour.
- **Sidebar nav** — four buttons fixed to the right edge. They scroll to About, Skills, Projects, and the closing V/QR section without adding `#projects` or other fragments to the URL or adding browser-history entries. A pre-existing fragment is removed when a dot is used; the pathname and query parameters are preserved. Scrolling respects reduced motion. Tapping the assembled QR opens `/connect`. Dots retain their hover highlight, keyboard focus, and whoosh sound. The `NavDot` component drives hover via `pointermove`, briefly clearing its transform to read flat layout bounds so the hit zone stays the dot's base size regardless of scale.
- **Responsive** — at 860px the multi-column layouts collapse to single-column and the sidebar nav hides. At 560px type scales down and die/roll-button positions are adjusted for the smaller 160px die.
- **Reduced motion** — if the viewer has reduced motion enabled at the OS level, the intro is skipped entirely, all scroll animations are suppressed, and the 3D background is rendered at 18% opacity (static) instead of animating.

---

## Dev Tools

A `FaceMapper` component is compiled into the bundle and gated behind a `MAPPING_MODE` flag at the top of `src/components/App.jsx`. Setting it to `true` replaces the app with an interactive die inspector: drag the model to any face, click the corresponding number, and export the `FACE_POSITIONS` camera-orbit map to the clipboard. This is how the ground-truth face orientations used by the roll animation were originally calibrated.
