# Sunnyside Line: landing page redesign plan

> **One idea:** the whole landing page is a train ride through one small paper city, from sunrise to night. Every section is a station on the same track. Scrolling moves the train.

Based on `adityahimaone/sunnyside@137bc6c` (main) and the live site, checked 23 Dec 2026.

> **Superseded in part, 23 Dec 2026:** the city, ride and terminus are replaced by [`docs/hinata-city-plan.md`](docs/hinata-city-plan.md). The rest describes what is built today.

> **Status, 23 Dec 2026:** built. Differences from this plan: hero 3.1 screens and transits 0.74 to keep the page short; the headline card sits bottom right so it never covers the name; on phones HIMAONE stays one word instead of stacking; the building screens print project titles rather than covers, to save weight; sounds, the hover-lit districts and a new OG image are not in yet.

**Contents:** [1 Audit](#1-what-is-there-today) · [2 Concept](#2-the-concept) · [3 City map](#3-city-map) · [4 Hero](#4-hero-clouds-then-city) · [5 Sections](#5-sections-as-stations) · [6 Seams](#6-how-scenes-connect) · [7 Design system](#7-design-system-upgrade) · [8 Signage copy](#8-signage-and-copy-deck) · [9 Engineering](#9-engineering) · [10 Mobile, access, SEO](#10-mobile-accessibility-seo) · [11 Build order](#11-build-order) · [12 Risks](#12-risks) · [13 Decisions](#13-decisions-for-you)

---

## 1. What is there today

### Keep

| Asset | Why it stays |
|---|---|
| Papercraft 3D look: flat colour, ink edges, hard shadow | It is already recognisable. This is the brand, not a phase |
| Figure-8 elevated railway (`VERTS` → fillet → arc-length → `poseOnRail`) | Solid maths. The new track is new waypoints through the same functions |
| Cobalt cutting mat | Becomes the ground the paper city is built on |
| Hot items, hover lift, train boost, billboard slides | Reused as the city's interaction kit |
| Sun mark, stickers, marker script (`lib/script-alphabet.ts`) | Carried into signs, stamps and the clouds' reveal |
| Skills machine, cork moodboard, airmail postcard, sticker footer | Good pieces. They get an address in the city, not a rewrite |

### Fix

| # | Finding | Evidence | Answer |
|---|---|---|---|
| F1 | **The city ends at the hero.** After it come paper, cork, wood and machines with no shared place | Section backgrounds jump from blue to cream to cobalt | One world, one camera, one track (§3, §6) |
| F2 | **Your brand is hidden by your own city.** The "himaone" wordmark sits behind the diorama, and the biggest word on screen is INTERFACES | `backdropWordmark` is `z-index: 1`, the stage is `2` | HIMAONE becomes the architecture (§4.3) |
| F3 | **The hero has nothing to click.** 0 links or buttons, and its only `h1` is visually hidden | Counted on the live DOM | Visible DOM headline, two CTAs, departures board (§4.4) |
| F4 | **Clicking the city shrinks it.** This will conflict with clickable buildings | `onClick` → `onToggleScale` | Remove the scale toggle |
| F5 | **Too many draw calls to grow.** About **1,590 per frame** on average (peak 1,914) for a scene this size | Measured over 120 live frames. Almost every box is its own mesh plus its own edge lines | Merge and instance *before* adding a city (§9.3). **This is the main technical gate** |
| F6 | The main 3D chunk is 614 KB decoded, about 163 KB transferred | Live resource timing | Keep it out of first paint; load districts separately |
| F7 | Slow opening: roughly 4.8 s from scene start until the city is full size | 1.0 s write + drop from 1.2 s + 0.88 s scale-up | One cloud intro, 2.4 s, skippable (§4.1) |
| F8 | Billboards use system fonts, not brand fonts | `ctx.font = '… system-ui'` | Syne and Geist Mono in every texture |
| F9 | Dead code: the old `studio/hero/` scene, gacha hero, `LandingGate`, horizon and sunlight folders are not mounted on the page | Import search | Salvage two ideas (gacha, cover-before-paint), delete the rest last |
| F10 | `docs/perf-baseline.md` still says "to fill", and `e2e/landing-page.spec.ts` looks for `data-deck-flip-inner`, which no longer exists | Repo | Record a real baseline and update the spec in Phase 0 |

---

## 2. The concept

### 2.1 Why Japan makes sense for *you*

A Japanese city can look like borrowed decoration. These four links make it yours:

1. **Sunnyside has a Japanese word.** 日向 (*hinata*) means a place in the sun. The city is **Hinata**.
2. **Your handle reads naturally in katakana.** ヒマワン (*himawan*) covers both "Himawan" and "hima-one".
3. **You worked for a Kyoto company.** 80&Company, Apr to Sep 2024, is already on the page. It gets a real stop in the About district.
4. **Jakarta runs on trains from Tokyo.** Many Jakarta commuter trains are second-hand Japanese units, mostly the JR East 205 series. So your train is a Tokyo train with a Jakarta life: **one line, two cities**.

(Source for 4: [VOI on the KRL fleet](https://voi.id/en/amp/579079). Newer trains are replacing them, so re-check before putting numbers on the site.)

Point 4 is the story to tell. It explains the train and keeps you Indonesian inside a Japanese set.

### 2.2 The rules

1. **One line.** The track never breaks between hero and footer.
2. **One day.** Scroll is time: dawn clouds at the top, night city at the bottom.
3. **One sun.** It crosses the sky as scroll progress, then the tower light takes over.
4. **The city performs, then sits down.** It moves in transit and goes still while someone reads.
5. **Real text stays real.** Anything a visitor needs is HTML. 3D signs repeat it or add flavour.

### 2.3 Directions considered

| Direction | For | Against | Verdict |
|---|---|---|---|
| A. New Japanese hero, same page below | Cheapest | Leaves F1 unsolved | No |
| B. Full 3D page, content on 3D buildings | Most spectacular | Unreadable, poor SEO and accessibility, weak on phones | No |
| **C. One persistent city, HTML paper sheets at each station** | Seamless *and* readable. Current sections survive | Needs disciplined camera and performance work | **Go** |

---

## 3. City map

The ∞ track stays and becomes the plan of the whole city. It crosses itself at HIMAONE, so the train passes your name **twice**: over the top at the start, underneath at the halfway point.

```text
        WEST LOOP: who I am                   EAST LOOP: what I do

      ╭──── 01 SHRINE HILL ───╮           ╭──── 04 THE DEPOT ─────╮
      │     About             │           │     Skills            │
      │     torii, trees      ╰──╮     ╭──╯     sheds, cranes     │
      │                          ╲   ╱                            │
      │                    ★ H I M A O N E ★                      │
      │                      00 HINATA STATION                    │
      │                          ╱   ╲                            │
      │     02 PRINT ALLEY    ╭──╯     ╰──╮     05 SIGNAL TOWER   │
      │     Show & tell       │           │     Contact           │
      ╰──── lanterns ─────────╯           ╰──── plaza, postbox ───╯
                                  ↑
                     03 THE CROSSING (Work)
                     street level, below the letters

 Ride: 00 → 01 → 02 → under the letters → 03 → 04 → 05 → back to 00
 Edges: cobalt mat · bay with bridge · paper mountain · clouds
```

| Stop | Section | Time | Sky, top → bottom | City behaviour |
|---|---|---|---|---|
| 00 Hinata Station ひなた | Hero | Sunrise | `#6f86f0` → `#ffd9b8` | Everything wakes up |
| 01 Shrine Hill 参道 | About | Morning | `#3d53d6` → `#a9c8ff` | Quiet: leaves, birds |
| 02 Print Alley 横丁 | Show & tell | Afternoon | `#3d53d6` → `#ffd23f` | Lanterns, posters |
| 03 The Crossing 交差点 | Work | Sunset | `#2c3cae` → `#ff6a2b` | Screens switch on, rush hour |
| 04 The Depot 車両基地 | Skills | Blue hour | `#232642` → `#3d53d6` | Machines, warm interiors |
| 05 Signal Tower 終点 | Contact | Night | `#14163a` → `#2b3da8` | Windows and tower lit |
| ↺ Terminus | Footer | Night → first train | `#14163a` | Whole city, HIMAONE in neon |

---

## 4. Hero: clouds, then city

Length: **3.5 screens**, using `position: sticky` and native scroll. No scroll-jacking.

### 4.1 Beat 0: the clouds open (time-based, 2.4 s)

| Time | What happens |
|---|---|
| 0.0 s | The server has already painted a cobalt sky full of paper clouds, with your name and headline readable. **Pure HTML and CSS, so there is no blank frame** |
| 0.0–0.6 s | Clouds drift. The marker script writes *sunnyside* across them |
| 0.6–1.0 s | The sun mark rises behind the clouds and opens its eyes |
| 1.0–2.0 s | Clouds part left and right in three depth layers. Tower tip appears first, then the letters, then the streets |
| 1.6–2.4 s | The train enters through the **O**. Birds scatter. Headline settles bottom-left |

- **3D not ready?** The clouds keep drifting. After 4 s, open onto the static poster and swap in the live city when it loads.
- **Skip:** any scroll, key or tap jumps to the open state.
- **Once per session** in full; return visits get a 0.6 s parting.
- This replaces the current write-then-drop opening. The falling buildings go; clouds are the only entrance.

### 4.2 Beats 1 to 3: scroll-driven

| Beat | Scroll | Camera | What the visitor sees |
|---|---|---|---|
| 1. **The city** | 0–0.8 screens | Wide, isometric, as today | Full skyline, giant HIMAONE, tower, torii, bay. Headline and CTAs |
| 2. **The signs** | 0.8–2.0 | Glides down past the letters to rooftop level | Three signs pass, one at a time: **Interfaces · Design systems · Motion** |
| 3. **The platform** | 2.0–3.2 | Lands on Hinata Station platform | Departures board flips to life. **This is the navigation** |
| Exit | 3.2–3.5 | Boards the train heading west | Doors close, city slides past to 01 |

### 4.3 HIMAONE as architecture

Seven letters, each a building about twice the height of today's INTERFACES letters. They must read as **one word first**, and as buildings second.

| Letter | Building | Moment |
|---|---|---|
| **H** | Twin towers with a sky-bridge | Tiny people cross the bar |
| **I** | Slim LED tower | Vertical ticker: ヒマワン |
| **M** | Two paper-mountain peaks with snow caps | The sun rises in its notch |
| **A** | Pitched roof, open base | Street runs through it |
| **O** | Round tunnel | **The train passes through it** |
| **N** | Office block with a diagonal escalator | Escalator moves |
| **E** | Three open floors | Each floor is a tiny studio: design, code, motion |

- Faces `#fffaf1`, sides ink, like today. At night the faces dim and butter neon outlines switch on.
- Only **H, M and O** are new shapes. I, N, E and A already exist in `makeLetterShape`.
- **Legibility test:** a 320 px wide screenshot must read "HIMAONE" in under a second. Keep the outer silhouettes clean and put detail inside them.

### 4.4 The missing scene: your navigation (recommended answer)

You asked what this scene should be. Three options:

| Option | Idea | Verdict |
|---|---|---|
| **A. Departures board** | A split-flap board on the platform lists each section as a destination | **Recommended.** Everyone knows how to use one, it introduces the line metaphor, and it is a plain list in HTML |
| B. Clickable city map | The camera rises and districts become buttons | Good as the *menu* later; harder on phones |
| C. Capsule machine | Turn the knob, get a random project | Fun, but not navigation. Use it in Work |

```text
 ┌───────────────────────────────────────────────────────────────┐
 │  HINATA STATION  ひなた                    DEPARTURES  出発   │
 ├──────┬───────────────┬──────────────────────────┬─────────────┤
 │ H 01 │ ABOUT         │ Who builds this          │ NOW BOARDING│
 │ H 02 │ SHOW & TELL   │ Small studies            │ ON TIME     │
 │ H 03 │ WORK          │ 16 releases, 27 systems  │ EXPRESS     │
 │ H 04 │ SKILLS        │ What I reach for         │ ON TIME     │
 │ H 05 │ CONTACT       │ Bring me the hard part   │ ALWAYS OPEN │
 └──────┴───────────────┴──────────────────────────┴─────────────┘
    Keep scrolling to ride the local train, or pick a stop.
```

- Rows are real links (`<nav><a href="#work">`). Flap letters are decoration on top.
- Hovering a row lights that district in the background.
- Counts come from `WORK_PROJECTS` and `DESIGN_CASES`, never typed by hand.
- **Scrolling = local train** (every stop). **Clicking = express** (cloud wipe, straight there).

### 4.5 Hero text in HTML

> **Aditya Himawan** · Design engineer, Jakarta
> # I build the interface and the city behind it.
> Product UI, design systems and motion, made in the browser.
> `See the work` `Ride the line ↓`

The About heading already says "I make the interface and the thing behind it", so the two echo each other. If that feels repetitive, use *"Interfaces with a sunny side."*

### 4.6 What lives in the city

| Group | Cast | Desktop / mobile |
|---|---|---|
| Rail | Butter-and-tangerine Hinata local, silver express, a small maintenance car | 2 trains + 1 / 1 |
| Road | Boxy kei cars, taxis, kei trucks, city bus, delivery scooters | 18 / 6 |
| **Jakarta cameos** | Orange bajaj, a food cart (*gerobak*), an ojek rider | 3 / 1 |
| Sky | Bird flock, blimp with LED text, one plane towing a banner, koi streamers | 14 birds + 3 / 5 + 1 |
| Water | Two boats, one ferry | 3 / 0 |
| People | Simple peg figures at crossings and platforms, some with umbrellas | 40 / 10 |
| Street | Vending machines, utility poles and wires, konbini, ramen stall, postbox, sakura and ginkgo trees | Merged per district |
| Landmarks | Lattice tower, shrine and torii, five-storey pagoda, paper mountain, bay bridge | All |

**Interactions, one per landmark:** train → horn and speed boost (existing) · billboard → next slide (existing) · tower → colour change · torii → petals · vending machine → drops a sticker · cat → follows the cursor. Tapping empty city does nothing.

---

## 5. Sections as stations

Each station has the same skeleton, so the system is learnable:

**Arrive** (camera settles, station sign shows) → **Read** (paper sheet covers most of the city, city goes still) → **Depart** (sheet lifts, train leaves).

### 01 · Shrine Hill (About)

- **Arrival:** the train climbs out of the letters and passes through a row of torii. The frame-filling gate is the wipe into the section.
- **Stage:** city view on the right, content sheet on the left.
- **Content mapping**

| Today | Becomes |
|---|---|
| Heading and bio | Main sheet, unchanged text |
| Three principles | Three wooden plaques on a rack near the path |
| Work history | **A mini line map**: Unzyp (Jakarta) → Fast 8 (Jakarta, current stop) with **80&Company (Kyoto)** as a branch line |
| Memoji photo | Commuter pass: name, role, "valid from 2022" |
| Sticker tray physics | Kept, smaller: "lost property" tray |
| Off-screen links | Two vending machines: Letterboxd, Spotify |

- **Why here:** the quietest place in the city suits the most personal section.
- **Target length:** about 2.2 screens, down from about 2.8.

### 02 · Print Alley (Show & tell)

- **Arrival:** downhill into a narrow lane, lanterns lighting one after another as you scroll.
- **Stage:** four shopfronts with noren curtains, one per study: Sun Club, Peel Here, Type Tray, Spring Study.
- **Interaction:** the current drag/scroll rail stays. Opening a study parts the curtain, then shows the existing dialog.
- **Copy:** "Small studies, made after hours." It already fits an evening alley. Do not change it.
- **Target:** 1.4 screens.

### 03 · The Crossing (Work): the peak

- **Arrival:** the train passes **under** HIMAONE at sunset. Building screens switch on in sequence and the crowd crosses. This is the loudest moment after the hero.
- **Stage:** six building screens show the six featured releases. Then the camera drops to the **station noticeboard**, which is your existing cork moodboard.
- **Keep:** filters, tape, hover peek, stamping, Lucky dip.
- **Change:** `Lucky dip` becomes a capsule machine beside the board. `gacha-pool.ts` already sorts projects into Design / Code / Product / Surprise, so reuse it.
- **Rule:** screens use still covers and load one GIF or video at a time, only on hover or focus.
- **Target:** 2.2 screens, down from about 2.7.

### 04 · The Depot (Skills)

- **Arrival:** the train goes in for maintenance. The shed roof lifts off like a doll's house.
- **Stage:** four bays matching the four groups you already have. The current paper machines sit *inside* the bays.

| Bay | Group | Machine |
|---|---|---|
| 1 | Build | Crane assembling a carriage from component blocks |
| 2 | Motion | Existing sun-and-gears machine; its curve sliders drive the **real train's easing** |
| 3 | Systems | Signal box: tokens as levers that recolour the carriage |
| 4 | The rest | Tool wall and drawers |

- **Payoff:** what you build in the Depot is the train that leaves it. The skills visibly change something.
- **Target:** 2.5 screens, down from about 4. This is the longest section today and the best place to cut.

### 05 · Signal Tower (Contact)

- **Arrival:** night. The train stops at a plaza under the lit tower.
- **Stage:** your airmail postcard at a red postbox. The tower is an antenna, so **contact means sending a signal**.
- **Interaction:** `Copy email` stamps the postcard and sends a light pulse up the tower. The whole city blinks once in reply.
- **Keep:** "Bring me the hard part.", the copy button, the reply-time promise.
- **Target:** 1.3 screens.

### ↺ · Terminus (Footer)

- The camera pulls back to the hero's exact framing, now at night. Neon HIMAONE, lit windows, last train crossing.
- The sticker footer sits below on cobalt. `Back to the top` becomes **"First train 始発 ↑"**: clouds close, the sun rises, and you are at the start. **The page is a loop, like the track.**
- One large name only: when neon HIMAONE is in view, hold back the footer's marker wordmark until the city has scrolled away.

### Optional layer: stamp rally

Japanese stations offer collectable stamps, and your Work board already has a stamp mechanic. Give each station one stamp. Six stamps unlock a downloadable Sunnyside sticker sheet. Stored in `localStorage`, never required, never shown as a pop-up.

---

## 6. How scenes connect

| Seam | Wipe | Carries across |
|---|---|---|
| Clouds → 00 | Clouds part | Sun mark |
| 00 → 01 | Train doors, then torii pass | Train, west track |
| 01 → 02 | Leaves turn into paper scraps, then posters | Falling particles |
| 02 → 03 | Tunnel under HIMAONE | Lantern glow becomes screen glow |
| 03 → 04 | Follow one carriage into the shed | The carriage |
| 04 → 05 | Shed doors open to night | The repaired train |
| 05 → ↺ | Tower pulse, camera pulls back | Light |
| ↺ → 00 | Clouds close and reopen | Sun mark |

**Four continuity threads:** the track is always in frame during transit · the sky never cuts, only blends · the paper sheet always enters from the same edge · the header line map always shows where you are.

**Pacing**

```text
 energy
  █ clouds/city                 █ crossing                █ night pull-back
  █ ▆ signs                     █ ▆                       █
  █ █ ▅ board         ▄ alley   █ █         ▅ depot       █
  █ █ █ ▂ shrine ▂ ▂  █ ▃       █ █ ▃ board █ ▃     ▄ tower
 ─────────────────────────────────────────────────────────────→
```

**Length budget:** hero 3.5 + transits 3.5 (five at 0.7) + stations 9.6 + terminus 1.2 = **17.8 screens**, against about 14.4 today. Do not go over 18. If it drags, shorten transits first.

---

## 7. Design system upgrade

### 7.1 Principles: what changes in `design.md`

| Current rule | Proposed |
|---|---|
| Paper is the room | **Paper is the city.** Sheets, signs, buildings and tickets are the same material |
| One loud field at a time | Keep. In practice: loud city *or* loud content, never both |
| Motion earns its place / no perpetual motion | Keep, with one exception: the city may idle in the hero and transits. It stops while reading and has a pause button |
| Edges feel printed, not floating | Keep, and apply it to the header, which currently uses liquid glass |
| *(new)* | **Wayfinding first.** Every sign must also help you navigate or tell you something true |

### 7.2 Colour

All current tokens stay. Add only what day and night need:

| Token | Value | Use |
|---|---|---|
| `--night` | `#14163a` | Night sky, night sheets |
| `--sky-dawn-hi` | `#6f86f0` | Dawn sky, top |
| `--sky-dawn-lo` | `#ffd9b8` | Dawn sky, horizon |
| `--lamp` | `= butter #ffd23f` | Windows, neon, LED |
| `--gate` | `= tangerine #ff6a2b` | Torii, tower, trains |

| Pair | Contrast | Use for text? |
|---|---|---|
| Paper Hi on night | 16.75 | Yes |
| Butter on ink (LED) | 11.84 | Yes |
| Ink on dawn horizon | 12.92 | Yes |
| Paper Hi on mat cobalt `#2b3da8` | 8.65 | Yes |
| Ink on tangerine | 5.98 | Yes |
| Paper Hi on dawn sky top | 3.18 | Large text only |
| Paper Hi on tangerine | 2.75 | **No.** Use ink on orange signs |

Text over the moving city always sits on a sheet or sign, never on the bare scene.

### 7.3 Type

- Syne, Geist, Geist Mono and the marker script keep their jobs.
- Add one Japanese display face, **Dela Gothic One** as first choice, since its weight sits well beside Syne. Self-host a subset with only the characters in §8. Target under 15 KB. Confirm licence and glyphs before subsetting.
- Japanese text is always secondary, with `lang="ja"`, and never the only label.

### 7.4 New components

| Component | Job | Replaces |
|---|---|---|
| `StationSign` | Section header: number, name, kana, previous/next stop | `SectionHead` |
| `LineMap` | Six stops and a moving train; click to travel | `ChapterRail` |
| `DeparturesBoard` | Hero navigation | new |
| `PaperSheet` | The one content surface, day and night variants | assorted panels |
| `Ticket` | Buttons and CTAs with a punched edge | mixed button styles |
| `LedTicker` | Short status text | marquee |
| `Plaque`, `CommuterPass`, `StampMark` | Small content objects | assorted cards |

**Header:** the notch island stays but becomes a paper station sign: sun mark, current stop, `Say hi`. During transit it reads "Next: Work".

### 7.5 Brand assets

- **Primary:** sun sticker and marker wordmark, unchanged.
- **Secondary (new):** line badge, a sun with `H 00` on a rounded square. Draw it from the sun mark and **do not copy real railway number plates or logos**.
- **Lockup (new):** `sunnyside · ひなた`, for signs and social only.
- **Pattern (new):** the ∞ track as a repeating line, for OG images and the 404 page.
- **404 page:** "Lost property 落とし物. This stop isn't on the line."

---

## 8. Signage and copy deck

Real copy only. No fake stats, clients or reviews on billboards.

| Where | Text |
|---|---|
| Hero sign 1 | **INTERFACES** / that stay obvious |
| Hero sign 2 | **DESIGN SYSTEMS** / teams can maintain |
| Hero sign 3 | **MOTION** / with a job |
| LED tower (I) | ヒマワン · HIMAONE · DESIGN ENGINEER |
| Blimp | OPEN TO GOOD PROBLEMS |
| Plane banner | say hi |
| Konbini | HIMA MART · open 24h, sleeps sometimes |
| Ramen stall | `npm run ramen` |
| Construction hoarding | `// TODO: more city` |
| Bus side | JAKARTA ⇄ HINATA · about 5,790 km |
| Train destination | LOCAL 各駅停車 · ABOUT → CONTACT |
| Platform voice line | Next stop: Work. Doors open on the deploy side. |
| Traffic sign | SLOW · reflow ahead |
| Vending machine | Coffee · Tea · Types |
| Tower, at contact | SIGNAL: STRONG |

**Japanese used**

| Text | Reading | Meaning | Place |
|---|---|---|---|
| 日向 / ひなた | hinata | Sunny place | City, station 00 |
| ヒマワン | himawan | Your name | Letter I, brand lockup |
| 出発 | shuppatsu | Departures | Board |
| 参道 | sandō | Shrine approach | 01 |
| 横丁 | yokochō | Side alley | 02 |
| 交差点 | kōsaten | Crossing | 03 |
| 車両基地 | sharyō kichi | Rail depot | 04 |
| 終点 | shūten | Terminus | 05 |
| 始発 | shihatsu | First train | Back to top |
| 各駅停車 | kakueki teisha | Local train | Train |
| 落とし物 | otoshimono | Lost property | 404 |

- Ask a native reader to check this list before launch.
- Write your name in katakana, not kanji: 暇 is also read *hima* and means "idle".
- **Respect rule:** no ads, logos or jokes on the shrine or torii.

---

## 9. Engineering

### 9.1 Architecture

```mermaid
flowchart LR
  S[Native scroll] --> J[journey store<br/>progress, stop, beat]
  J --> C[Camera rig]
  J --> T[Time of day]
  J --> D[District loader]
  J --> H[Header, LineMap]
  C --> R[Single fixed canvas]
  T --> R
  D --> R
  T --> V[CSS sky variables]
  P[HTML sections] --> J
```

- **One fixed canvas** behind the page, `z-index: 0`, transparent. The sky is CSS, so it works with no WebGL.
- **HTML sections scroll normally on top.** Transits are empty spacer blocks that let the city show.
- **Stay with plain Three.js**, as today. `@react-three/fiber` is installed, but converting the working rail and mesh code brings no visual gain.
- **Camera:** swap the orthographic camera for a **long-lens perspective camera** (about 14° field of view, far away). It still looks isometric when wide, but can fly through clouds and gates with real parallax. Prototype this first.
- **No smooth-scroll library.** Damp the camera, not the page.

### 9.2 Files

```text
features/landing-page/
  city/
    city-canvas.tsx          client shell, lazy import, poster fallback
    engine/                  renderer, camera-rig, time-of-day, quality, picking
    kit/                     materials, box, edges, letters, trees, signs (from paper-city-scene.ts)
    rail/                    path maths, track mesh, trains (keep logic, new waypoints)
    traffic/                 instanced cars, people, birds
    districts/               hinata, shrine, alley, crossing, depot, tower
    signage/                 canvas textures, font loading
  journey/
    stops.ts                 single source of truth
    journey-store.ts         scroll → state, no React re-render per frame
  studio/                    existing sections, restyled as stations
```

`paper-city-scene.ts` is 2,982 lines in one function. **Split it with no visual change before adding anything.**

```ts
// journey/stops.ts: header, line map, board, camera and sky all read this
export type Stop = {
  id: ChapterId                    // reuse the ids and hashes you have
  code: `H ${string}`
  name: string
  ja: { text: string; reading: string }
  railS: number                    // 0..1 along the ∞ track
  camera: {
    target: Vec3; azimuth: number; elevation: number; distance: number; fov: number
  }
  mobileCamera?: Partial<Stop['camera']>
  time: number                     // 0 dawn → 1 night
  sheet: 'left' | 'right' | 'full'
  district: () => Promise<DistrictModule>
}
```

### 9.3 Performance budget

| Metric | Today | Desktop target | Mobile target |
|---|---|---|---|
| Draw calls per frame | ~1,590 avg | **≤ 250** | ≤ 120 |
| Vertices submitted per frame | ~300k | ≤ 350k | ≤ 120k |
| 3D JS transferred | ~163 KB main chunk | ≤ 200 KB core, ≤ 25 KB per district | Same |
| Largest text visible | No visible hero headline | ≤ 1.8 s | ≤ 2.5 s |
| Layout shift | To record | ≤ 0.02 | ≤ 0.02 |
| Frame rate | 60 on your Mac | 60 | ≥ 45 on a mid-range Android |

"Today" is measured on your MacBook at DPR 2. Phones have not been measured yet.

**How to get there, in order of gain**

1. **Merge static geometry per district** into one mesh with vertex colours.
2. **Merge edge lines** the same way: one `LineSegments` per district.
3. **Instance** cars, people, trees, windows, poles, birds and cloud puffs.
4. **Stop re-rendering static shadows.** Bake once per district; give moving things simple blob shadows.
5. **Put all signs in one or two texture atlases.**
6. **Stop the loop** while a sheet covers the city, when the tab is hidden, or when paused.
7. **Adapt quality:** start at DPR 1.5, move within 1 to 2 by measured frame time.
8. **Night without bloom:** lit windows are a vertex attribute and one uniform; glows are flat sprites.

**About a PageSpeed 100:** a scene this size makes 100 on mobile unlikely if 3D starts during the test. The honest route is a fast HTML-and-poster first view, with 3D starting on idle. Do not detect Lighthouse and serve it something else: the unused `LandingGate` does this, and it would give you a score no visitor gets.

### 9.4 Fallbacks

| Case | Behaviour |
|---|---|
| No WebGL, or context lost | Six static posters, one per stop, with the same HTML |
| Reduced motion | No ride. Stills cross-fade per stop, clouds already open |
| Data saver or low memory | Posters only, with a "Load the 3D city" button |
| Deep link such as `/#work` | Camera starts at that stop, no intro |
| Clicking a far stop | Cloud wipe of 1.2 s at most, never a long flight |

---

## 10. Mobile, accessibility, SEO

**Mobile**
- Hero framed for portrait: HIMAONE stacks as **HIMA / ONE**, tower behind, train in front.
- The city shows in the hero, transits and terminus. Station content is full-width paper.
- Load only the current and next district.
- Use `svh` units so the iOS address bar does not make the camera jump.

**Accessibility**
- A visible **Pause city** button. Movement that starts by itself and lasts over 5 seconds needs one (WCAG 2.2.2).
- Keep "Skip to content" and add "Skip the ride" in the hero.
- Canvas is `aria-hidden`; one text description covers the city. Every clickable building has an HTML equivalent.
- No rapid flicker on neon. Sound is off by default, if used at all.

**SEO**
- All section text stays in the server HTML, as now.
- One visible `h1` with your name and role.
- New OG image: HIMAONE city at sunrise.

---

## 11. Build order

Each phase ships as its own `git am` patch and leaves the site deployable.

| Phase | Build | Done when |
|---|---|---|
| **0. Baseline** | Fill `perf-baseline.md`, fix stale e2e selectors, split the scene file | Hero looks identical; numbers recorded |
| **1. Budget** | Merge, instance, bake shadows, adaptive quality | **Current city at ≤ 250 draw calls** |
| **2. Greybox ride** | `stops.ts`, journey store, new camera, full ∞ track, plain boxes for districts, empty sheets | You can scroll 00 → 05 → 00 and it *feels* right in grey |
| **3. Hero** | HIMAONE letters, tower, torii, cloud intro, signs, departures board, traffic | Legibility test passes; clouds open in 2.4 s; the board works by keyboard |
| **4. System** | Tokens, `StationSign`, `LineMap`, `PaperSheet`, `Ticket`, header | `/sunnyside` specimen and `design.md` updated |
| **5. West loop** | Shrine Hill, Print Alley | About and Show & tell content complete |
| **6. East loop** | Crossing, Depot, Tower | Work, Skills and Contact complete |
| **7. Terminus** | Night city, loop, stamp rally, 404, OG image | Bottom-to-top loop has no visible cut |
| **8. Finish** | Real-phone testing, copy check, delete dead code | Budgets in §9.3 met |

**Two gates**
- **After Phase 1:** if draw calls are not under 250, do not add city.
- **After Phase 2:** judge the ride in greybox. Camera problems are cheap here and expensive after Phase 5.

**Smallest version worth launching:** Phases 0 to 4, plus sky changes behind the existing sections. That already gives you the new hero, the brand and one connected page.

---

## 12. Risks

| Risk | Plan |
|---|---|
| Scope: six districts is a lot of modelling | One shared kit, about 25 parts recombined. Launch the small version first |
| Looks like a generic "Tokyo" template | Your palette, paper look, name, Kyoto job and Jakarta details. **No cyberpunk neon rain** |
| The page feels slow to use | Express links, skip buttons, 18-screen limit |
| City distracts from the work | Rule 4: the city goes still while reading |
| Real landmarks and rail brands | Design your own tower called **Signal Tower**, inspired by the lattice shape. Avoid real names, logos and liveries. Check rights if you ever sell anything using it |
| iOS memory limits | Two districts maximum in memory, smaller textures, posters as backup |

---

## 13. Decisions for you

The plan works with the defaults. Change any you disagree with.

| # | Question | Default |
|---|---|---|
| 1 | Navigation scene | Departures board |
| 2 | Time of day | Sunrise → night with scroll, not the visitor's real clock |
| 3 | Clouds intro | Full once per session, short after |
| 4 | Jakarta cameos | Yes, small ones |
| 5 | Old hero word INTERFACES | Moves to hero sign 1 |
| 6 | Sound (station melody) | Not in the first release |
| 7 | Launch scope | Small version first (Phases 0–4), then districts |

**Next step:** Phase 0 and Phase 1, then the greybox ride.
