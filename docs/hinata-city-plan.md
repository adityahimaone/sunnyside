# Hinata: the city in the hero

Decided with Aditya on 23 December 2026. The look was approved the
same day, with two changes: HIMAONE is a giant word in the middle of the city, and
the whole city has to stay light. Terms are in
the [glossary](./glossary.md), the reasoning in
[ADR 0010](./adr/0010-hero-only-city-as-a-scale-model.md). This replaces the city,
ride and terminus parts of [the Sunnyside Line plan](./sunnyside-line-plan.md).

## 1. Decisions

| Topic       | Decision                                                                                                                                       |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Page        | City in the hero only. Transits, terminus and stamps come out; every content chapter stays                                                     |
| Finish      | Scale model. No ink outlines in 3D                                                                                                             |
| Plan        | Osaka's structure, fictional city                                                                                                              |
| HIMAONE     | Giant letters, about 30 m tall, on the river island in the middle of the city                                                                  |
| Phone word  | Two rows, HIMA over ONE, the back row on a higher base                                                                                         |
| Weight      | Light first. If something is heavy, simplify it without asking                                                                                 |
| Who you are | Name Strip at the bottom edge. The "Interfaces with a sunny side" card is removed                                                              |
| Scroll      | City, then Station Wall. About 2.5 screens                                                                                                     |
| Light       | Late-morning sun, turning to dusk on the way to the station                                                                                    |
| Signs       | English leads on three Key Signs; Street Signs are mostly Japanese                                                                             |
| Colour      | Paper Town: the exact `/sunnyside` colours. Cream city, cobalt sea, mountain and sky, small tangerine, butter and green hits (see `design.md`) |
| Opening     | Clouds lift, the town pops up. Full once a session, then under a second                                                                        |
| Rail        | Always elevated                                                                                                                                |
| Added       | Shinkansen through rice fields, in front of the mountain                                                                                       |

## 2. The map

Listed from the far side to the camera. The city runs off every edge of the
screen: no blue mat, no floating islands.

| Band           | What is there                                                           | Job in the picture                         |
| -------------- | ----------------------------------------------------------------------- | ------------------------------------------ |
| 1. Horizon     | One snow-capped mountain, lower hills, haze                             | Depth, and Japan at a glance               |
| 2. Rice fields | Flooded and green paddies, farmhouses, a small torii, power lines       | Calm area behind the busy city             |
| 3. Shinkansen  | Straight viaduct, long white train with a cobalt stripe                 | One fast, clean diagonal                   |
| 4. North       | Office towers, **Hinata Station** on the Loop Line                      | Tallest area, kept low behind the word     |
| 5. River       | Two channels around the park island that carries the **Giant Name**     | First thing you read; open water frames it |
| 6. Middle      | Tree-lined boulevard, The Crossing, covered arcade street, shrine grove | Daily life, most of the traffic and people |
| 7. Canal       | Sign wall on both banks, footbridge, reflections                        | The loudest colour in the scene            |
| 8. South       | Signal Tower on radial streets, Print Alley with lanterns and ramen     | Landmark that balances the station         |
| 9. Front       | Low houses, utility poles and wires, small shops, level street          | Close detail that sells the scale          |
| Side           | Bay with a harbour crane and suspension bridge                          | Lets the ground end naturally              |

The Loop Line rings bands 4 to 8 on concrete columns. The boulevard runs straight
from the station to the canal, so the eye travels the same path as the camera.

**Borrowed from Osaka:** a station pole and an entertainment pole on one
north-south boulevard, a long river island between them, a canal lined with signs,
a tower on radial streets further south. **Not borrowed:** any real building,
running man, crab, rail livery or logo. The mountain is not visible from Osaka;
that is fine because Hinata is not Osaka.

**Around the Giant Name:** nothing taller than about 14 m stands between it and the
camera, buildings straight behind it are muted and mid-height, and the tall towers
stay to the left and right.

## 3. Signs

Three Key Signs, three different real sign types, in reading order from the camera.

