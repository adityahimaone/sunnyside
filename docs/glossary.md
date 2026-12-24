# Sunnyside Landing Page — Domain & Performance Glossary

Living domain glossary maintained alongside Architecture Decision Records (`docs/adr/`) during the Side A landing-page lightweight & efficiency initiative.

## Surface & Identity Terms

- **Side A (Studio Wall)**: The active landing-page direction on `/` (`features/landing-page/studio/`). Composed of warm paper (`#f3ecdf`), dark ink (`#191a2e`), restrained cobalt (`#3d53d6`), tactile paper edges, and purposeful die-cut stickers across six chapters (`Intro`, `About`, `Show & tell`, `Work`, `Skills`, `Contact`) plus `SiteFooter`.
- **Archive Wing**: Secondary routes (`/projects`, `/bookmarks`, `/skills`, `/blog`, `/design-engineering`) sharing `--ss-*` namespaced tokens and the archive shell (`features/archive/`), distinct from Side A's feature-owned studio layout.
- **Paper Tooth (`.grain`)**: The subtle tactile noise texture over the Studio Wall (`studio.module.css`). Must feel printed without forcing expensive per-frame SVG `<feTurbulence>` rasterization or full-viewport backdrop readbacks over WebGL and scroll animations.
- **Top Notch Island (`SiteHeader`)**: Fixed chapter navigation bar that shifts from obsidian black on the hero to frosted glass over paper chapters, expanding into a destination card drawer (`#chapter-menu`).

## Hinata City Terms

Agreed on 2026-12-23 ([ADR 0010](./adr/0010-hero-only-city-as-a-scale-model.md)); built. These replace **Backdrop Wordmark** and **Paper City Stage** below, which describe the earlier hero.

- **Hinata (日向)**: The fictional city in the hero. Its street plan borrows Osaka's structure; its names, logos and landmarks are invented. _Avoid_: Osaka, Tokyo, "the map".
- **Scale Model**: The 3D finish: a photographed model-railway town, with rounded edges, soft shade and real surface response. It applies to 3D only. _Avoid_: papercraft (that is the HTML language), photo-real.
- **Loop Line**: The elevated commuter railway that rings the city centre and stops at Hinata Station. _Avoid_: figure-8, the line.
- **Shinkansen**: The straight high-speed line on its own viaduct through the rice fields. It never joins the Loop Line.
- **Station Wall**: The outside wall of Hinata Station where the Departures Board is mounted. The hero's second and last view.
- **Departures Board**: The list of page chapters, mounted on the Station Wall. Its rows are real links.
- **Giant Name**: The HIMAONE letters, about 30 m tall, on the river island in the middle of Hinata. One row on wide screens, HIMA over ONE on phones. _Avoid_: rooftop name, letter buildings.
- **Key Sign**: One of three large signs that say what Aditya does: Interfaces, Design systems, Motion. English leads.
- **Street Sign**: Any smaller sign (blade, curtain, lantern, tenant board). Mostly Japanese; flavour only, never needed to use the site.
- **Name Obi**: The lying obi at the hero's bottom edge, sleeve A-00. Carries name, role, city and the work link. _Avoid_: name strip, hero card.
- **Keys**: The cobalt panel beside the Name Obi that sets Day, Sunset or Night and pauses the city. _Avoid_: toolbar.
- **Look Test**: One finished street corner, approved before the rest of the city is built.

- **Spot**: One of eight places in Hinata the camera can fly to, pressed where it stands, with an outline on hover or focus. Built 2026-12-24. _Avoid_: hotspot, pin, landmark.

