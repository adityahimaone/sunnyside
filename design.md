# Sunnyside — product design reference

Sunnyside is the visual language behind the portfolio’s **Side A** studio landing page and its archive wing. The current design is paper-first, tactile, and direct: warm paper, dark ink, cobalt used with restraint, and small sticker-like marks that make the work feel made by a person.

The live `/sunnyside` page is the interactive design-system specimen. It documents the rules and exports CSS/JSON tokens; it is **not** a separately published component library or a single token package consumed unchanged by every route. For exact values, use the specimen data and live feature styles below as the source of truth.

## Visual reference

- [Side A landing page screenshot](public/readme/landing-page.png)
- [Sunnyside specimen screenshot](public/readme/design-system.png)
- [Sunnyside brand kit](design/brand/sunnyside-brandkit.png)
- [README overview and live links](README.md)

## Design principles

1. **Paper is the room.** Build on warm, slightly textured paper with quiet layered sheets, visible edges, and real breathing space.
2. **One loud field at a time.** Cobalt is the signature field; let the rest of the page stay legible and warm.
3. **Marks are punctuation.** Stickers, doodles, tape, grain, and marker script add personality, but never carry essential structure or meaning alone.
4. **Offsets are deliberate.** Compose with a few considered shifts and overlaps rather than a uniform grid of identical cards.
5. **Type has jobs.** Syne is display; Geist is for reading; Geist Mono is for metadata and small labels; the custom marker hand is for brief annotations.
6. **Edges feel printed, not floating.** Prefer ink outlines, paper layers, and hard directional shadows. Don’t default to glass blur or generic soft card shadows.
7. **Motion earns its place.** Animate to explain a change, keep orientation, or provide feedback. Respect `prefers-reduced-motion` and keep content understandable without motion.
8. **Specificity beats flourish.** Write useful, human copy. A clever label never replaces a clear action or an accessible name.

## Logo

The identity is a **die-cut sun sticker** and the **marker wordmark**. The mark is a
cobalt tile with an ink edge, a butter sun with a face, twelve rays clipped by the
rounded paper, and the same hard offset every other Sunnyside surface uses. The
wordmark is the site's single-stroke marker alphabet frozen as outlines, so it never
depends on a font loading. "A system with a face." is the one-line essence.

- Header: 34px mark, 25px wordmark, 10px gap, 8.5px name at 0.14em. Below 480px the
  name drops, below 360px the wordmark drops and the mark carries the brand.
- Favicon: the compact mark (no shadow, eight rays, larger sun) at 16/32/48 and SVG;
  the apple icon is the full mark on paper at 180.
- The `/sunnyside` **Marks** section documents the lockup, clear space, minimum
  sizes, favicon sizes and downloads; keep it in sync with this file.
- Full files, clear space, minimum sizes, and do/don't rules:
  [`design/brand/README.md`](./design/brand/README.md).

## Palette

| Token       | Value     | Use                                               |
| ----------- | --------- | ------------------------------------------------- |
| Paper       | `#f3ecdf` | Page ground and the default surface               |
| Paper Hi    | `#fffaf1` | Raised sheets and cards                           |
| Paper Lo    | `#e9dfcf` | Underlays and quiet media surfaces                |
| Ink         | `#191a2e` | Text, outlines, and hard shadows                  |
| Muted       | `#5f5b6e` | Secondary text; never the sole carrier of a fact  |
| Cobalt      | `#3d53d6` | The loud field, primary action, or selected state |
| Cobalt Ink  | `#2c3cae` | Deeper cobalt states                              |
| Cobalt Wash | `#e8ebff` | Quiet selected surfaces                           |
| Tangerine   | `#ff6a2b` | Annotations, progress, and occasional marks       |
| Butter      | `#ffd23f` | Tape, sun, and focus accents                      |
| Pink        | `#ffb6e1` | Soft sticker and note accents                     |
| Mint        | `#b7e4c7` | Positive status accents                           |
| Sky         | `#a9c8ff` | Cool secondary accent                             |

Use the palette by role, not as a checklist. Tangerine, butter, pink, mint, and sky are accents—not small body-text colours. Check foreground/background contrast in the specimen before using a combination.

## Typography, shape, and motion