| Key Sign                              | Type                                        | Place                   |
| ------------------------------------- | ------------------------------------------- | ----------------------- |
| **INTERFACES** that stay obvious      | Backlit sign wall covering a whole facade   | North bank of the canal |
| **MOTION** with a job                 | Building screen, the only one that animates | Corner of The Crossing  |
| **DESIGN SYSTEMS** teams can maintain | Steel-framed rooftop billboard              | Tower in the north      |

| Street Sign          | Where                           | Content                                                 |
| -------------------- | ------------------------------- | ------------------------------------------------------- |
| Blade signs, stacked | Canal, arcade                   | One project per floor, real titles from `WORK_PROJECTS` |
| Tenant board         | Stairwell buildings             | The same projects as a floor list                       |
| Shop curtain         | Print Alley                     | The four Show & tell studies                            |
| Lanterns             | Print Alley, shrine             | 横丁, 参道                                              |
| Platform sign        | Station                         | ひなた / Hinata, with the next stop                     |
| Paper posters        | Walls, poles, under the viaduct | Small Sunnyside print series                            |
| Shop fronts          | Front band                      | HIMA MART, `npm run ramen`                              |

What makes them look real:

- A sign is fixed to something: brackets, frames, cables, a light above it.
- Sizes differ widely. No two neighbours share a width.
- Slight fading, a few crooked posters, dark backs and visible steel.
- By day signs are lit by the sun. At dusk they glow from inside.
- No invented clients, reviews or numbers. Nothing on the shrine or torii.
- All Japanese is checked by a native reader before launch.

## 4. Finish: the model kit

The current [`kit.ts`](../features/landing-page/city/kit.ts) idea stays: parts are
merged, so a district costs very few draw calls. What the parts are made of changes.

| Now                       | Next                                                                                     |
| ------------------------- | ---------------------------------------------------------------------------------------- |
| Sharp boxes               | Rounded edges cut at real size, so a tower and a vending machine have the same fine edge |
| Ink outline on every part | None. Edges read through light and shade                                                 |
| One flat paper material   | Concrete, painted metal, glass, tile, asphalt, water, foliage in one shared material     |
| Windows as dark squares   | Recessed glass that reflects the sky, with simple rooms behind it at dusk                |
| Hard, single shadow       | Soft sun shadow, baked once, plus baked darkness where parts meet                        |
| Bare walls                | Balconies, air-conditioning units, pipes, stairs, tanks, railings                        |
| Faceted ball trees        | Clustered leaf shapes, four species, varied size                                         |
| Block trains and cars     | Rounded nose, window band, doors, bogies, lights, pantograph                             |
| Full sharpness            | Slight lens blur at the near and far edges, desktop only                                 |

Sunnyside colours stay, but as paint: about 70% concrete, cream and roof greys, 20%
cobalt, 10% tangerine, butter, pink and mint. Colour then belongs to signs, trains
and shops, which is why they stand out.

## 5. Brand and design system

One rule links both halves: **the city is the model, the page is the paper it is
labelled with.**

- **Shared:** palette, Syne, the sun mark, sign copy.
- **HTML only:** ink outline, hard offset shadow, tape, marker script.
- **3D only:** rounded edges, soft shade, reflections, glow.
- **New to the system:** a sign family (Name Strip, Departures Board, platform sign,
  Key Sign layouts) that is used both as HTML and as printed textures in the city.
- **Sun mark in the city:** station clock, Shinkansen nose badge, manhole cover, one
  shop curtain. Small, repeated, never a billboard.
- `/sunnyside` gains a **Model kit** section showing the parts and materials.
- `design.md` is updated in the same change that ships the hero.

## 6. The two views

**View 1, the city (0 to 1 screen).** Full map, sunny. Clouds part as they do now.
Name Strip at the bottom edge: _Aditya Himawan, Design engineer, Jakarta_, and
_See the work_. This is the page's visible `h1`.

**The glide (1 to 2 screens).** Down the boulevard, past the canal sign wall and the
Crossing screen, toward the station. Light turns to dusk and signs switch on.

