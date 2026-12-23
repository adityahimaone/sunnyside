# The Sun's Night Off: landing page story plan

> **One idea:** at the end of the hero the sun clocks off. The rest of the page is its night out in Hinata, and every section exists because of where the sun goes next. By the footer it is morning, and it goes back to work.

Written 23 December 2026. **Built on 24 December 2026**; section 0 says where the page differs from this plan. It picks up where [the Hinata city plan](./hinata-city-plan.md) stops and replaces [the Sunnyside Line plan](./sunnyside-line-plan.md).

## 0. As built

Code is in `features/landing-page/{night,carriage,alley,mart,works,post}`. Measured at 17.6 screens on desktop and 20 on a phone.

| Planned                                                                                              | Built                                                                         |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Six joins that each add 0.4 to 0.7 of a screen                                                       | They lie over the seam and add no length                                      |
| 3D machine with HTML buttons on top                                                                  | HTML machine and capsules over a 3D shop, so they work the same without WebGL |
| Turn the gachapon handle by dragging                                                                 | Click or keyboard only                                                        |
| Lucky `7777` gives a free capsule                                                                    | It gives the gold sticker; capsules were never limited                        |
| Clerk nods off, flickering letter, a dance at a full card, the sun watching the pointer on the train | Not built                                                                     |
| Retired code removed                                                                                 | Left in the repo, no longer imported by the page                              |

Still to do: a native reader for the Japanese, real phones, Safari and Firefox, and a decision record that updates ADR 0010.