- **Display:** Syne, usually bold, tight, and sentence case. Reserve it for short statements and titles.
- **Reading:** Geist, generally 16px with generous leading and a comfortable measure around 68 characters.
- **Labels:** Geist Mono, small and tracked for dates, section numbers, and metadata—not as decorative headline copy.
- **Marker:** the custom inline-SVG script, used briefly for greetings and annotations.
- **Shape:** use the specimen’s scale (`4`, `8`, `14`, `20`, `28px`, and pill) by role. Ink borders and offset paper shadows provide the tactile depth.
- **Motion:** use short, clear UI feedback and slower entrances only when they help orientation. Avoid perpetual decorative motion; reduced-motion layouts must remain complete.
- **Accessibility:** preserve visible keyboard focus, semantic headings and controls, readable contrast, and meaning that does not depend on colour or animation alone.

## Paper Town — the landing page

The homepage opens on Hinata, a fictional Japanese city built as a paper scale
model in Sunnyside's own colours. It lives in the hero only: scrolling flies the
camera from the whole city in late-morning sun to the station wall at dusk, where
the departures board links to every chapter. The chapters below keep their own
design.

**Colour**

The city uses the exact colours of `/sunnyside`, in the same proportions: mostly
cream, one loud cobalt field, small pure accents. The two greens and the slate
come from the first paper city (`studio/hero-city/paper-city-scene.ts`). The
light is near white and set so paint shows close to its real value; the blue sky
you see does not tint the buildings.

| Role               | Where                                  | Colour                                          |
| ------------------ | -------------------------------------- | ----------------------------------------------- |
| Paper              | Most walls and roofs, HIMAONE, station | `#fffaf1`, `#f3ecdf`, `#e9dfcf`                 |
| Cobalt field       | Sea (the cutting mat), mountain, sky   | `#3d53d6`, `#2c3cae`, opening to `#a9c8ff`      |
| Small, loud things | Rooftop plant, tower, bridges, signs   | `#ff6a2b`, `#ffd23f`, `#ffb6e1`                 |
| Green              | Lawns, trees, a few buildings          | `#58c474`, `#48bd99`, `#2b9e7c`, `#b7e4c7`      |
| Road               | Streets                                | `#b4c3f2`, a pale cobalt                        |
| Ink                | Lettering, sign faces, thin parts      | `#191a2e`, `#34385e`. Never on a roof or a road |

The hour is the reader's to choose: Day, Sunset or Night, from the control beside
the pause button. Until they pick one, the scroll takes the day to sunset. Night
is cobalt (`#1d2258` to `#4c5fe0`) with a cream moon, never black.

Keep it calm: about one roof in four has a colour, about one rooftop hut in
eleven is tangerine, windows share two close blues and merge into one tone at a
distance, poles are slate rather than ink, and only HIMAONE is mirrored in the
water. The page's paper grain is lifted while the city fills the window.

Fuji is the one landform with a real silhouette: a flat crater summit, concave
flanks, snow running down the gullies, woods at the foot. It is painted from the
geometry, with no noise texture. Red-crowned cranes cross in front of it and
gulls wheel over the water.

Nothing floats and nothing overlaps. `e2e/city-model.spec.ts` checks the ground
plan of every building, bridge, rail, column and tree, and that cars and people
never meet. Anything new that stands in the city calls `k.plot(...)`.

- `features/landing-page/city/model/paper-town.ts` is the palette. Every model
  colour passes through `toTown`, so an off-palette colour cannot reach the scene.
- Surfaces are flat colour: no stains, grain or dirt. Real scale comes from light,
  shadow and shallow focus.

**Opening.** Clouds are the preloader. They lift as the camera cranes down and the
town pops up like a paper book, with HIMAONE last. It plays in full (about 3 s)
once a session, then in under a second. Any input shortens it. Reduced motion
skips it, along with the pinned ride.

**Rules**

- Real text stays HTML: the name strip holds the `h1`, and the board is links.
- No invented stats, clients or reviews on signs. Nothing on the shrine or torii.
- Japanese is secondary, marked `lang="ja"`, and set in the subset at
  `public/fonts/dela-gothic-one-line.woff2`.
- The city draws nothing when paused, off screen or in a hidden tab. Without
  WebGL, or with data saver, `public/hero/paper-town*.webp` stands in.
- Every static part goes through `ModelKit` and merges into one mesh. Do not add a
  `THREE.Mesh` per object. A frame is about 19 draw calls.