**View 2, the Station Wall (2 to 2.5 screens).** The camera stops square to the
wall, so the board can be plain HTML placed exactly in its frame. Each row is a real
link. A clock, posters, a ticket gate and vending machines sit around it. Then the
paper About section slides over, and the city stops rendering.

**Phones:** a portrait crop from the station down the boulevard to the canal, with
the mountain above. View 2 shows the board at full width.
**Reduced motion, data saver, no WebGL:** a still of View 1, then the board as a
normal list. **Pause city** stays.

## 7. Budget

Today's figures come from the renderer in the dev build at a 1024 by 768 viewport.
Targets are proposals until the Look Test proves them.

| Per frame        | Today              | Desktop | Phone      |
| ---------------- | ------------------ | ------- | ---------- |
| Draw calls       | 44                 | 90      | 50         |
| Triangles        | 75,562             | 450,000 | 160,000    |
| Outline segments | 17,250 lines drawn | 0       | 0          |
| Frame rate       | not recorded       | 60      | 45 or more |

If a phone misses its target, drop in this order: lens blur, room interiors,
resolution, people, cars. Never the signs.

### Look Test results (2026-12-23)

Built at `/look-test` (development only). Look approved the same day.

Measured on a MacBook M1 in headless Brave (Chromium), dev server, one page open:

| Check                   | Desktop 1440 x 860        | Phone size 375 x 812 (same Mac) |
| ----------------------- | ------------------------- | ------------------------------- |
| Frame time at 1x        | 16.7 ms, p95 16.7         | 16.7 ms, p95 16.8               |
| Frame time at 1.25x     | 16.7 ms, p95 33.4         | 16.7 ms, p95 16.7               |
| Frame time at 1.5x      | 16.8 ms, p95 33.4         | 16.7 ms, p95 16.7               |
| Draw calls              | 16                        | 16                              |
| Triangles sent, moving  | 489k (model 243k, shadow) | 489k                            |
| Triangles sent, at rest | 246k                      | 246k                            |

What this means for the full city:

- One corner already passes the desktop triangle target (450k) while the train
  moves, and is three times the phone target (160k). The city needs a light
  version of each part for the middle and far distance, a separate light set for
  phones, and a shadow that redraws only the train.
- Draw calls are not a problem.
- Most of the time goes on pixels, so sharpness is capped at 1.5x and steps down
  when frames run slow.
- Not measured: a real phone, Safari, Firefox, a production build.

### Whole city results (2026-12-23)

Built at `/city-test` (development only), in the approved finish rather than plain
blocks. Same Mac and browser as above.

| Per frame                  | One corner | Whole city, desktop  | Whole city, phone |
| -------------------------- | ---------- | -------------------- | ----------------- |
| Draw calls                 | 16         | 19                   | 19                |
| Triangles, city view       | 489k       | 143k                 | 109k              |
| Triangles, station wall    | -          | 168k                 | 134k              |
| Late frames after settling | -          | 1%, 5% in the flight | none              |
| Sharpness it settles on    | -          | 1x                   | 1.5x              |

Phone numbers come from a phone-size page on this Mac, not from a phone.

How it stays light:

- A building is one rounded box. The shared material draws its windows,
  balconies, shopfronts and roof, and lights the rooms at dusk.
- Trains and cars are repeated copies with a painted shadow, so the city's real
  shadows are drawn once instead of on every frame.
- The detailed station replaces a simple one only on the way to it.
- The scene is stored in 4 bytes a sample instead of 8 plus a depth image.
- With reduced motion nothing is drawn until something changes.

Measured limits: on this M1 a sharper picture (1.25x or 1.5x) drops frames, so the
page lowers sharpness by itself.

## 8. Build order

