# ADR 0010: Hinata lives only in the hero, finished as a scale model

- **Status**: Accepted, built. Finish amended 2026-12-24 (last section)
- **Date**: 2026-12-23
- **Deciders**: Aditya Himawan
- **Scope**: `features/landing-page/city/`, `features/landing-page/journey/`, `studio/studio.tsx`
- **Plan**: [`docs/hinata-city-plan.md`](../hinata-city-plan.md)

## Context

The Sunnyside Line runs one paper city behind the whole page and shows it in the
hero, five transits and a terminus. Each district therefore has to hold up both
from far away and from close up. The result reads as islands on a blue mat, with
flat colour, ink outlines and sharp boxes. The goal is now one full, natural
Japanese city that fills the hero and looks close to real.

## Decision

1. The city is shown in the hero only. The five transits, the terminus and the
   station stamps come out. The content chapters stay.
2. The finish changes from papercraft to scale model: rounded edges, baked
   shade in the creases, real surface response, no ink lines in 3D. Models are
   still generated in code. HTML keeps the paper, ink and hard-shadow language.
3. The street plan follows Osaka's structure. Names, logos and landmarks stay
   fictional.
4. HIMAONE is a giant word on the river island in the middle of the city: one row
   on wide screens, HIMA over ONE on phones. It no longer holds up the railway,
   which gets its own concrete viaduct. _(Amended 2026-12-23 after the Look Test.
   The first version was a rooftop sign on the station.)_
5. Buildings are plain rounded blocks whose windows, floors and shopfronts are
   drawn by the shared material. Modelled detail is kept for the Station Wall,
   and loaded into view only on the way there.

## Considered options

- **Keep the transits.** Rejected: it splits the modelling and frame budget over
  seven camera positions, and every district would need close-up detail.
- **Refined papercraft.** Closest to today, but it does not answer the
  complaint that the city looks flat and sharp.
- **Near photo-real GLB models.** Heaviest download, needs licensed or
  commissioned files, and is the hardest to keep recognisable as Sunnyside.
- **Giant word on the station roof, or letters as buildings.** Rejected: the first
  hides the towers and needs an oversized station, the second is harder to read
  among other buildings and weighs more.
- **Tokyo plan.** Several centres do not read in one view. Osaka has one axis
  with clear ends.

## Consequences

- The page gets shorter, and rendering stops for good once the hero is passed.
- The day-to-night story shrinks to noon-to-dusk inside the hero.
- `signalCity('pulse')` in Contact and `signalCity('boost')` in Skills lose their
  visible answer and must be removed or replaced.
- 2D and 3D no longer share the ink outline. Palette, type, sign copy and the
  sun mark have to carry the link between them.
- "One line, one page" in `design.md` stops being true and is rewritten when the
  new hero ships, not before.

## Update, 24 December 2026

Hinata is no longer only in the hero. `HIMA MART`, a second small 3D set in the
same finish, stands behind the Work section (`features/landing-page/mart/`). The
two rules that mattered still hold: only one 3D scene draws at a time, and every
word and control is HTML. See [the Night Off plan](../night-off-plan.md).

## Amendment, 24 December 2026: toy blocks instead of a scale model

HIMA MART is gone; its place is taken by the two machines in Work
(`machines/model/`). Their rounded, painted, banded look was preferred to the
city's, so the city follows them. _(Agreed, not built.)_

- **Changes:** decision 2. The finish moves from realistic scale model to painted
  toy: large corner radii, one colour per district, half as many windows. Six
  buildings wear the obi of the page's six sleeves.
- **Stays:** decisions 1, 3, 4 and 5: hero only, Osaka's structure, HIMAONE on the
  island, and windows drawn by the shared material.
- **Turned down:** repainting the present buildings, because their corners are
  smaller than a pixel from the air and would still look sharp; and a new city made
  of machines, because it throws away a checked street plan and camera ride.
- **Cost:** the "mostly cream" proportion taken from `/sunnyside` no longer holds in
  the city. Cream becomes the space between districts.