Agreed on 2026-12-24 for the end of the page ([plan, section 18](../plan.md#18-the-ending-hima-post-and-capsule-morning)):

- **Ending**: The one pinned scene that holds both Contact and the footer. _Avoid_: outro, finale.
- **HIMA POST**: The third machine, a post counter with a scale, a printer and a slot. _Avoid_: postbox, mailbox.
- **Hard Part**: One of four toys that stand for a kind of work: messy data, a design system, motion, a rescue. Posting one starts an email about it. _Avoid_: item, topic, category.
- **Solved Part**: The same toy in its mended form, found in the morning. A picture, never a claim about the visitor's project.
- **Slip**: The form that HIMA POST prints. _Avoid_: postcard, ticket.
- **Lift**: The pink sleeve going up like a sheet to show the morning under it. The only place on the page where a sleeve leaves upwards on its own.
- **Capsule Morning**: The footer: the 3D name, the pile and the sunrise. _Avoid_: ball pit.

Agreed on 2026-12-24 for the second ending ([plan, section 19](../plan.md#19-the-second-ending-postbox-and-paper-sunrise)); not built yet. **Postbox** and **Postcard** replace HIMA POST, Hard Part, Solved Part and Slip:

- **Postbox**: The round Japanese postbox in Contact. _Avoid_: machine, mailbox, HIMA POST.
- **Postcard**: The form in Contact, written on directly.
- **Paper Sunrise**: The flat cut-paper Hinata behind the footer's name. _Avoid_: city (that is the hero's 3D one), backdrop.
- **Letter Train**: The Shinkansen that carries the visitor's envelope through the Paper Sunrise.

## Interactive Stage & Chapter Terms

- **Backdrop Wordmark**: The single-stroke SVG marker script (`"himaone"`) rendered behind the hero stage (`HeroCity`). Draws in during the `writing` phase (`0–1.0s`), parts horizontally during `dropping`/`compact`, and settles behind the 3D miniature.
- **Paper City Stage (`HeroCity` / `mountPaperCity`)**: Orthographic Three.js isometric miniature (`features/landing-page/studio/hero-city/paper-city-scene.ts`) featuring plinth zones, a C2-continuous figure-8 railway viaduct (`INTERFACES`), trains, road vehicles, billboard slides, and sky-drop entrance choreography starting at `1.2s`.
- **Hot Item (`HotItem`)**: An interactive 3D group in Paper City (buildings, trains, billboard, profile card, park) that responds to pointer hover with spring lift and click actions.
- **Release Liner (`StickerPit`)**: Interactive tray in Chapter 01 (`About`) simulating 2D rigid-body gravity (`gravity/pit-runtime.ts`) for seven peeled die-cut stickers once scrolled into view; degrades cleanly to static dashed resting spots under `prefers-reduced-motion`.
- **Show & Tell Track (`Showcase`)**: Horizontal drag/scroll study rail in Chapter 02 rendering four code-drawn print specimens (`Sun Club`, `Peel here`, `Type tray`, `Spring study`) with a native `<dialog>` detail sheet.
- **Papercraft Moodboard (`WorkGallery`)**: Corkboard in Chapter 03 (`Work`) framing up to 12 curated pieces (`Releases` and `Systems`) with washi tape, pushpins, sagging SVG yarn strands (`YarnLayer`), hover cover prints (`Peek`), draggable edge stickers (`MatStickers`), and approval stamps.
- **Cover Plate (`CoverPlate`)**: Aspect-reserved thumbnail frame on the moodboard and detail drawer. Because Cloudflare Workers / OpenNext runs with `images: { unoptimized: true }`, Cover Plates serve static files directly from `public/` or `DESIGN_SYSTEM_URL` without `/_next/image` runtime resizing.
- **Pop-Up Book (`Skills` / `useBookScroll`)**: Sticky scroll-scrubbed diorama in Chapter 04 (`diorama/`) where a book opens (`0.04–0.40`) and four layered SVG stations (`Build`, `Motion`, `The rest`, `Systems`) fold upright (`0.40–0.92`) on desktop, collapsing into cropped station cards on mobile.
- **Sticker Journey (`StickerJourney`)**: Document-space decorative layer (`journey/journey-runtime.ts`) flying stickers from dock to dock across section boundaries with landing squash, sparks, and tinted shockwave rings.
- **Sticker Slap Footer (`SiteFooter` / `StickerSlapFooter`)**: Chapter outro (`#outro`) drawing the marker wordmark and slapping draggable die-cut stickers as it enters the viewport.

## Performance & Delivery Terms

- **Hydration Critical Path**: All JavaScript downloaded, parsed, and executed before the top-of-page UI (`SiteHeader`, `HeroCity` backdrop wordmark, navigation) becomes interactive.
- **Dead-Import Pull**: Bundler inclusion of unused modules/fonts caused by barrel or cross-file imports (e.g., importing `CuttingMatMarks` from the 1,643-line legacy `hero/hero.tsx`, or importing pure `layoutScript` math from the 1,589-line `sticker-slap-footer.tsx`).
- **Offscreen Idle Discipline**: Ensuring every rAF loop, physics step, WebGL renderer, and scroll geometry reader sleeps (`0` CPU/GPU cost) when its stage is offscreen, settled, tab-hidden, or under `prefers-reduced-motion: reduce`.