Chapter 03 (Work) is a **papercraft moodboard**, and the board is one object rather than a bar above a mat: a dark bezel frames a cork surface, the toolbar is printed on that cork, and twelve taped pieces — the six latest releases and the six latest documented systems — sit on it at their own angle, stamped with a rose "Approved / craft" mark, and linked to the archive (`/projects`, `/design-system`) from washi-tape labels. An `Everything / Releases / Systems` switch re-lays the mat with a layout animation, and seven small die-cut shapes — the same stickers the About release liner is peeled from — sit on the cork's edge band: draggable, decorative, never over a piece's copy. Hovering or keyboard-focusing a piece lifts a print of the same cover (`.peek`, ~44% of the mat wide, capped at 30rem) in front of the piece: it is aligned over that card's own artwork, hanging ~18px past its lower edge, kept below the toolbar and inside the mat, pointer-transparent, and never opened by a tap. Filtering re-lays the board with `layout="position"`; each piece carries its own vertical offset (`--cell-drop`), so a filter change glides cards instead of re-dealing their heights. The gamification is paper, not chrome — stamping a piece or peeling a scrap fills a mono counter, `Lucky dip` rings a random piece, `Paper party` throws paper confetti and re-tilts the board. Reduced motion drops the tilt, the confetti, and the re-toss while keeping the counters and the dip usable. `features/landing-page/studio/work-gallery/` owns that board; the chapter around it stays in `projects.tsx`.

Treat this as the current landing-page direction. The former isolated hero diorama, rack, DAW, device-wall, and LCD concepts are historical and are not the visual source for new landing-page work.

## Archive wing

Projects, bookmarks, skills, and blog pages share a responsive archive shell that carries the Sunnyside paper, ink, cobalt, and typography into a denser browsing context. The archive’s `--ss-*` tokens are namespaced to avoid collisions with global theme and component variables. Each feature still owns its composition and CSS; importing the palette does not mean forcing every page into one layout.

The `/design-engineering` route is a documentation surface built in the same
archive shell and tokens: a sticky contents column, a 760px article, real tables
and figures, stable heading anchors, and a raw Markdown twin for agents. The
Learning wing uses visible sections rather than tabs. It is a composition of this
system, not a second visual language; the docs notes live in
`docs/design-engineering.md`.

Glass, audio, and hardware motifs may exist in other feature-specific experiments, but they are not the default Sunnyside surface language and should not be applied to archive content or the studio without a clear, information-bearing reason.

## Vitrine — Case 02

`/design-system/vitrine` is a **separate** glass-and-dither system, not a Sunnyside
variant. It exists to test the same method against a different material: a glass
container, a halftone information layer, and a form kit. The mark is a V of two
panes (one solid, one dithered), the palette is Case/Frost/Signal/Iris, and the
display face is Space Grotesk rather than Syne. Do not import its `--vt-*`
tokens into Sunnyside, and do not reuse Sunnyside's sun, paper or cobalt there.

The case owns its tokens (`features/vitrine/tokens.json`), a scoped route
(`app/design-system/vitrine/`), a brand kit under `design/brand/vitrine/`, and a raw
Markdown twin at `/design-system/vitrine/llms.txt`. `/design-system` is the case
library that lists every documented case, Sunnyside included. Its dither is a custom field on the
dithercn engine (`lib/dither`), not an example component. The brand-system skill
audit is in `docs/vitrine-design-system-audit.md`; the known gaps are listed
there and on the page, rather than hidden.

## Hachure — Case 05

`/design-system/hachure` is a **cartographic interface system** built from the
supplied `RidgelineDitherFooter`, not a footer with a page attached. The rule is
one sentence: **relief drawn by density, never by shadow.** Every tonal step is a
palette index chosen by an 8×8 Bayer threshold; there are no gradients, no
`box-shadow` and no opacity tints anywhere in the system.

- **Elevation is the hierarchy.** Ground `0 m` is the page; Bench `40 m` is
  panels, fields and table headers; Range `400–3,000 m` is the site footer and
  nothing else. Spending the dither plate in a hero is not allowed.
- **Tokens.** `features/hachure/tokens.json` drives colour, the seven-step tone
  ramp (tone 1 is the paper), type, space, motion and press settings. The CSS and
  public JSON are generated by `scripts/build-hachure-brand.mjs`; contrast ratios
  are computed in the build, never typed beside the colour. `--hx-*` is
  namespaced and must not be imported into Sunnyside.
- **Mark.** The second pass: an H on a 64 grid, stems 12 wide, counter 20,
  crossbar 6, stem tops cut on a shallow ridge. The base is cut at row 46 and
  finished by 8 cells at 82% and 44% coverage, so the letter prints into the same
  paper the range does. One path, no mask. The first pass (an asymmetric ridge)
  read as a generic peak at 16px and is documented in
  `design/brand/hachure/explorations/directions.md`. The compact drawing redraws
  the feet on a 2-unit grid. The wordmark is Geist Mono 700, outlined once.
- **Colour by role.** Lichen `#C9D94E` is a fill, never a letter (1.40:1 on
  stock); moss `#4A6B33` is the type-safe green (5.51:1); survey red `#A82A1C` is
  functional only. Night paper is `#0A110D` with its own ramp — not an inversion.