| Step             | Build                                                                                                                                              | Done when                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| 1. **Look Test** | One corner in the new finish: station wall, one shop building with signs, viaduct piece, one train car, street with a car and a tree, day and dusk | **You approve the look**                             |
| 2. **Whole map** | Every band in the approved finish, both views, desktop and phone. Includes most of steps 3 to 6                                                    | **You approve the layout**                           |
| 3. Kit           | All parts and materials                                                                                                                            | Every part appears in the Model kit specimen         |
| 4. City          | Bands 1 to 9, from the station outward                                                                                                             | Budget in section 7 holds                            |
| 5. Signs         | Key Signs, Street Signs, posters                                                                                                                   | Three Key Signs readable in a 1024px-wide screenshot |
| 6. Life          | Loop Line trains, Shinkansen, cars, people, boats, dusk                                                                                            | Dusk works with city paused and playing              |
| 7. Page          | Name Strip, board on the wall, remove the gaps, new still, tests, docs                                                                             | All tests pass, no unused ride code left             |

Steps 1 and 2 are cheap to change; everything after them is not.

### What step 7 removes

- `Transit`, `Terminus`, `StampButton`, `journey/stamps.ts`, and the stamp test.
- Ride legs 1 to 6 in `ride.ts`, plus the tests that expect seven legs.
- `signalCity` calls in `contact.tsx` and `skills.tsx`.
- `districts/west.ts`, `east.ts`, `hinata.ts`, once the new bands replace them.

`StationPlate` headers, the `LineMap`, cloud jumps between chapters and the capsule
machine do not depend on the gaps, so they stay unless Aditya says otherwise.

## 9. Risks

| Risk                                                         | Answer                                                                                     |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| Code-made models still look like boxes                       | That is what the Look Test is for. If it fails, buy or commission only the trains and cars |
| A full city becomes noise                                    | Muted buildings, colour only on signs and trains, rice fields and river as rest areas      |
| Rice fields and mountain get cropped on wide or tall screens | Checked in the greybox at 390, 1024, 1440 and 1920 px                                      |
| Name Strip covers the best part of the front band            | Keep it under 72 px tall and leave low houses behind it                                    |
| Phones run hot                                               | Rendering stops after the hero, on pause, and in hidden tabs                               |

## Shipped to the homepage

Only the hero changed. The other chapters are back at their committed design, to be
redesigned later; their train-line version is in `git stash`.

The hero is `features/landing-page/hero/`. Measured on the production build in
Brave on an M1, 1440 by 900: 1% late frames in the opening, none idle or while
riding; the phone size had none. Nothing is drawn off screen. Not measured on a
real phone, Safari or Firefox.

Still on disk but no longer used: the old ride (`city-scene.ts`, `city-stage.tsx`,
`hero-station.tsx`, `transit.tsx`, `clouds.tsx`, `ride.ts`, `daylight.ts`,
`districts/`, `journey-store.ts`, `stamps.ts`, and their rules and tests).

## Audit and rebuild, 23 December 2026

- Trains were inside out (their near side was invisible). Trains, cars and boats
  are now closed models in `city-vehicles.ts`; a bus, a river ferry and a lantern
  boat are new.
- Footbridges reach the island, the harbour bridge has ramps and a clear strip,
  every road crosses the canal, quay walls open for roads, and no building stands
  in the railway's curve.
- `city-traffic.ts` runs signals, queues, walkers and boat courses. People cross
  The Crossing only while cars are held.
- Hours: 0 day, 1 sunset, 2 night (`setHour`).
- Cost: the city is drawn depth first and the sky last, which pays for a 1.25x
  picture on desktop (1x before).

## Fuji, birds and calm, 23 December 2026

- **Fuji** (`city/model/city-fuji.ts`): crater rim, concave flanks, three sizes of
  gully and the Hoei shoulder. The shader (`SURF.mountain`) paints rock, woods,
  snow fingers and base haze from two numbers per vertex, so nothing speckles.
- **Birds** (`city/model/city-birds.ts`): a V of cranes and two wheels of gulls,
  three instanced draw calls, fewer on phones.
- **Calm**: windows merge sooner, paving and sea lines are fainter, fewer rooftop
  units, slate poles, half as many overhead-line portals.
- **Resolution**: phones render up to 1.75x. Desktop stays at 1.25x: at 1.5x it ran
  late and the pace control fell to 1.0x.