**Contents:** [1 Decisions](#1-what-is-decided) · [2 Story](#2-the-story) · [3 Materials](#3-the-page-changes-material) · [4 Joins](#4-the-joins) · [5 Scenes](#5-the-scenes) · [6 HIMA MART](#6-hima-mart-the-peak) · [7 Look](#7-look-and-type) · [8 Everyone](#8-phones-keyboards-and-reduced-motion) · [9 Engineering](#9-engineering) · [10 Build order](#10-build-order) · [11 Risks](#11-risks) · [12 Your calls](#12-your-calls)

---

## 1. What is decided

| Topic       | Decision                                                                                | From                     |
| ----------- | --------------------------------------------------------------------------------------- | ------------------------ |
| Story       | Every section is one connected story, told by scroll and by the joins between sections  | You                      |
| 3D          | Not every section looks like the hero. 3D and flat paper are mixed                      | You, in your own words\* |
| Footer      | Keep the sticker footer's design. It is the model for the flat scenes                   | You                      |
| Work        | An interactive vending machine: hover, press, drop, take it from the slot, pop-up opens | You                      |
| Beside it   | A gachapon with the design systems. Random, never repeats, plus a full list             | You                      |
| Setting     | A konbini at night                                                                      | You, as a "maybe"        |
| Which story | The Sun's Night Off                                                                     | **Proposed**             |

\* You also picked "every section is a 3D set". The two disagree, so this plan follows what you wrote.

### Where the page stands today

Measured on 23 December 2026 at 1440 × 900.

| Section     | Screens  | What it is                                           | Problem                                     |
| ----------- | -------- | ---------------------------------------------------- | ------------------------------------------- |
| Hero        | 2.6      | 3D city, day to sunset, ends at the departures board | None. The story starts here                 |
| About       | 2.5      | Paper page, sticker tray, facts                      | Sunset cuts to daylight cream               |
| Show & tell | 1.4      | Four live prints on a rail                           | "Made after hours", in broad daylight       |
| Work        | 2.4      | Corkboard on cobalt                                  | Cards to read, nothing to play              |
| Skills      | 4.1      | Pop-up book with four machines                       | Longest section, no link to Work            |
| Contact     | 1.3      | Airmail postcard with a sun stamp                    | Good, but it arrives from nowhere           |
| Footer      | 1.1      | Sticker footer on cobalt                             | You like it. Keep it                        |
| **Total**   | **15.4** |                                                      | Seven good rooms with no doors between them |

---

## 2. The story

### Why this one belongs to you

1. **Sunnyside has a sun with a face.** The mark already blinks and turns its rays. This gives it something to do.
2. **The hero already sets it up.** Scrolling takes Hinata from day to sunset. Now that has a reason: the shift is over.
3. **You already wrote the theme.** The Show & tell heading says "Small studies, made after hours."
4. **HIMA MART already exists.** It is a small shop in the city model. _Hima_ (暇) is Japanese for free time, and it is the first half of HIMAONE. A shop called Free Time, open all night, is your name on a sign.
5. **It has already begun.** A small sun sticker hops from section to section today, but for no reason.

### The night

| Time  | Scene              | What the sun is     | What happens                                                             | Section     |
| ----- | ------------------ | ------------------- | ------------------------------------------------------------------------ | ----------- |
| 17:42 | Hinata Station     | The sun in the sky  | It sets behind the station, clocks off and drops through the ticket gate | Hero        |
| 18:10 | The local train    | A passenger         | It rides home past the person who built all this                         | About       |
| 20:30 | Lantern alley      | A lantern           | It lights four small shops, one by one                                   | Show & tell |
| 00:00 | HIMA MART          | A coin              | It is thirsty. The only light left on is a vending machine               | **Work**    |
| 02:00 | Inside the machine | A ball in the works | It falls in, and you see what makes the thing run                        | Skills      |
| 04:50 | The postbox        | A stamp             | It pays for a postcard: _say hi_                                         | Contact     |
| 05:30 | Sunrise            | The sun again       | First light. It goes back to work with the night's stickers              | Footer      |

**Back to the top** becomes **Next day ↑**. The sun climbs, the clouds close, and the page starts again in daylight. The page is a loop.

### Story rules

1. **One sun.** It is never in two places. If it is a coin, it is not also in the sky.
2. **Cause, not theme.** Each scene must start because of the last one. If two scenes could swap places, the join is broken.
3. **Tell it without captions.** Someone who reads nothing should still follow it. Someone who only reads should still get your CV.
4. **The clock is real.** Story time shows on something in every scene: station clock, train display, shop till, postbox plate.
5. **Work comes first.** A visitor in a hurry can jump to any section from the header and never sit through a scene.

---

## 3. The page changes material

This is what keeps it from being one long 3D demo. Each scene is made of something different, and **the sun is the only thing that passes through all of them.**

| Scene       | Made of                         | Drawn with                         | Energy |
| ----------- | ------------------------------- | ---------------------------------- | ------ |
| Hero        | Scale model                     | 3D (built)                         | ●●●●●  |
| About       | **Cut paper**, layered in depth | HTML, SVG, CSS                     | ●●     |
| Show & tell | **Cloth and lantern light**     | HTML, SVG, CSS light               | ●●●    |
| **Work**    | **Scale model**, at night       | 3D set with real HTML buttons      | ●●●●●  |
| Skills      | **Blueprint cutaway**           | SVG, reusing today's four machines | ●●●    |
| Contact     | **Card and ink**, on a counter  | HTML with CSS depth                | ●●     |
| Footer      | **Die-cut stickers**            | As it is today                     | ●●●●   |

Two 3D peaks, with paper between them. 3D returns once, at midnight, for the most important section, so it still feels special.

---

## 4. The joins

There are no fades. In every join, **something you are already looking at turns into the next place.** Each is driven by scroll, works backwards, and takes 0.4 to 0.7 of a screen.

### J1 · The ticket: 3D becomes paper (hero → About)

1. On the station wall, the last sunlight slides off the departures board.
2. The sun drops into frame, coin-sized, bounces once on the gate and goes in.
3. _Ka-chunk._ A ticket comes out: `HINATA → HOME · 17:42`, with a sun punched out of it.
4. The camera moves into the punched hole. Through it is a flat, printed evening.
5. The hole's edge leaves the screen. You are inside the print, on the train.

**Why it is good:** the move from 3D to 2D is not a trick to hide. It is the ticket.

### J2 · The doors (About → Show & tell)

The train brakes and the paper layers settle forward. Two carriage doors, each half a screen wide, slide apart. Outside it is dark, except for one string where a lantern is missing. The sun hops up and hangs itself there.

### J3 · The only light left (Show & tell → Work)

Shutters come down along the alley. The lanterns go out, right to left, until the sun is the only light. Far away there is one small, flat, white rectangle. It grows, gains edges, then a sign, then depth. **The flat rectangle turns out to be a 3D shop.** The sun rolls towards it.

### J4 · Into the slot (Work → Skills)

The sun goes into the coin slot and, this time, does not come back out. The camera follows. Black for a moment. Then white lines draw themselves on cobalt: you are inside the machine, and it is a blueprint.

### J5 · Your change (Skills → Contact)

The sun drops through the last chamber and rattles out of the coin return, _ting_, onto a blank postcard lying on the counter. It lands in the corner where the stamp goes, and stays.

### J6 · The horizon (Contact → footer)

The postcard slides into the postbox slot. The slot is a thin dark line. The line stretches to both edges of the screen and **becomes the horizon.** A warm glow gathers under it, and the sun comes up through the slot into the cobalt sticker footer.

### J7 · Next day (footer → hero)

Press **Next day ↑** and the sun leaves the footer, climbs the page and disappears into clouds. The clouds open on Hinata in full daylight, using the hero's own clouds. The full film does not replay.

---

## 5. The scenes

### 5.1 About: the 18:10 local

**Stage:** a paper train carriage seen from the side, two carriages long. Scrolling down moves it sideways. The windows show the evening passing in three paper layers: rooftops, Fuji, first lights.

| Content today       | In the carriage                                                                                                                          |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Heading, bio        | A long poster on the carriage wall, normal reading size, wording unchanged                                                               |
| Three principles    | Three hanging adverts, swaying with the train                                                                                            |
| Three jobs          | **The route map above the door**: Unzyp and Fast 8 in Jakarta on the main line, 80&Company in Kyoto as a branch. The current stop is lit |
| Memoji photo        | The passenger opposite, laptop open                                                                                                      |
| Sticker tray        | The luggage rack. Tap it, the train brakes, stickers fall under the gravity you already have                                             |
| Letterboxd, Spotify | A phone on the seat: now watching, now playing                                                                                           |
| Moving word strip   | The scrolling LED line above the windows                                                                                                 |

**Sun:** sits by the window. Hover near it and it looks at you.
**Best moment:** the train passes Fuji, and the sun presses its face to the glass.
**Length:** 2.2 screens.

### 5.2 Show & tell: lantern alley

**Stage:** a narrow lane with four small shopfronts, one for each study. Each has a cloth curtain (_noren_) that parts as the light reaches it, showing the **live print** behind.

| Shop            | Study        | On the curtain |
| --------------- | ------------ | -------------- |
| Members' bar    | Sun Club     | 日             |
| Sticker shop    | Peel Here    | 貼             |
| Type foundry    | Type Tray    | 字             |
| Spring workshop | Spring Study | 跳             |

**Interaction:** the sun is the lamp. On desktop it leans towards your pointer, and whatever it is near is lit. Studies still open in today's detail dialog, with the palette switcher.
**Best moment:** Sun Club. The lantern and the poster notice they are the same sun.
**Length:** 1.6 screens.

### 5.3 Work: HIMA MART

The peak. See [section 6](#6-hima-mart-the-peak). **Length:** 2.8 screens.

### 5.4 Skills: inside the machine

**Stage:** the vending machine cut in half and drawn as a blueprint, four chambers tall. Today's book moves sideways; this **falls**, which is what scrolling already feels like. The sun rolls and drops on one unbroken track.

| Chamber              | Group        | What the sun does there                                                                       | Reuse        |
| -------------------- | ------------ | --------------------------------------------------------------------------------------------- | ------------ |
| 1. Coin checker      | **Systems**  | Gets measured, weighed and approved. Real coin checkers test tokens. So do you: design tokens | `SystemsArt` |
| 2. Coils and shelves | **Build**    | Rides a coil past React, Next.js, TypeScript, Tailwind CSS and Node.js, labelled like stock   | `BuildArt`   |
| 3. Springs and gears | **Motion**   | Bounces. The Soft, Snap and Loose sliders change **the sun's real bounce**                    | `MotionArt`  |
| 4. Engine room       | **The rest** | Slides past Figma, Git, Cloudflare, PostgreSQL, Vitest and Go, as wiring and pipes            | `RestArt`    |

**Best moment:** set the curve to Loose and watch the sun miss the next ledge and need a second try.
**Length:** 2.6 screens, down from 4.1.

### 5.5 Contact: last post, 04:50

**Stage:** the counter outside the shop, blue before dawn: your postcard, a pen, a coffee can, a red postbox at the edge. The heading stays: **Bring me the hard part.**

- The sun is already in the stamp corner.
- The card writes itself from your night. If you took Switchyard and Kanon, it reads _"I was looking at Switchyard and Kanon."_
- **Email me** opens an email with that line already in it. If you took nothing, it is a plain email.
- **Copy email** thumps the postmark over the stamp. The sun winces.

This makes the vending machine useful: play turns into a warmer first message.
**Length:** 1.2 screens.

### 5.6 Footer: morning

**Unchanged:** cobalt field, marker _himaone_, slapped stickers, office, jobs, socials.

**Added:**

- The sun rises behind the wordmark.
- **The night's haul.** Whatever you took from the machine or the gachapon is slapped on as a sticker beside the usual ones.
- **Next day ↑** replaces _Back to the top_.

**Length:** 1.1 screens.

---

## 6. HIMA MART: the peak

### 6.1 The set

```text
                      midnight, one street lamp, a few stars
  ┌──────────────────────────────────────────────────────────────────────┐
  │  HIMA MART  暇        ☀        open all night           24           │
  ├───────────────────┬──────────────────────────────┬───────────────────┤
  │ ┌───────────────┐ │                              │   ┌───────────┐   │
  │ │ A1 A2 A3 A4   │ │   automatic doors            │   │ ● ● ● ● ● │   │
  │ │ B1 B2 B3 B4   │ │                              │   │ ● ● ● ● ● │   │
  │ │ C1 C2 C3 C4   │ │   warm shelves, magazine     │   │  ( ↻ )    │   │
  │ │ D1 D2 D3 D4   │ │   rack, clerk half asleep    │   ├───────────┤   │
  │ │ 7 7 7 _  [¢]☀ │ │                              │   │ ● ● ● ● ● │   │
  │ │ ┌───────────┐ │ │   doors = Browse all         │   │  ( ↻ )    │   │
  │ │ │ TAKE ITEM │ │ │           projects           │   └───────────┘   │
  │ └─┴───────────┴─┘ │                              │   design systems  │
  │   16 releases     │             cat              │   27 capsules     │
  └───────────────────┴──────────────────────────────┴───────────────────┘
```

**Our own shop, not FamilyMart.** Its green, white and blue stripes are a [registered colour trademark](https://www.family.co.jp/company/news_releases/2018/20180928_02.html), so the plan borrows the feeling and not the brand. HIMA MART's stripes are **cobalt, cream and tangerine**. The door chime is our own four notes.

**Camera**

| Scroll in section | View                                                          |
| ----------------- | ------------------------------------------------------------- |
| 0 to 0.5          | Whole shop. The sun rolls up. Heading: **Work that shipped.** |
| 0.5 to 1.5        | Holds on the vending machine. This is where people play       |
| 1.5 to 2.3        | Slides right, past the doors, to the gachapon                 |
| 2.3 to 2.8        | Back to the coin slot, then in (J4)                           |

Scrolling is never blocked. The view just stays still for a while.

### 6.2 The vending machine: 16 releases

You have exactly **16 releases**, which is a 4 × 4 machine. The grid is built from the data, so a seventeenth adds a row.

**Every project is a real product.** The pack shape comes from its genre, the label from its cover, colours and name.

| Pack              | Genre           | Projects                                                                                             |
| ----------------- | --------------- | ---------------------------------------------------------------------------------------------------- |
| Tall can          | Developer tools | Switchyard, Switchyard Studio, Social Vault, Tailscale Monitor, API Playground, Code Snippet Manager |
| Rice ball         | Utility         | IDX Stock Analyzer, GlazeClip, Habit Tracker                                                         |
| Milk carton       | Design system   | Kanon                                                                                                |
| Disposable camera | Photography     | Hayoloka                                                                                             |
| Tea bottle        | Corporate       | Primarindo Asia                                                                                      |
| Caramel box       | Learning        | Fullstack Wannabe                                                                                    |
| Energy drink      | Web3, DeFi      | SeaPhantom, SeaPhantom P2P                                                                           |
| Yoghurt drink     | Biotech         | Labgrownbeasts                                                                                       |

**Small true details**

- **The price is the year.** Switchyard costs `2026`. Nothing is invented.
- **Hot and cold.** This year's work has a red _hot_ strip, older work a blue _cold_ one.
- **Sold out** is never shown. Everything can be taken twice.

**Buying, step by step**

| Step  | You                      | The machine                                                                                  | Time         |
| ----- | ------------------------ | -------------------------------------------------------------------------------------------- | ------------ |
| Look  | Hover or focus an item   | It tips forward, its lamp warms, the display shows its name and price                        | 0.12 s       |
| Press | Click it, or press Enter | The sun hops into the coin slot. The button sinks                                            | 0.15 s       |
| Drop  | Watch                    | The coil turns, the item tips, falls past the glass, _thunk_. The machine rocks slightly     | 0.8 s        |
| Wait  | See the slot             | The flap glows: **Take it**                                                                  | Until you do |
| Take  | Click the flap           | A hand-sized item slides out and turns to face you                                           | 0.3 s        |
| Read  | The pop-up               | Opens from the item itself                                                                   | 0.2 s        |
| Done  | Close it                 | The item goes in your bag, a line prints on the receipt, the sun pops out of the coin return | 0.3 s        |

- **In a hurry:** press the same item again during the drop and it goes straight to the pop-up.
- **Changed your mind:** press another item and the first goes to your bag. Presses are never ignored.
- **Nobody misses the trick.** When you arrive, an item is _already in the slot_, glowing: your newest release, left by the last customer. The first thing a visitor learns is _take it_.
- **Lucky number.** Many Japanese machines spin four digits after a purchase, and matching numbers win a free drink ([DyDo explains theirs](https://www.dydo.co.jp/sp/corporate/3min/jihanki02/)). Ours can land on `7777`, which gives a free turn on the gachapon and a gold sticker for the footer.

**The pop-up is the back of the pack**

```text
 ┌──────────────────────────────────────────────────────────┐
 │  [ item, turns     ]   SWITCHYARD                  A1  × │
 │  [ as you drag it  ]   Developer tools · 2026            │
 │  [                 ]   Description, unchanged            │
 │  [ cover print     ]                                     │
 │                        INGREDIENTS   the stack           │
 │                        MADE BY       your role           │
 │                        INSIDE        the highlights      │
 │                                                          │
 │   Read the notes →     Visit the site ↗      ‹ A4   A2 › │
 └──────────────────────────────────────────────────────────┘
```

All of it is existing project data. Only the labels change.

### 6.3 The gachapon: 27 design systems

Two machines, one on top of the other, full of capsules in each system's own colour.

1. **Turn the handle.** Drag it round, or click, or press Enter. It clicks and resists, _gacha gacha_.
2. **_Pon._** One capsule rolls out and rocks to a stop.
3. **Open it.** The halves twist apart. Inside is a tiny folded brand sheet.
4. **The sheet unfolds** into the pop-up: cover, tagline, palette, tags and **Open the case**.

- **Random, no repeats** until all 27 are found. The count comes from live data, so new systems join by themselves.
- **Collection card.** A stamp card beside the machine, `3 / 27`. Open it to see the full list, where found systems are in colour. **Every name is a link from the start**, so nobody has to play to see the work.
- **Finish the card** and the sun does a small dance. That is the prize.

### 6.4 The receipt

A paper receipt grows from the machine as you take things:

```text
        HIMA MART  暇
     open all night · 24
  ----------------------------
  A1  Switchyard          2026
  B3  Kanon               2026
  G   Riso Co.          capsule
  ----------------------------
  3 items       thank you, come
                 back at sunrise
```

Each line links to its project. The receipt feeds Contact's email line and the footer's stickers. It is kept for this visit only.

### 6.5 Little things that make it alive

Moths around the street lamp · the clerk nods off and wakes when an item drops · the doors open if you point at them, with the chime · a cat that sits on the warmest machine · a second-hand bicycle · the shop sign's one flickering letter · the last train crossing far behind, lit from inside.

**Two at a time at most.** The city hero taught us that detail turns into noise quickly.

---

## 7. Look and type

- **Colours stay exactly Sunnyside.** Night is cobalt (`#1d2258` to `#4c5fe0`), never black. Paper stays cream and picks up the scene's light.
- **Light is the art direction.** One warm light per scene: train lamps, lantern, shop, blueprint lines, dawn. The sun is always near it.
- **One accent leads each scene:** pink evening · tangerine lanterns · cobalt, cream and tangerine shop · butter on blueprint · red postbox · butter sunrise.
- **Type:** Syne for headings, Geist for reading, Geist Mono for tickets, labels and receipts, the marker script once per scene. Japanese is flavour and never needed to understand anything.
- **Headings keep your words.** _I make the interface and the thing behind it._ · _Small studies, made after hours._ · _Work that shipped._ · _What I reach for._ · _Bring me the hard part._
- **The side dots become a clock.** Same links, labelled `17:42 Station` to `05:30 Morning`. It is the page's progress bar.
- **Sound is off until someone turns it on:** gate, coil, thunk, handle, coin, chime.

---

## 8. Phones, keyboards and reduced motion

| Case                         | What they get                                                                                                                                                                          |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phone**                    | Same story, shorter. About scrolls down past the windows instead of sideways. The vending machine fills the screen at 4 × 4 with a tap target of at least 44 px. Swipe to the gachapon |
| **Keyboard**                 | Items are real buttons in a real list. Arrow keys move, Enter buys, Enter takes. Focus goes into the pop-up and returns to the item                                                    |
| **Screen reader**            | Hears "Switchyard, developer tools, 2026, button", then "Switchyard is in the slot". Scenery is hidden                                                                                 |
| **Reduced motion**           | No sliding camera and no falling. Each join is a clean cut, the sun is already in its place in every scene, and an item appears in the slot at once                                    |
| **No WebGL, or slow device** | The machine is drawn flat in the footer's sticker style, with the same buttons and pop-ups. **Built first**, so it is a real version and not an apology                                |
| **Search engines**           | All projects, systems, jobs and skills are in the page's HTML from the server                                                                                                          |

---

## 9. Engineering

### 9.1 Structure

```text
features/landing-page/
  night/      the sun, the clock, scene progress, the joins
  hero/       built
  carriage/   About
  alley/      Show & tell
  mart/       Work: machine, gachapon, receipt, pop-ups
    model/    the 3D set only
  works/      Skills
  post/       Contact
```

Each scene owns its own styles and exports one named view, as `AGENTS.md` asks.

### 9.2 How it runs

- **One progress number per scene,** 0 to 1, from native scrolling. CSS and the 3D set both read it, so they cannot drift apart.
- **One sun, two bodies:** an SVG in flat scenes and a coin mesh in 3D. At a join the 3D sun's screen position is handed to the SVG for one frame. The hero already does this to line up the HTML departures board with the 3D wall.
- **Real buttons on a 3D machine.** The set reports where its 16 items are on screen, and HTML buttons sit exactly on top.
- **The purchase is a small state machine** (_idle, dropping, in the slot, taken_) with no 3D in it, so it can be unit tested and shared by the flat version.
- **3D sleeps.** Only one 3D scene draws at a time, and nothing draws off screen.

### 9.3 Reuse

| Already here                                                        | Becomes                             |
| ------------------------------------------------------------------- | ----------------------------------- |
| City model kit, surface, lens, shade baking, adaptive resolution    | The konbini set, in the same finish |
| `HIMA MART` sign, `vendingMachine`, `lampPost`, `bicycle`, `figure` | First version of the set            |
| Print sheet                                                         | Pack labels, in one image           |
| Sun sticker journey                                                 | The sun's path through the night    |
| Sticker tray gravity                                                | Luggage rack                        |
| `BuildArt`, `MotionArt`, `SystemsArt`, `RestArt`                    | The four chambers                   |
| `gacha-pool.ts`                                                     | No-repeat drawing                   |
| Showcase prints and dialog, postcard, sticker footer                | Kept, restaged                      |

**Would be retired:** corkboard, pop-up book frame, moving word strip, old hero folders.

### 9.4 Budgets

| Thing                                    | Limit                                                                |
| ---------------------------------------- | -------------------------------------------------------------------- |
| Page length                              | 17.5 screens on desktop (15.4 today)                                 |
| Late frames while scrolling, on your Mac | Under 2% (the hero is about 1%)                                      |
| Konbini set                              | 60,000 triangles, 40 draw calls. The city is about 109,000 triangles |
| Extra code before the hero is usable     | None. Every scene loads as it gets near                              |
| Layout shift                             | 0                                                                    |
| Press to item in the slot                | 1.1 s                                                                |

**Length:** hero 2.6 + scenes 11.5 (About 2.2, alley 1.6, Work 2.8, Skills 2.6, Contact 1.2, footer 1.1) + six joins 3.4 = **17.5**. If it drags, shorten joins before scenes.

---

## 10. Build order

Each step ends with something you can scroll and judge.

| #   | Step                                                                                                                   | You approve                                                     |
| --- | ---------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| 1   | **Grey run.** The whole page in flat grey blocks: real lengths, all joins, the sun as a plain circle                   | The story and the pace. The cheapest moment to change your mind |
| 2   | **Flat machine.** Vending machine, gachapon, pop-ups and receipt in the footer's sticker style, fully working          | How buying feels                                                |
| 3   | **Look Test: HIMA MART.** One finished 3D view, as we did for the city                                                 | The konbini's look                                              |
| 4   | **3D machine.** The set, the camera, J3 and J4                                                                         | The peak                                                        |
| 5   | **Inside the machine.** Skills                                                                                         | The fall                                                        |
| 6   | **The train.** About, J1 and J2                                                                                        | The first join                                                  |
| 7   | **The alley.** Show & tell                                                                                             | The lantern                                                     |
| 8   | **Post and morning.** Contact, footer, J5 to J7                                                                        | The ending                                                      |
| 9   | **Sound, small life, clean-up.** Remove retired code, replace the eight outdated browser tests, measure on real phones | Ready to ship                                                   |

Steps 1 and 2 are worth doing even if the 3D never happens.

**Tests to write along the way:** every project and system can be reached by keyboard · no repeat until the set is complete · the pop-up returns focus · the sun is in exactly one place at any scroll position · nothing overflows sideways at 320, 390, 820 and 1440 px.

---

## 11. Risks

| Risk                                  | Answer                                                                                                                      |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| The story gets in the way of the work | Header jumps, direct links, "in a hurry" press, everything in HTML. Test: find Switchyard's page in two clicks from the top |
| Six materials look like six websites  | One palette, one type set, one sun, one light per scene. The grey run and Look Test catch this early                        |
| Reading while things move sideways    | Text holds still while it is being read. Only the windows move                                                              |
| A second 3D scene is heavy on phones  | The flat version is built first and is the fallback                                                                         |
| Too much detail, again                | Two moving extras at a time, and night hides the rest                                                                       |
| Japanese used wrongly                 | A native reader checks every sign before launch, the city's included                                                        |
| The joins break on fast scrolling     | Joins depend on position, not time, so any speed or direction is a valid frame                                              |

---

## 12. Your calls

Each has a default, so none of these blocks the grey run.

| #   | Question                                                     | Default                                                                     |
| --- | ------------------------------------------------------------ | --------------------------------------------------------------------------- |
| 1   | Is _The Sun's Night Off_ the story?                          | Yes                                                                         |
| 2   | Can the corkboard go once the machine works?                 | Yes. It stays until step 4 is approved                                      |
| 3   | If someone picks **Day** in the hero, does night still fall? | Yes. Their choice rules the hero, and the ticket takes them to 17:42        |
| 4   | Sound?                                                       | Yes, off until turned on                                                    |
| 5   | Should the sun have a name?                                  | _Hina_, from Hinata, used only in the code and docs                         |
| 6   | Order of the peak: is Work fourth, or earlier?               | Fourth. The night has to get dark first, and the header goes straight there |

### Ideas kept for later

A different clerk each visit · the shop's weather follows Jakarta's · a second machine with the blog posts · the receipt as a shareable image · an "employee door" to `/sunnyside`.

### Words we will use

- **The sun:** the page's one character. Never two at once.
- **Join:** the scroll-driven moment where one scene becomes the next.
- **Material:** what a scene is made of.
- **HIMA MART:** the konbini. _Avoid:_ FamilyMart, "the shop section".
- **The slot:** where a bought item waits to be taken.
- **Haul:** what a visitor took tonight. Shown on the receipt, in the email and on the footer.
- **Grey run:** the whole story in grey blocks, approved before any scene is finished.

Once the grey run is approved, this needs a decision record: [ADR 0010](./adr/0010-hero-only-city-as-a-scale-model.md) says Hinata lives only in the hero, and HIMA MART changes that.