- **Motion.** The footer's reveal runs once: guides, brand, ridges back to front,
  copyright, altimeter. Reduced motion resolves to the finished plate and turns
  the mist and pointer clearing off; the altimeter still reads.
- **Case assets.** Brief and decisions in `design/brand/hachure/`, board
  `design/brand/hachure/brandkit.html` → `public/brand/hachure/hachure-brandkit.png`,
  marks and favicons under `public/brand/hachure/`, audit in
  `docs/hachure-design-system-audit.md`.

### Hachure implementation map

| Concern                       | Source                                                                                        |
| ----------------------------- | --------------------------------------------------------------------------------------------- |
| Case library                  | `app/design-system/page.tsx`, `features/case-library/` (case 05)                              |
| Route and token scope         | `app/design-system/hachure/page.tsx` (`data-hachure-root` + `data-theme`)                     |
| Tokens                        | `features/hachure/tokens.json` → `hachure-tokens.css` + public CSS/JSON                       |
| Dither engine for the studies | `features/hachure/dither-field.ts` (imports the footer's own noise, Bayer and dither helpers) |
| Component                     | `components/ui/ridgeline-dither-footer.tsx`, fed an explicit palette                          |
| Form kit                      | `features/hachure/components/form-demo.tsx`                                                   |
| Brand kit                     | `design/brand/hachure/` (brief, directions, board, assets)                                    |
| Logo and icons                | `public/brand/hachure/`                                                                       |
| Markdown twin                 | `app/design-system/hachure/llms.txt/route.ts`                                                 |
| Audit                         | `docs/hachure-design-system-audit.md`                                                         |

### Vitrine implementation map

| Concern                 | Source                                                                                     |
| ----------------------- | ------------------------------------------------------------------------------------------ |
| Case library            | `app/design-system/page.tsx`, `features/case-library/`                                     |
| Route and token scope   | `app/design-system/vitrine/page.tsx` (imports the token CSS; `.vt-scope` on the page root) |
| Tokens                  | `features/vitrine/tokens.json` → `vitrine-tokens.css` + public JSON                        |
| Form controls           | `features/vitrine/components/form-demo.tsx`                                                |
| Signature dither        | `features/vitrine/components/dither-lens.tsx`                                              |
| Brand kit               | `design/brand/vitrine/`                                                                    |
| Logo and icons          | `public/brand/vitrine/`                                                                    |
| Design-engineering case | `features/design-engineering/` (`#case-vitrine`)                                           |
| Audit                   | `docs/vitrine-design-system-audit.md`                                                      |

## Implementation map

| Concern                                                | Current source                                                                                                   |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------- |
| City scene, camera timetable, daylight, signs          | `features/landing-page/city/`                                                                                    |
| Stops, scroll maths, express travel, stamps            | `features/landing-page/journey/`                                                                                 |
| Logo mark, wordmark, lockups, favicon                  | `components/ui/sunnyside-logo.tsx`, `public/brand/`, `design/brand/README.md`                                    |
| Design-engineering docs, Markdown twins and notes      | `features/design-engineering/`, `app/(booth)/design-engineering/llms.txt/route.ts`, `docs/design-engineering.md` |
| Brand-system skill                                     | `skills/sunnyside-brand-system/`                                                                                 |
| Landing chapters and composition                       | `features/landing-page/studio/studio.tsx`                                                                        |
| Work chapter moodboard (pieces, stamps, stickers)      | `features/landing-page/studio/work-gallery/`                                                                     |
| Landing palette, chapters, and principles              | `features/landing-page/studio/studio-data.ts`                                                                    |
| Landing layout and scoped tokens                       | `features/landing-page/studio/studio.module.css`                                                                 |
| Sunnyside palette, contrast, type, motion, and exports | `features/design-system/sunnyside-data.ts`                                                                       |
| Interactive design-system specimen                     | `features/design-system/sunnyside.tsx` and `sunnyside.module.css`                                                |
| Archive tokens and shell                               | `features/archive/archive-tokens.css` and `archive.module.css`                                                   |
| Cross-feature primitives                               | `components/ui/`                                                                                                 |

The brand-kit board is authored as HTML/CSS and rendered with Playwright, then
downscaled with Lanczos; the mark is SVG and the favicon/app icons are assembled
with Pillow. The installable `sunnyside-brand-system` skill documents that
pipeline exactly, alongside the AI-image rules for atmosphere and photography.

When prose and implementation disagree, inspect the current route and owning feature styles. Update this reference when the system changes; do not revive old concepts by treating a detailed historical proposal as current code.
