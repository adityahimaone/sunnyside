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
the departures board links to every chapter. Everything below the hero follows
[Side A Obi](#side-a-obi--the-landing-page-below-the-hero).

**Colour**

The city uses the exact colours of `/sunnyside`, in the same proportions: mostly
cream, one loud cobalt field, small pure accents. On buildings and vehicles these
are the enamels of HIMA DISC and HIMA CAPSULE, in their satin finish. The
light is near white and set so paint shows close to its real value; the blue sky
you see does not tint the buildings.

| Role               | Where                                    | Colour                                          |
| ------------------ | ---------------------------------------- | ----------------------------------------------- |
| Paper              | Most walls and roofs, HIMAONE, station   | `#fffaf1`, `#f3ecdf`, `#e9dfcf`                 |
| Cobalt field       | Sea (the cutting mat), mountain, sky     | `#3d53d6`, `#2c3cae`, opening to `#a9c8ff`      |
| Small, loud things | Rooftop plant, tower, bridges, signs     | `#ff6a2b`, `#ffd23f`, `#ffb6e1`                 |
| Green              | Lawns and trees; mint on a few buildings | `#58c474`, `#48bd99`, `#2b9e7c`, `#b7e4c7`      |
| Road               | Streets                                  | `#b4c3f2`, a pale cobalt                        |
| Ink                | Lettering, sign faces, thin parts        | `#191a2e`, `#34385e`. Never on a roof or a road |

The hour is the reader's to choose: Day, Sunset or Night, from the control beside
the pause button. Until they pick one, the scroll takes the day to sunset. Night
is cobalt (`#1d2258` to `#4c5fe0`) with a cream moon, never black.

Buildings behind HIMAONE are always pale sky (`#a9c8ff`, `#c9dcff`), never cream, so
the cream letters stand out.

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

- Real text stays HTML: the name obi holds the `h1`, and the board is links.
- No invented stats, clients or reviews on signs. Nothing on the shrine or torii.
- Japanese is secondary, marked `lang="ja"`, and set in the subset at
  `public/fonts/dela-gothic-one-line.woff2`.
- The city draws nothing when paused, off screen or in a hidden tab. Without
  WebGL, or with data saver, `public/hero/paper-town*.webp` stands in.
- Every static part goes through `ModelKit` and merges into one mesh. Do not add a
  `THREE.Mesh` per object. A frame is about 19 draw calls.

### The page around the city

The city is the cover art and the page is the sleeve, so **every obi is HTML and
none is in the model**.

| Part             | Look                                                                                                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------------- |
| Name obi         | A lying butter obi: `A-00 街`, the `h1`, role, work link, wave pattern. It is pulled off sideways at the station |
| Keys             | Cobalt panel, cream keys with a written label, the chosen one pressed in and butter; pause is a round coin       |
| Departures board | Cobalt frame, butter header, and per row the obi of its sleeve from `obi/theme.ts`                               |
| Clouds           | The middle one wears `A-00 街`                                                                                   |

### Looking around

> Built 24 December 2026. See [`plan.md`, section 17](./plan.md#17-the-city-you-can-look-around).

Eight places show an outline when pointed at and fly the camera in when pressed;
the view turns 24° each way; each local train has its own enamel; the clouds become soft painted
ones and lose their obi.

## Side A Obi — the landing page below the hero

> **Status:** approved direction, 24 December 2026, and built on the landing page. The order and what is left are in [`plan.md`](./plan.md).

![The Side A Obi theme board](./design/obi/theme-board.webp)

**The idea.** In Japan, records and CDs are sold wearing an [obi](https://kaishu-vinyl.com/blogs/guides/what-is-an-obi-strip): a loose paper band with the title, a sales line, the price and the catalogue number. The band speaks Japanese; the sleeve underneath stays untouched. Side A already treats this portfolio as a record, so every section, card and pop-up now wears one.

**Sunnyside is the sleeve. Japan is the obi.** That sentence settles most questions: paper, ink, Syne, marker script, tape and stickers stay exactly as they are. Japanese lettering, pattern and shop detail live on the band and in the objects, never spread over everything.

### What stays Sunnyside, and what is new

| Kept from `/sunnyside`                                                      | New with the obi                      |
| --------------------------------------------------------------------------- | ------------------------------------- |
| Section marker: circled number, rule, mono label, marker script, Syne title | The obi beside it                     |
| Sheet: 2px ink edge, 5px corners, hard shadow, about 2° tilt, striped tape  | Sheets can wear a small obi           |
| Buttons and pills: 1.5px ink edge, 4px and 2px hard shadows                 | Hanko stamp for "done" and "taken"    |
| Die-cut stickers with a white edge                                          | Four patterns cut from the sun mark   |
| One sun with a face                                                         | The sun travels through every section |

### The obi

One component, three sizes. From top to bottom it always reads in the same order:

| Part | What it holds                        | Rule                                                                                                      |
| ---- | ------------------------------------ | --------------------------------------------------------------------------------------------------------- |
| Code | `A-03`, or a shelf code such as `B3` | Butter pill on large, plain mono on small                                                                 |
| Word | One Japanese word, set vertically    | Never the only place a meaning lives. `lang="ja"`, hidden from screen readers when it repeats the heading |
| Line | Side and story time, or genre        | Geist Mono, 11px or larger                                                                                |
| Foot | A pattern block                      | 18 to 28% of the height, with an ink line above it                                                        |

| Size       | Width                                                          | Used on                         |
| ---------- | -------------------------------------------------------------- | ------------------------------- |
| Large      | 72 to 88px; on phones it turns into a 44px band across the top | Sections                        |
| Medium     | 52 to 64px, or about a fifth of the card                       | CDs, sheets, pop-ups            |
| Lying down | 56 to 96px tall                                                | Bento, gachapon booklet, footer |

It is paper: flat colour, 2px ink edges, no gradient, no shine. It may be **pulled off**, and that is its one signature motion: opening something always starts by sliding its obi away.

### Patterns

All four come from the sun mark, so they belong to Sunnyside and not to a stock library. Ink on a brand colour.

| Name         | Comes from                    | Traditional relative     |
| ------------ | ----------------------------- | ------------------------ |
| **Sun wave** | Half suns with a centre dot   | _Seigaiha_, waves        |
| **Ray**      | The sun's triangular rays     | _Uroko_, scales          |
| **Ring**     | The sun's outline, overlapped | _Shippō_, linked circles |
| **Check**    | Squares holding small suns    | _Ichimatsu_, checks      |

A pattern fills a band, a foot or a cloth. Never a whole background, and never behind text.

### Sleeves: one ground and one obi each

| Section             | Ground           | Text  | Obi and pattern     | Word |
| ------------------- | ---------------- | ----- | ------------------- | ---- |
| A-01 About          | Paper `#f3ecdf`  | Ink   | Cobalt, Sun wave    | 人   |
| A-02 Show & tell    | Night `#1d2258`  | Cream | Tangerine, Ray      | 試作 |
| A-03 Work           | Cobalt `#3d53d6` | Cream | Butter, Ring        | 作品 |
| A-04 Skills         | Butter `#ffd23f` | Ink   | Cobalt, Check       | 弁当 |
| A-05 Contact        | Pink `#ffb6e1`   | Ink   | Mint, Ray           | 便り |
| Back cover (footer) | Cobalt `#3d53d6` | Cream | Tangerine, Sun wave | 朝   |

"One loud field at a time" still holds: a sleeve has one ground, and only one sleeve is being read.

**Contrast, computed:** ink on tangerine 5.98, on butter 11.84, on pink 10.61, on mint 12.16 · cream on cobalt 5.93, on night 14.2 · butter on night 10.23.
**Not for text:** ink on cobalt 2.77, cream on tangerine 2.75, cobalt on pink 3.82, muted on pink 4.06. Butter on cobalt and cobalt on butter (both 4.27) are for large titles only.

### Type

- **Syne 800** for titles, sentence case, as on `/sunnyside`.
- **Marker script** once per section, three words at most.
- **Geist** for reading. **Geist Mono** for codes and labels, never below 11px here.
- **Japanese display:** Dela Gothic One, whose weight and width sit well beside Syne. The site already ships a small subset; it is extended with only the characters in use. A native reader approves every word before launch.

### Transitions: sleeves in a crate

There is one transition for the whole page. A section holds still while the next slides up over it with 24px rounded top corners, as records do in a shop crate.

- The next sleeve starts **underneath the edge of the last one**, so there is nothing to see between them. A gap is impossible, not merely avoided.
- Each sleeve carries a **divider tab**, like the name cards in a Japanese record shop: Japanese word, code, English name. It shows before the sleeve arrives and works as a link.
- The one being covered shrinks to 0.96 and dims by 12%. Nothing else moves.
- The sun hops from one sleeve to the next over the edge.
- Reduced motion: no pinning and no shrinking. The sleeves simply follow each other, still touching.

### Real objects

Things are drawn from the real one: its parts, proportions and order of use. Then they are painted in Sunnyside.

| Rule                                                                                                                  | Why                                           |
| --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **If you can touch it, it has depth.** The vending machine and gachapon are 3D; sheets, CDs and food have an ink edge | It says what is interactive without words     |
| **If you can't, it is flat shapes** in two or three tints of the ground, with no ink edge                             | Scenery stays behind, and is only ever a hint |
| Proportions come from the real object and are written in millimetres                                                  | It reads as real even in cobalt               |
| Our own brands only: HIMA MART, HIMA DISC, HIMA CAPSULE                                                               | No real shop, maker or train line             |
| No invented facts printed on objects. A price is the project's year                                                   | Everything on the page is true                |

### The ending

> Built 24 December 2026. The full plan is [`plan.md`, section 18](./plan.md#18-the-ending-hima-post-and-capsule-morning).

![Storyboard of the ending](./design/ending/storyboard.webp)

- **HIMA POST** is the third machine: mint enamel, butter header with 便り and the Ray pattern, cream scale and slot. No 〒 and no post-office red.
- **Four hard parts,** each with a night form and a solved morning form: tangle and coil, misfit blocks and cube, bent and straight spring, cracked cube and [kintsugi](https://en.wikipedia.org/wiki/Kintsugi) cube.
- **himaone in 3D** is a thick cream tube along the marker script's own stroke, so the letters are the same hand everywhere.
- **2D and 3D always touch:** a word lands on a machine, a parcel knocks a word into its obi, the sun rises behind the letters.
- **Words to read stay HTML.** The morning sky is the only gradient allowed.

### Next: the second ending

> Agreed 24 December 2026, **not built**. The full plan is [`plan.md`, section 19](./plan.md#19-the-second-ending-postbox-and-paper-sunrise). It replaces HIMA POST and the hard parts above.

![Storyboard of the second ending](./design/ending/storyboard-2.webp)

- **Familiar first.** An object someone has to use must be one they know: a postbox and a postcard. Invented machines are for browsing, not for forms.
- **Postbox:** the round Japanese kind in tangerine enamel, cream plate with 便り. No 〒.
- **himaone** is one smooth poured piece, with no creases where strokes meet and no grain on it.
- **Paper sunrise:** Hinata as flat cut paper, 2px ink edge and hard shadow. Fuji, towers, signs and the Shinkansen keep the shapes and colours they have in the hero.
- **2D stands behind, 3D in front.** Only the train moves behind the name.

### Type that plays

**One word, one object, one move per screen.** Type carries the page and objects are guests. The empty space is planned, not left over.

| Move                 | Rule                                                                                                                     |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| **Opener**           | One Japanese word fills the flat ground, then becomes the obi. Once per section, always first. This is the signature     |
| **Stretch**          | A Syne title runs from weight 400 to 800 and grows about 1.8 times wider. Two lines at most. The final width is reserved |
| **Fill**             | One sentence turns from 16% to full ink, word by word                                                                    |
| **Sticker sentence** | Up to four stickers sit between the words, on the baseline, at cap height                                                |
| **Sheet over word**  | A taped sheet slides over giant type and stops. The type behind is never needed                                          |
| **Act it out**       | The words do what they say. Only when the meaning is really there                                                        |
| **Sound word**       | One manga sound in Dela Gothic, tilted, gone in 500ms. Only in answer to something the reader did                        |

- **Real text, always.** Split letters are hidden from screen readers and the whole sentence is given once.
- **Paragraphs never play.** They arrive on a sheet and stay still.
- **Giant** means the word fills at least 60% of the shorter side of the screen. If it is smaller, it is a title, not an opener.

**Sound words:** ピッ press · チャリン coin · ガタン drop · ガチャ crank · ポン pop · パカッ lid · ペタッ stamp.

### Motion

Uses the existing tokens: `--fast` 160ms press, `--ui` 220ms hover, `--enter` 700ms, `--slap` 620ms.

- **Pull:** an obi slides along its own length, 420ms, `cubic-bezier(.7,0,.2,1)`.
- **Drop:** things fall with gravity and settle once. No floating.
- **Hold:** text never moves while it is being read.
- At most two idle movements on screen, both stopped by reduced motion.

### Words

_Sleeve:_ a section. _Obi:_ the band. _Tab:_ the divider that names the next sleeve. _CD:_ a project. _Capsule:_ a design system. _Haul:_ what the visitor took. _Opener:_ the giant word that becomes the obi. _Sound word:_ a manga sound set as type. _Avoid:_ card (say sheet or CD), join, konbini brand names.

Paper Town (the hero) and Side A Obi (everything below it) are the current landing-page direction. The corkboard, pop-up book, former isolated hero diorama, rack, DAW, device-wall, and LCD concepts are historical and are not the visual source for new landing-page work.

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
| Side A Obi theme board and its renderer                | `design/obi/`                                                                                                    |
| Generated covers (used by `/projects`)                 | `features/landing-page/studio/work-gallery/`                                                                     |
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
