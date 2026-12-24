# Side A Obi: landing page rebuild

> **One idea:** the page is a record from a Japanese shop. Every sleeve opens with one giant word. The word shrinks into the paper band, your title stretches in, and one object plays. The middle track is a vending machine that sells your projects as CDs.

Second version, 24 December 2026, with Aditya. **Steps 1 to 8 are built** and on the real page. The old sections were approved for removal and are gone. Left of step 9: real phones, Safari and Firefox. The look is defined in [`design.md`](./design.md#side-a-obi--the-landing-page-below-the-hero); this file says what each section becomes and in what order.

**One light:** a warmer, calmer hero, and a footer that is painted and has real grass. **Built**: see [section 20](#20-one-light-a-warmer-hero-and-a-living-footer).

**The ending on the page:** a postbox, a postcard and a paper sunrise. **Built**: see [section 19](#19-the-second-ending-postbox-and-paper-sunrise).

**Before it:** HIMA POST and Capsule morning, built and then replaced the same day: [section 18](#18-the-ending-hima-post-and-capsule-morning), kept for its reasoning and in the git history.

**New, 24 December 2026: the hero joins the record.** The city keeps its shape and takes the machines' paint; the obi goes on your name, the buttons and the board around it. **Built**: see [section 16](#16-the-hero-joins-the-record--街).

![Theme board](./design/obi/theme-board.webp)

**Contents:** [1 Decisions](#1-decisions) · [2 Research](#2-what-the-research-changed) · [3 Rhythm](#3-the-rhythm-of-the-page) · [4 Movement](#4-how-it-moves) · [5 About](#5-about--人) · [6 Show & tell](#6-show--tell--試作) · [7 Work](#7-work--作品) · [8 Skills](#8-skills--弁当) · [9 Contact](#9-contact--便り) · [10 Back cover](#10-back-cover--朝) · [11 Everyone](#11-phones-keyboard-reduced-motion) · [12 Engineering](#12-engineering) · [13 Build order](#13-build-order) · [14 Risks](#14-risks) · [15 Your calls](#15-your-calls) · [16 The hero](#16-the-hero-joins-the-record--街) · [17 Looking around](#17-the-city-you-can-look-around) · [18 The ending](#18-the-ending-hima-post-and-capsule-morning) · [19 The second ending](#19-the-second-ending-postbox-and-paper-sunrise) · [20 One light](#20-one-light-a-warmer-hero-and-a-living-footer)

---

## 1. Decisions

| Topic                  | Decision                                                                      | From                     |
| ---------------------- | ----------------------------------------------------------------------------- | ------------------------ |
| Theme                  | Side A Obi, polished with real Sunnyside elements                             | You                      |
| **Opener**             | Every section opens with a giant Japanese word that becomes its obi           | You                      |
| **Balance**            | Type leads. **One object per section**, no full illustrated scenes            | You                      |
| **Scroll feel**        | A light glide for mouse wheels on desktop only                                | You                      |
| Work                   | 3D only for the vending machine and gachapon. Scenery is 2D SVG               | You                      |
| Vending items          | CDs, with the project's thumbnail showing                                     | You                      |
| Gachapon               | Like the real one, in our style                                               | You                      |
| Skills                 | A bento box                                                                   | You                      |
| Transition             | Sleeves that stack, no gaps                                                   | You                      |
| Footer                 | Fully redesigned                                                              | You                      |
| Old components         | Removed as each replacement is approved                                       | You                      |
| Dropped from version 1 | The full train interior, the illustrated alley, the radio beside the postcard | Follows from the balance |

---

## 2. What the research changed

Twelve sites from the [Inspora gallery](https://www.inspora.design/websites) were opened and scrolled on 24 December 2026; eight taught us something we can use. We take the principle and never the look.

| Site                                                                            | What it does                                                                         | What we take                                                         |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ | -------------------------------------------------------------------- |
| [Driftime Impact Report](https://2025.driftime.com/)                            | Type set at 37% of the screen's width, with a plain sheet of paper sliding over them | **Sheet over word.** Our sheets, tape included, pass over giant type |
| [Good Secrets](https://goodsecrets.co/)                                         | One sentence fills the screen, with small pictures sitting between the words         | **Sticker sentence.** We already own the stickers                    |
| [Grids, by Obys](https://grids.obys.agency/)                                    | One black square and big letters carry a very long page                              | **One object.** Ours is the sun                                      |
| [Belen Jones](https://www.belenjones.com/)                                      | Project names stacked in outline, one filled, one object turning in front            | Names behind the CD machine, and the Show & tell list                |
| [Lando Norris](https://landonorris.com/), [Good Fella](https://good-fella.com/) | A block of colour wipes across and leaves the text behind                            | **Obi wipe**, for small reveals                                      |
| [Trionn](https://trionn.com/)                                                   | A sentence fills in word by word as you scroll                                       | **Fill**, for one line per section                                   |
| [Cassette](https://www.cassettemusic.com/)                                      | Loud colour bands, then long quiet stretches                                         | Loud and quiet take turns                                            |

**Three finds of our own that make it ours**

1. **Your title font stretches.** Syne gets wider as it gets bolder, [by design](https://fonts.google.com/specimen/Syne). Measured on this site, _shipped._ is **1.82 times wider** at its boldest than at its lightest. Titles can open like a drawer without any trick.
2. **Japanese comics write sounds as giant letters.** ガタン for a clunk, ポン for a pop. The page is silent by default, so its sounds become type.
3. **Jo-ha-kyū.** Classical Noh is paced in [five parts, slow, then quickening, with the peak in the third](https://en.wikipedia.org/wiki/Jo-ha-ky%C5%AB), and a quick calm end. You have five sections, and the third is Work.

**And two warnings we accept:** more than six pinned scenes is [too many](https://dappasol.com/guides/scroll-animation-website-design/), so we have five including the hero. And people [cannot read text that moves](https://www.netguru.com/blog/modern-web-design-trends), so only titles and single lines ever play. Paragraphs stay still.

---

## 3. The rhythm of the page

| Part                 | Time  | Sleeve           | Word              | One object                                                  | Feel      | Screens               |
| -------------------- | ----- | ---------------- | ----------------- | ----------------------------------------------------------- | --------- | --------------------- |
|                      | 17:42 | A-00 Hero        | 街 _town_         | Hinata, repainted ([16](#16-the-hero-joins-the-record--街)) | Loud      | 2.6                   |
| **Jo**, slow         | 18:10 | A-01 About       | 人 _person_       | A train window                                              | ●○○○○     | 2.6                   |
| **Ha**, builds       | 20:30 | A-02 Show & tell | 試作 _prototypes_ | One print, lit by the sun                                   | ●●○○○     | 2.4                   |
| **Ha**, peak         | 00:00 | **A-03 Work**    | 作品 _works_      | **The two machines**                                        | **●●●●●** | **3.8**               |
| **Ha**, warm         | 02:00 | A-04 Skills      | 弁当 _bento_      | A bento box                                                 | ●●●○○     | 2.6                   |
| **Kyū**, quick, calm | 04:50 | A-05 Contact     | 便り _a letter_   | One postcard                                                | ●○○○○     | 1.4                   |
|                      | 05:30 | Back cover       | 朝 _morning_      | The record                                                  | ●●○○○     | 1.2                   |
|                      |       |                  |                   |                                                             | **Total** | **16.6** (17.6 today) |

**The rule for every screen: one word, one object, one move.** If a screen has two of any of these, one goes. The Japanese name for the space this leaves is _ma_ (間), and it is planned:

- **Before Work:** the screen is flat cobalt with nothing on it but the sun, falling like a coin. Half a screen of silence, then the machines light up.
- **After Work:** the butter sleeve is empty except for its word.
- **Contact is the emptiest sleeve on the page**, because it is the one that asks for something.

---

## 4. How it moves

### 4.1 The opener, our signature

The same move opens every sleeve, so the page teaches it once and then plays with it.

```text
   1 WORD              2 OBI               3 TITLE             4 PLAY
 ┌───────────┐      ┌──┬────────┐      ┌──┬────────┐      ┌──┬────────┐
 │           │      │▓▓│        │      │▓▓│Work    │      │▓▓│Work    │
 │   作 品   │  →   │作│   品   │  →   │作│that    │  →   │作│shipped.│
 │           │      │▓▓│        │      │品│ship…   │      │品│  ◐ ◐   │
 └───────────┘      └──┴────────┘      └──┴────────┘      └──┴────────┘
  fills the           the band drops,    Syne stretches      the object
  screen, still       word turns         from light to bold  arrives
```

- The word is there **while the sleeve is still sliding up**, so the transition and the opener are one movement.
- Two-character words turn from side by side to one above the other as they land. That is how Japanese really moves between horizontal and vertical.
- It takes about 0.6 of a screen. Coming from a link in the header, you land after it, with the title in place.

### 4.2 Sleeves that stack

```text
   reading A-02            A-03 arrives             reading A-03
 ┌──────────────┐       ┌──────────────┐        ┌──────────────┐
 │              │       │ A-02 (holds, │        │              │
 │     A-02     │       │  0.96, dims) │        │     A-03     │
 │              │  →    │   ╭─作品─╮    │   →    │              │
 │   ╭─作品─╮    │       │╭──┴──────┴──╮│        │   ╭─弁当─╮    │
 └───┴──────┴───┘       ││    作 品    ││        └───┴──────┴───┘
   tab peeks in         └┴────────────┴┘          next tab peeks
```

- Each sleeve is held until the next has fully covered it. The next is laid over it by a whole screen, so the two always overlap and **a gap cannot happen**.
- A test samples the screen through the whole page and fails if the page background ever shows.
- It depends only on scroll position, so any speed or direction works.

### 4.3 The type moves

Seven moves, and nothing outside this list. At most one per screen.

| Move                 | What you see                                    | Used for                                |
| -------------------- | ----------------------------------------------- | --------------------------------------- |
| **Opener**           | Giant word becomes the obi                      | Once per sleeve                         |
| **Stretch**          | A title widens from light to bold               | Section titles                          |
| **Fill**             | A pale sentence turns to ink, word by word      | One sentence per section                |
| **Sticker sentence** | Small stickers slap in between the words        | About, Work                             |
| **Sheet over word**  | A paper sheet slides across giant type          | About, Contact                          |
| **Act it out**       | The words do what they say                      | The three principles, Show & tell names |
| **Sound word**       | A manga sound hits the screen for half a second | Work, Skills, stamps                    |

### 4.4 The feel of the scroll

- **Glide:** mouse wheels on desktop get a light ease-out. Trackpads, touch, keyboard, links and reduced motion stay native. If wheels can't be told from trackpads reliably, the glide is dropped, not forced on everyone.
- Nothing is ever blocked, snapped or taken over. The scroll bar stays honest.
- **The sun is the one thing that never stops being on the page.** It carries you across every sleeve edge.

---

## 5. About · 人

**One object: a train window.** Wide, rounded, with the evening going past in three flat layers. No carriage, no seats, no straps.

| Beat | On screen                                                                                                                                                                                                                                                                      | Move             |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------- |
| 1    | 人 fills the paper. It is two strokes leaning on each other, and one stroke is the first thing to move                                                                                                                                                                         | Opener           |
| 2    | **I make the interface and the thing behind it.** As wide as the screen                                                                                                                                                                                                        | Stretch          |
| 3    | The marker word _hello!_ writes itself behind, very large. A taped sheet with your bio slides over it and stops                                                                                                                                                                | Sheet over word  |
| 4    | _I'm Aditya_ [memoji] _a design engineer in Jakarta_ [sun] _, six years into React_ [atom]. Built only from facts already in your bio                                                                                                                                          | Sticker sentence |
| 5    | **The window opens** out of a sticker, to the full width. Three platform signs pass, as at real Japanese stations: name in the middle, previous and next stop below. **Unzyp → 80&Company → Fast 8**, with your role and dates. The last one stops in the middle: you are here | Object           |
| 6    | Three principles, one per screen height, each doing what it says                                                                                                                                                                                                               | Act it out       |

**The principles act themselves out**

- **Keep screens obvious.** Everything else on the screen leaves until only these three words remain.
- **Motion with a job.** _Motion_ slides in, and its push is what moves _with a job_ into place.
- **Easy for the next person.** The line is handed from the left edge to the right, where the sun catches it.

Home, practice, Letterboxd and Spotify are a short plain list on the sheet.
**Best moment:** Fuji passes in the window, with the sun beside it.
**Removed:** falling stickers, sticker tray, sideways track, train interior, scrolling word strip.

---

## 6. Show & tell · 試作

**One object: a print, lit by the sun.** Night blue, nothing else.

```text
 ┌──┬───────────────────────────────────────┐
 │▓▓│  S U N  C L U B            ╭───────╮  │
 │試│  P E E L  H E R E  ○○○     │ print │  │
 │作│  T Y P E  T R A Y  ○○○     │  lit  │  │
 │▲▲│  S P R I N G  S T U D Y ○  ╰───────╯  │
 └──┴───────────────────────────────────────┘
```

- Four names, each as large as the width allows. Three are outlines; the one in focus is filled.
- The print is seen **through the sun's circle of light**. Between studies the circle closes to a point, hops to the next name and opens again.
- **Each name acts out its study:** the U of _Sun_ is a sunrise · _Peel_ curls at a corner · every letter of _Type Tray_ sits at a different weight · _Spring_ bounces with the study's own three curves.
- Pointing at a name brings it into focus early. Clicking opens the study in a sheet with an obi, palette switcher included.

**Your line does the talking:** _Small studies, made after hours._
**Kept:** the four prints and their notes. **Removed:** shopfronts, curtains, signs, wires.

---

## 7. Work · 作品

The peak, and the only 3D below the hero.

### 7.1 The stage

Cobalt silence, the sun drops like a coin, **ピッ**, and the machines light up.

- **Two machines in full 3D.** They are the only things with light on them.
- **Behind them, one giant line of type,** partly hidden by the machines. It starts as _Work that shipped._ When you point at a CD, **it becomes that project's name**. Turn a gachapon and it becomes ガチャ.
- **The konbini is only a hint:** an awning, a lit window and a kerb in two tints of cobalt, all 2D SVG, no ink lines.

| Scroll     | View                                                                                                                                    |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| 0 to 0.7   | Opener and silence                                                                                                                      |
| 0.7 to 1.1 | Both machines. _Sixteen releases_ [CD] _in one machine. Twenty-seven systems_ [capsule] _in four more._ The numbers come from your data |
| 1.1 to 2.1 | The CD shelves fill the screen, so every thumbnail can be read                                                                          |
| 2.1 to 3.1 | Across to the gachapon                                                                                                                  |
| 3.1 to 3.8 | Back out, lights dim, the next tab appears                                                                                              |

### 7.2 HIMA DISC, the vending machine

**Size:** 1185 × 1830 × 741 mm, the listed size of one large Japanese can machine. The page it came from is no longer online, so it gets checked against photos.

```text
 ┌────────────────────────────┐  0
 │  HIMA DISC   ☀   作品       │      lit header
 ├────────────────────────────┤  130
 │ ┌────┐ ┌────┐ ┌────┐ ┌────┐ │
 │ │帯▓▓│ │帯▓▓│ │帯▓▓│ │帯▓▓│ │      16 CDs behind one pane
 │ └────┘ └────┘ └────┘ └────┘ │
 │  A1 ●   A2 ●   A3 ●   A4 ●  │      price and lit button under each
 │   … B … C … D …             │
 ├──────────────────┬─────────┤  1110
 │  poster:         │ 7 7 7 7 │      display, coin slot,
 │  こんばんは ☀     │ (●) ▭   │      return lever, card reader
 ├──────────────────┴─────────┤  1350
 │  ┌──────────────────────┐  │
 │  │  取出口   push         │  │      hinged flap
 │  └──────────────────────┘  │
 └────────────────────────────┘  1830  kick plate, four feet
```

**Real parts we model:** rounded steel body with a door gap and hinges, clear front pane with one soft reflection, shelf strip lights, a pusher behind each CD, buttons that light, a coin slot with a return lever, a flap that swings, a kick plate with a vent, the maker's plate, and one crooked sticker.

**The CD** is a real [jewel case](https://discodiscdoll.art/guides/cd-cover-size), 142 × 125 × 10 mm, shown about 1.6 times larger in the machine so its picture reads.

- **Cover:** the whole 16:10 thumbnail, uncropped, on top; the title in Syne below.
- **Obi:** genre word, shelf code, year, pattern. Its colour follows the genre.
- **Case:** clear plastic with a black tray edge and a small light along the spine.
- Projects without a picture use the generated cover you already have.

**Buying a CD**

| Step  | You                         | The machine                                                                                                 |
| ----- | --------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Look  | Point at one                | Its light warms, the CD leans out, the display shows name and year                                          |
| Press | Click it or its button      | The button clicks in. The sun drops into the coin slot                                                      |
| Drop  | Watch                       | The pusher slides the CD off the shelf. It tips, falls behind the glass and lands. The view follows it down |
| Take  | Push the flap               | It swings in, and the CD comes up to your hand                                                              |
| Open  | It opens itself, or drag it | **The obi slides off, the case swings open**                                                                |

**The pop-up is the open case**

```text
 ┌─────┬─────────────────────┬─────────────────────┐
 │ obi │  booklet            │   ◜ the disc ◝      │
 │ 道  │  thumbnail, large   │   title and year    │
 │ 具  │  description        │   ◟ spins slowly ◞  │
 │ A1  │  your role          │  1 highlight        │
 │ 2026│  stack              │  2 highlight        │
 │ ▲▲▲ │                     │  3 highlight        │
 └─────┴─────────────────────┴─────────────────────┘
   Read the notes →    Visit ↗         ‹ A4   A2 ›
```

Highlights are the tracklist. Everything is real project data.

**You can see the sounds.** The page is silent by default, so the machine speaks the way manga does: **ピッ** at the button, **チャリン** for the coin, **ガタン!** when it lands. Each is one huge word that hits the wall behind the machine and is gone in half a second.

**Kept from today:** arrow keys, pressing twice to skip the drop, a first CD already waiting in the flap, the lucky number, and names in the email.

### 7.3 HIMA CAPSULE, the gachapon

**Size:** four machines, two by two. One real [Gashapon unit](https://www.ebay.co.uk/itm/145969554441) is about 270 wide × 570 high × 430 mm deep, and a stacked pair on its stand is about 1300 mm high.

**Real parts we model:** clear box with rounded corners, a pile of two-colour capsules, a printed display card, a chunky round handle with a grip bar, a coin slot with a price plate, an outlet to one side with a clear door, a lock, a metal stand.

**One series per machine, as in real life.** Your 27 systems split by their own materials:

| Machine                  | Card           | Systems                                                                                                 |
| ------------------------ | -------------- | ------------------------------------------------------------------------------------------------------- |
| **Glass** ガラス         | Sky, Ring      | Reachable, Gloaming, Mullion, Halation, Wildflower Wind, Ledger, Clearing, Cove, Vitrine, Meniscus (10) |
| **Paper** 紙             | Tangerine, Ray | Sunnyside, Serenica, Daybook, Arête, Vesper, Hachure, Riso Co., Huginn Studio (8)                       |
| **Street** 街            | Butter, Check  | Setout, Causeway, Manifest, Bluewater Freight, Jakarta (5)                                              |
| **Stone & linen** 石と布 | Mint, Sun wave | Quieta, Tavola, Porphyry, Strand (4)                                                                    |

A new system joins a series from its material; if none fits, it goes to Paper until you choose.

**Turning it**

1. **Turn the handle.** Drag it round, or click, or press Enter. It resists, clicks at each quarter, and the pile shifts.
2. **One full turn, one capsule.** It drops down the chute and rocks behind the clear door.
3. **Take it.** It comes to your hand. The halves twist apart.
4. **The pop-up** is the folded paper slip found in real capsules: cover, tagline, palette, tags, _Open the case_, and small outlines of the rest of the series, coloured in as you find them.

**ガチャ ガチャ** fills the wall while you crank, letter by letter with the handle. **ポン!** when it drops. That is where the word _gachapon_ comes from, so visitors learn it by doing it.

Random with no repeats inside each series. A **collection card** lists all 27 as links from the start, so nobody has to play.

---

## 8. Skills · 弁当

**One object: a bento box.** Straight from above, on flat butter. No table, no room, nothing else.

**What I reach for**, with chopsticks.

1. **Closed.** Clear lid, cobalt obi across the middle: 弁当, A-04. The heading sits above.
2. **Scroll: the obi pulls away.** **パカッ.** The lid pops and slides off.
3. **Open.** Four compartments, one per skill group. The sun drops in as **a fried egg, sunny side up**. That is your brand name on a plate.

| Compartment  | Group        | Food                                                                      | Tools                                                  |
| ------------ | ------------ | ------------------------------------------------------------------------- | ------------------------------------------------------ |
| Large, left  | **Build**    | Five rice balls, the staple                                               | React, Next.js, TypeScript, Tailwind CSS, Node.js      |
| Top right    | **Systems**  | Four identical sushi rolls, each cut the same                             | Design systems, Accessibility, Performance, Playwright |
| Middle right | **Motion**   | Four octopus sausages. They wiggle                                        | Motion, GSAP, CSS transitions, WAAPI                   |
| Bottom       | **The rest** | Six small sides: pickles, edamame, tomato, broccoli, lotus root, omelette | Figma, Git, Cloudflare, PostgreSQL, Vitest, Go         |

- **The type plays along.** As you scroll, the group in focus has its name set huge behind the box, _Build_, _Systems_, _Motion_, _The rest_, and the box turns a few degrees towards that compartment.
- **Every tool wears a paper flag** on a toothpick, as in a Japanese kids' lunch, so all 19 names are readable without pointing.
- **Chopsticks follow the pointer.** Point at a piece and they lift it, and the group's sentence shows on the card beside the box. On a phone, tap.
- **Eat it:** a click gives a small bite and a 済 stamp on the flag. It comes back. The section closes on **ごちそうさま**, what you say after a meal.

**Look:** cut-paper food with ink edges and flat shading, realistic shapes and proportions, sheen only on the lid.
**Removed:** the machine cutaway, chute, blueprint, all four old drawings, spring buttons.

---

## 9. Contact · 便り

Now in [section 19](#19-the-second-ending-postbox-and-paper-sunrise).

---

## 10. Back cover · 朝

Now in [section 19](#19-the-second-ending-postbox-and-paper-sunrise).

---

## 11. Phones, keyboard, reduced motion

| Case                   | What they get                                                                                                                                                                                        |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phone**              | The same openers: the word fills the width, then becomes a band across the top. Titles stretch on two or three lines. CD shelves at 4 × 4 with tap targets of 44px or more. The bento turns portrait |
| **Keyboard**           | Names, CDs, handles and food are real buttons in real lists, in reading order. Pop-ups return focus. Tabbing never lands on something that hasn't appeared yet                                       |
| **Screen reader**      | Hears your English headings once, whole. Giant words, sound words and split letters are hidden from it                                                                                               |
| **Reduced motion**     | Obi and title already in place, no pinning, no glide, no sound words. Sentences are fully inked. The bento is open                                                                                   |
| **No WebGL**           | Both machines drawn in SVG, front on, with the same buttons and pop-ups. Built first                                                                                                                 |
| **Search and sharing** | Every word is real text in the server's HTML, never drawn on a canvas                                                                                                                                |

---

## 12. Engineering

### Structure

```text
features/landing-page/
  obi/       the theme: Obi, Sleeve, Tab, Sheet, Hanko, Flag, patterns, tokens
    type/    the seven type moves
  hero/      the name's obi, keys, clouds (section 16)
  city/      the 3D city and the departures board (section 16)
  window/    About
  studies/   Show & tell
  machines/  Work: logic, SVG fallback, pop-ups, backdrop
    model/   3D: disc machine, capsule machine, light, camera
  bento/     Skills
  ending/    Contact and the footer, one scene (section 19)
```

### Motion

- **One progress number per sleeve** drives everything, as today, written only to the elements that need it. That was one of the fixes that made today's Work section smooth.
- **The stretch** changes font weight, which makes the browser lay the line out again. So the line's final width is reserved, it is isolated from the page, and at most two lines stretch at once.
- **Giant words** move with transforms only, as pre-drawn shapes: nine characters in all, so no large font has to load for them.
- The browser's own scroll animations now work in the current [Chrome, Safari and Firefox](https://swrice.com/css-scroll-driven-animations/), but Firefox only since October. They are used for small one-way reveals, where doing nothing is a fine fallback.
- Lenis is already installed and unused. It provides the glide, or is removed if we drop it.

### Work in 3D

- **One small canvas with a clear background.** The giant type and the konbini hint sit behind it as ordinary HTML and SVG. It draws only while in view, and only when something changes.
- **Studio lighting, not city lighting:** one key light, a soft fill, glow from the shelves. Rounded edges, matte paint, one clear plastic.
- Covers are packed into a single image. Five of them are GIFs today, so each gets a still frame.
- HTML buttons sit on the projected position of every CD, handle and flap, as the hero's departures board does now.
- The buying and drawing logic is already written and tested without 3D. It carries over, with one series per machine added.

### Limits

| Thing                                      | Limit                                                                               |
| ------------------------------------------ | ----------------------------------------------------------------------------------- |
| Pinned scenes on the page                  | 5, the hero included                                                                |
| Moves playing at once                      | 1, plus the sun                                                                     |
| Both machines                              | 110,000 triangles a frame with shadows, and 25 draw calls. Measured: 105,224 and 25 |
| Cover image                                | One 2048px sheet                                                                    |
| Late frames while scrolling, on a calm Mac | Under 2%, compared with the hero in the same run                                    |
| Press to CD in the flap                    | 1.2 s                                                                               |
| Layout shift                               | 0                                                                                   |
| Page background visible between sections   | Never                                                                               |

### Removed

- `carriage/`, `works/`, `post/`, `night/join*`, and the old `mart/` scene and packets
- `studio/`: `about`, `showcase`, `projects`, `skills`, `contact`, `gravity/`, `diorama/`, `journey/`, `hero/`, `hero-city/`, and helpers nothing else uses
- The alley shopfronts and curtains. The four study prints stay
- **Kept because other pages use them:** `doodles`, `script-word`, and `GeneratedCover` (used by `/projects`), still in `work-gallery/`

---

## 13. Build order

Each step ends with something to look at. **Bold** steps wait for your yes.

| #   | Step                                                                                                                         | What you see                       |
| --- | ---------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- |
| 0   | Save today's version on a new branch, as a point to return to                                                                | Nothing changes                    |
| 1   | **Theme and type kit:** obi, sleeves, tabs, sheets, and all seven type moves on one test page you can scroll                 | The theme in motion                |
| 2   | **The page in type only:** real openers, titles, sleeves and glide on the real page, with plain blocks where objects will be | The rhythm from hero to back cover |
| 3   | **Machine look test:** the CD machine in 3D, one view, one CD you can buy                                                    | Is this the machine?               |
| 4   | **Gachapon look test:** one unit in 3D, one handle you can turn                                                              | Is this the gachapon?              |
| 5   | Work complete: backdrop type, sound words, camera, all CDs, four series, pop-ups                                             | The peak                           |
| 6   | Bento                                                                                                                        | Skills                             |
| 7   | Window and platform signs, studies                                                                                           | About, Show & tell                 |
| 8   | Postcard, back cover                                                                                                         | The ending                         |
| 9   | Old code removed and tested. Next: real phones, Safari and Firefox                                                           | Ready to ship                      |

Step 2 matters most: **if the page isn't already good with only type and colour, objects won't save it.**

**Tests:** no gap at any scroll position · every heading reads as one whole sentence to a screen reader · every project and system reachable by keyboard · no repeats within a series · header links land after the opener · contrast of every pair in `design.md` · nothing overflows at 320, 390, 820 and 1440px, at the widest stretch.

---

## 14. Risks

| Risk                                    | Answer                                                                                                                                            |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Five openers get repetitive             | Same move, different word, colour, count of strokes and speed. It gets quicker each time, as jo-ha-kyū asks, and Contact's plays during the slide |
| Visitors in a hurry wait for type       | Header links skip openers. Nothing is timed: scroll faster and it plays faster                                                                    |
| Visitors can't read the Japanese        | Every word is explained by the English title that follows within half a screen                                                                    |
| Big type breaks on phones or long words | Sizes come from the measured widest weight. The longest title is checked at 320px                                                                 |
| Realistic and stylised pull apart       | Real shape, Sunnyside paint. Steps 3 and 4 settle this before the rest is built                                                                   |
| Machines look pasted on                 | They cast a flat shadow on the backdrop and hide part of the giant type                                                                           |
| Glide feels wrong to someone            | Wheels only, short, and easy to remove                                                                                                            |
| Sound words look like a joke            | One at a time, half a second, only when you did something                                                                                         |
| Japanese used wrongly                   | Few words, all listed in `design.md`, checked by a native reader                                                                                  |

---

## 15. Your calls

Each has a default, so work can start without them.

| #   | Question                                                                                              | Default                                |
| --- | ----------------------------------------------------------------------------------------------------- | -------------------------------------- |
| 1   | The six opener words: 人 · 試作 · 作品 · 弁当 · 便り · 朝                                             | As listed, once a native reader agrees |
| 2   | The four gachapon series and what is in them                                                          | As listed in 7.3                       |
| 3   | Sound words when sound is off?                                                                        | Yes. When sound is on, both            |
| 4   | Delete the unused files of the earliest train-ride city, still uncommitted in `city/` and `journey/`? | Leave them until you say               |

### Sources

**Sites:** linked in section 2, with their descriptions from [Inspora](https://www.inspora.design/websites). KODE Immersive waits behind an enter screen, Design Canada was down, and Impossible Foods and RSquad gave no usable recording, so nothing here is based on them.
**Type and pacing:** [Syne](https://fonts.google.com/specimen/Syne) · [Jo-ha-kyū](https://en.wikipedia.org/wiki/Jo-ha-ky%C5%AB) · [Ma as timing](https://www.jculturesydney.com/post/ma-the-space-you-don-t-fill) · [large and small in Japanese type videos](https://zuariya.com/) · [setting vertical text on the web](https://www.w3.org/International/articles/vertical-text/) · [Grids at Awwwards](https://www.awwwards.com/grids-by-obys-wins-site-of-the-month-september-2021.html)
**Objects:** [what an obi is](https://kaishu-vinyl.com/blogs/guides/what-is-an-obi-strip) · [CD case sizes](https://discodiscdoll.art/guides/cd-cover-size) · [Japanese vending machines](https://beyondnippon.com/the-ultimate-guide-how-to-use-japanese-vending-machines-like-a-local/) · [how a gachapon turns and drops](https://ameblo.jp/kalzatech/entry-12004666111.html)

The machine sizes come from sellers' listings and a second-hand figure, and are used for proportion only. Platform signs, postcards and sound words are from general knowledge, so real photos and a native reader check them before drawing. Browser support comes from blogs, not from the browser makers.

---

## 16. The hero joins the record · 街

> **One idea:** the hero is the outside of the record. The city is the cover art, painted in the same enamel as the two machines. The obi goes round it, on the page, never in the model.

**Status:** built on 24 December 2026.

### 16.1 What was decided

A first version rebuilt every building as a rounded toy block and put six obi in the city. Aditya saw it part-built and asked for something lighter: the previous city, with only its colours tuned, and the obi outside the 3D.

| Topic    | Decision                                                                                                          |
| -------- | ----------------------------------------------------------------------------------------------------------------- |
| Shapes   | The previous city, unchanged: buildings, windows, streets, signs, camera ride                                     |
| Colour   | Still mostly cream. Everything else uses the exact enamels of HIMA DISC and HIMA CAPSULE, with their satin finish |
| Obi      | On the page only. Never on a building, a train or HIMAONE                                                         |
| Name     | A lying obi strip: `A-00 街`, name, role, work button, wave pattern                                               |
| Also new | Hour and pause keys, departures board, one cloud                                                                  |

### 16.2 The city's paint

- **Walls and roofs:** cobalt, sky, mint, butter, tangerine and pink, in the same proportions as before. The greens and mustard on buildings are gone.
- **Behind HIMAONE:** always pale sky, with blue glass, so the cream letters stand out.
- **HIMAONE:** one smooth piece of cream enamel, without its panel lines.
- **Commuter train:** cobalt with butter lines, like HIMA DISC. **Shinkansen:** tangerine line. **Bus:** butter with a cobalt line.
- **Triangles:** the same as before, 346,830 in the opening view.

### 16.3 The page around it

- **Name obi:** butter, 2px ink edges, hard shadow. When the ride reaches the station it is pulled off sideways, as every obi on the page is. On phones the name takes a full line and the pattern runs along the bottom edge.
- **Keys:** a cobalt panel with a printed label under each key. The chosen hour stays pressed in. Pause is a round butter coin. They sit beside the obi, or above it below 1200px, so they no longer cover the work button.
- **They are in place from the first frame,** switched off until the city is ready, so nothing jumps. Without 3D they are left out.
- **Departures board:** a cobalt frame, a butter header, and at each row the obi of the section it goes to, read from `obi/theme.ts`. On phones the tag shows only its code.
- **Clouds:** the middle one wears `A-00 街` while the page loads.

### 16.4 Still open

- 街 joins the words for the native reader.
- The toy-block version is kept on the local branch `explore/toy-block-city`.

---

## 17. The city you can look around

> **One idea:** the city rewards a second look. Turn it, pick a place, and nothing you find there is broken.

**Status:** built on 24 December 2026.

### 17.1 What was decided

| Topic       | Decision                                                                         | Turned down                              |
| ----------- | -------------------------------------------------------------------------------- | ---------------------------------------- |
| Free view   | A wider drag only. No zoom control                                               | Orbit with zoom buttons; an explore mode |
| Zoom places | Eight: five places and the three Key Signs                                       | Five places only; The Crossing only      |
| Trains      | One colour for each train                                                        | One colour per car; one per direction    |
| Clouds      | Soft painted clouds, drawn once in the browser. No Japanese word or band on them | Photo images; 3D volumetric clouds       |

### 17.2 Collision audit

Found by flying a camera close to the reported places.

| What                                                                | Fix                                                                              |
| ------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| The footbridges run 1.6 m into the island; end posts break the kerb | End each deck at the kerb, with a short ramp onto the lawn                       |
| The letters' back stays read as rods stuck through trees and houses | Shorter, steeper stays that end behind the letters, with no tree near a foot     |
| The rooftop hut on the INTERFACES building hides the feet of the A  | Remove the hut from that roof, and check the letters' feet from the opening view |
| The collision test skips letters, stays, the island and bridge ends | Give them ground plans, so `e2e/city-model.spec.ts` can fail on them             |

The first three are fixed by their new test as much as by eye. Then the camera sweeps the island, both banks, The Crossing and the Loop Line again, at both layouts.

### 17.3 Trains

| Train      | Body      | Line   |
| ---------- | --------- | ------ |
| Local 1    | Cobalt    | Butter |
| Local 2    | Tangerine | Cream  |
| Local 3    | Butter    | Cobalt |
| Local 4    | Mint      | Cobalt |
| Shinkansen | Cream     | Pink   |

The four local trains share one model and take their colour per instance, so there are no extra draw calls.

### 17.4 Free view

- Turn: 90° each way (22° today). Tilt: from nearly level to looking well down (-6° to +40°).
- Mouse and finger drag as now. On touch, an up or down swipe still scrolls the page, and the wheel always scrolls.
- **Without dragging:** two turn keys beside Pause, and the arrow keys while one of them has focus.
- Scrolling on towards the station eases the view back to where it started.
- From the sides the camera sees new edges of the model. Each extreme is checked for bare ground.

### 17.5 Places to zoom in

The Crossing · HIMAONE · Hinata Station · the red tower · Mount Fuji · Interfaces · Design systems · Motion

- A small round marker with its name sits on each place. It is an HTML button, so keyboard and screen readers have it.
- Pressing it flies the camera there. A card gives the name and one true line, with **Back to the city**; Esc does the same.
- One place at a time. Markers hide while the camera is close, under the clouds, and once the ride has begun.
- Markers that would cover each other, the name obi or the keys are dropped to a list under a **Places** key. On phones only that list is used.
- With reduced motion the view changes at once, without the flight.

### 17.6 Clouds

- Each cloud is painted to a canvas when the page opens: overlapping soft puffs, a lit top, a cool blue-grey belly, a ragged soft edge. Three or four shapes are enough for all eleven.
- They move and lift exactly as now, with transforms only.
- No images to download. Painting takes under 50 ms, and until it is done the plain blue sky shows.
- The `A-00 街` band comes off the cloud. It stays on the name obi.

### 17.7 Limits and order

| Thing            | Limit                                    |
| ---------------- | ---------------------------------------- |
| Draw calls       | No more than today (26 in the city view) |
| Triangles        | Within 2% of today                       |
| Extra JavaScript | Under 6 KB compressed                    |
| Layout shift     | 0                                        |

Order: collisions and trains, then free view, then places, then clouds.

### 17.8 As built

- **Places** opens at the top left, clear of the header and the chapter dots. It is there on every screen; the markers appear from 768px up, wherever they don't cover each other.
- **Buttons** sit above the name obi below 1360px, because the two turn keys made the panel wider.
- **Footbridges** stop at the island's kerb and a short ramp takes the step.
- **Checked:** 26 draw calls and 346,850 triangles in the opening view. `e2e/city-model.spec.ts` now covers letters, their stays and the bridge ends.
- **Not checked:** real phones, Safari, Firefox, and frame speed.

### 17.9 After seeing it

Aditya looked at the built version and changed four things.

| What       | Now                                                                                                                                                    |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Collisions | No tree, lamp or building at either end of a footbridge, and a way through off the south one. The letters have no back stays                           |
| Free view  | 24° each way and -4° to +16° of tilt, so the camera never sees the bare side of town. No Left and Right keys, and no arrow keys                        |
| Places     | No name markers. Pointing at or tabbing to a place draws its outline; pressing it flies there. The list shows only on touch screens and narrow windows |
| Mount Fuji | Seen from beside the Shinkansen viaduct, with a train sent past while you look                                                                         |

This replaces the wider view, the turn keys and the markers of 17.4 and 17.5.

### 17.10 Hide, zoom and tilt

- **Hide** puts away everything in the hero but the header: the name obi, keys, places, their outlines, the camera buttons and the chapter dots. **Show** brings them back, and so does scrolling on.
- **Zoom** has a small range, about 20% closer to 14% further.
- **Tilt** goes up by 16°, and down to a view behind the front railway, with HIMAONE and Fuji beyond it. Reaching it sends two trains in from off the picture.
- Both are in a **Camera** menu that opens upward from the keys, beside **Pause** and **Hide**. Dragging up or down still tilts. The mouse wheel still scrolls the page.

### 17.11 Work: the shelf stays until the machines are built

While the 3D machines were being built the section had no layout, and a reader who arrived early saw a bare list of pictures. It now keeps the no-3D shelf until the machines are ready, and returns to it if the build fails or the 3D context is lost.

---

## 18. The ending: HIMA POST and Capsule morning

> **One idea:** at night you post a hard part. In the morning it comes back solved.

**Status:** built, then **replaced by [section 19](#19-the-second-ending-postbox-and-paper-sunrise)** on 24 December 2026. The scene, the lift, the pile's physics and the flat fallbacks live on there; HIMA POST and the hard parts do not.

![Storyboard of the ending in four frames: pick a hard part, weigh it and write, the pink sleeve lifts and a parcel falls, and it lands solved among 3D letters](./design/ending/storyboard.webp)

### 18.1 What was decided

| Topic           | Decision                                                                                                       | Turned down                                  |
| --------------- | -------------------------------------------------------------------------------------------------------------- | -------------------------------------------- |
| Contact         | **HIMA POST**, a third machine. You pick a 3D hard part, weigh it, write, and post it                          | Postbox and desk; phone booth                |
| Sending         | Opens the visitor's own email app, with everything filled in                                                   | A form that sends from the page              |
| Footer          | **Capsule morning**: `himaone` as thick 3D letters, with capsules and CDs piling up in, behind and before them | Sections on a turning record; a shop shutter |
| Between the two | The pink sleeve lifts like a sheet, the parcel falls out, and it lands solved                                  | Sheet only; stacking as today                |

### 18.2 What is wrong today

Work is a place: two machines you use, with type behind them. Then Contact is a flat card, and the footer is a list beside a small drawing of a record. After its peak the page only gets quieter, and the last thing a visitor does is read an email address.

### 18.3 What the footers taught us

About 170 footers on [footer.design](https://www.footer.design/) were looked through on 24 December 2026, and eight of the sites were opened and scrolled. As before, we take the principle and never the look.

| Site                                         | What it does                                                            | What we take                                                  |
| -------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------- |
| [Turion Space](https://www.turionspace.com/) | 3D rocks and a satellite float in front of and behind a giant name      | **Objects pass through the letters**, so type has a depth     |
| [Playfolly](https://playfolly.com/)          | Giant words are the floor that the photographed scene stands on         | **The name is a place**, not a caption                        |
| [Chaosmos](https://chaosmos.studio/)         | A pile of balls along the bottom edge; two of the letters are balls too | **An ending you can play with**, made of the page's own parts |
| [Yu-Hsin Lin](https://www.yuhsinlin.com/)    | The page lifts like a sheet and shows a wall of visitors' drawings      | **The lift**, and something of the visitor stays              |
| [Kasturi](https://www.kasturi.design/)       | The whole footer is one object, a matchbox                              | **One idea**, with the links set quietly round it             |

Most of the others are columns of links over a cropped giant name. We keep the giant name, and give it something to do.

### 18.4 How it runs

One pinned scene for both sleeves, 5.2 screens long. Contact and the footer take 5.5 today.

| Screens   | Time  | What happens                                                                                                    | Feel  |
| --------- | ----- | --------------------------------------------------------------------------------------------------------------- | ----- |
| 0.0 – 0.5 | 04:50 | 便り fills the pink sleeve and becomes its obi                                                                  | Quiet |
| 0.5 – 1.1 |       | _Bring me the_ is set. **hard part.** drops, lands on HIMA POST, and the machine squats and springs back        | ●●    |
| 1.1 – 2.6 |       | **The counter.** Pick, weigh, write, post. Nothing moves on its own while someone writes                        | ●●●   |
| 2.6 – 3.4 | 05:10 | **The lift.** The pink sleeve goes up. Under it: cobalt, and 朝 as big as the screen. The parcel falls          | ●●●●  |
| 3.4 – 4.0 | 05:30 | It lands, bursts, and is solved. 朝 is knocked into its obi. Capsules pour in, the sun comes up behind the name | ●●●●● |
| 4.0 – 5.2 |       | **Morning.** The pile settles. Play with it, or leave by a link                                                 | ●●    |

Work stays the peak for _looking_. This is the peak for _doing_. The calm that Contact used to give moves to the writing, where the page waits for you.

### 18.5 HIMA POST

A Japanese post counter, made by the same factory as HIMA DISC and HIMA CAPSULE.

| Part        | What it is                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------- |
| Body        | Mint enamel, 1.5 m wide and 1.15 m high, corners like HIMA DISC's. Mint is the colour of this sleeve's obi |
| Header      | Butter strip: sun, `HIMA POST`, 便り, and the Ray pattern                                                  |
| Scale       | A cream platter that sinks and wobbles, over a round dial with a tangerine needle                          |
| Slot        | A cream hatch with a dark mouth. `Put it in here`                                                          |
| Printer     | Pushes out the slip. The paper is 3D for its first moments, then becomes the real form                     |
| Counter top | Where the four hard parts sit, two on each side                                                            |

It has no 〒 sign, no red and nothing else that belongs to Japan's real post. Before modelling, real counter scales and kiosks are looked at for proportion.

**The four hard parts** are the four things already listed on today's card, as toys. Each has a second form for the morning.

| Hard part           | At night                    | In the morning                              | Dial says | Subject of the email           |
| ------------------- | --------------------------- | ------------------------------------------- | --------- | ------------------------------ |
| **Messy data**      | A tangled tangerine cable   | A neat coil, tied with a butter band        | `knotty`  | The hard part: messy data      |
| **A design system** | Three blocks that don't fit | One solid cube, every face lined up         | `awkward` | The hard part: a design system |
| **Motion**          | A bent, wobbling spring     | A straight spring that bounces when touched | `shaky`   | The hard part: motion          |
| **A rescue**        | A cracked cream cube        | The same cube, its cracks filled with gold  | `heavy`   | The hard part: a rescue        |

The mended cube is [kintsugi](https://en.wikipedia.org/wiki/Kintsugi), repairing with gold so the break stays visible. It is the truest picture of a frontend rescue we could ask for, and the default when nobody chooses.

There is a fifth way: **Just say hi**, a plain button. It posts an envelope, which lands as a paper crane.

**Using it**

1. Point at a hard part and it lifts and turns; its name shows. Press it, or drag it onto the scale.
2. It hops over and lands: the platter dips, the needle swings and settles, the sound word is **ドサッ**. About 0.9 s.
3. The printer pushes out a slip, and the camera moves half a step closer.
4. The slip is a real form: what the hard part is, an optional name, a message, **Post it** and **Copy**. The message starts with what you took from the machines, as now.
5. **Post it** opens the email app at once. Behind it the hard part drops into the slot and the sun stamps the slip: **ペタッ**.
6. Back on the page, the slip says _Ready in your email app. I read every email and usually reply within a day or two._ It never says _sent_, because the page cannot know that.

- **Copy** puts the subject and message on the clipboard, for people without an email app. The address itself stays on the counter as a plain link.
- What is written stays in the browser and goes nowhere but into that email. It is kept until the page is closed, so nothing is lost by scrolling away.
- GitHub, LinkedIn, X and the résumé are one line under the machine, for people who came only for those.

### 18.6 The lift and the fall

| Moment | What moves                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| 0%     | The machine gives a clunk. A flap opens in its floor                                                                                       |
| 10%    | The pink sleeve starts up, with its words, its obi and the machine on it. Its bottom edge is the sheet's edge, rounded, with a hard shadow |
| 25%    | The parcel drops out, tumbling. It falls at its own speed, not the scroll's                                                                |
| 60%    | It passes in front of 朝. The sun's glow starts at the bottom edge                                                                         |
| 85%    | It lands. **ポン！** The box opens flat like a paper net, 朝 jumps, shrinks and snaps into the obi                                         |
| 100%   | The solved part rolls to a stop against the letters. A round stamp, 済 (_done_), thumps beside it                                          |

- **If nobody posted anything,** the machine drops the cracked cube by itself, so everyone gets the story.
- **If something was chosen but not posted,** that is what falls.
- **Scrolling back up** brings the sheet down again and the hard part is back on the counter. If it was posted, a 済 stamp marks its place.
- The fall starts when the scroll crosses its mark and then plays by itself, once in each direction. Someone who scrolls past quickly finds the morning already settled.

### 18.7 Capsule morning

Six layers, 2D and 3D taking turns. This is where the fusion happens.

| From back to front  | Made of     | What                                                                                                       |
| ------------------- | ----------- | ---------------------------------------------------------------------------------------------------------- |
| 1 Sky               | CSS         | Cobalt, warming to tangerine along the bottom as the sun comes up                                          |
| 2 Sun               | The one sun | Rises behind the name, 28% of the screen's height. It watches whatever is thrown                           |
| 3 Back of the pile  | 3D          | Capsules and CDs behind the letters, seen through their loops                                              |
| 4 **himaone**       | **3D**      | The marker script as a thick, glossy cream tube with cobalt shade                                          |
| 5 Front of the pile | 3D          | Capsules against and before the letters, the solved part, what you took                                    |
| 6 Links, stickers   | HTML        | One quiet line of links on ink, the obi, and the five die-cut stickers, stuck on the letters and draggable |

- **The letters are drawn once and used three times.** The script is a single stroke, so the same line gives the 3D tube, the wall the capsules bounce off, and the 2D wordmark for screens without 3D.
- **The pile** is the gachapon's own, with its solid colours, its clear halves and its CDs. The physics already runs there, is tested, and needs no library.
- **Touch it.** Moving through pushes; dragging throws; a press on the ground makes everything hop. Capsules caught in the loop of the _h_, the _a_ or the _o_ stay there, which is the small game nobody is told about.
- **What you took in Work** falls in last and larger, with its label. Pressing one opens its page. This replaces the taken stickers.
- **The solved part** is the one thing with a glow. Point at it and it says the matching line from your own list, such as _Frontend refactors and bug fixes, backed by tests_.
- **The links:** the sections, email, GitHub, LinkedIn, X, _Designed and built by Aditya Himawan, Jakarta_, and **Play side A again**. All real text on `#191a2e`, 44px high, never covered by the pile.
- **Play side A again:** the capsules rise off the ground, the clouds close over them, and the city opens. The end is the way back to the start.

The record, its jacket and the track list are gone. `Side A` stays as the obi's line.

### 18.8 Rules for mixing 2D and 3D

1. **Words you must read are HTML.** 3D may carry a name, never a sentence.
2. **Something in 3D always touches something in 2D:** the title lands on the machine, the parcel knocks 朝 into its obi, the sun rises behind the letters, stickers sit on them.
3. **One light.** The machines' warm key light also decides which way every 2D shadow falls.
4. **Flat colour behind, soft shading in front.** No gradients on paper; the morning sky is the single exception.

### 18.9 Phones, keyboard, reduced motion, no 3D

| Who                    | What they get                                                                                                                                                                                                            |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Phones**             | The machine fills the width, hard parts in one row above it. The slip is a sheet from the bottom that leaves room for the keyboard. `hima` over `one`, 30 capsules. Tilting the phone is not used: it needs a permission |
| **Keyboard**           | The four hard parts are a radio group with arrow keys, then the form, then the links. Nothing in the pile has to be touched: what you took is also a plain list                                                          |
| **Screen readers**     | _Bring me the hard part_, a form with labels, and a footer with links. The canvas is hidden from them                                                                                                                    |
| **Reduced motion**     | Two still scenes: the machine with the form open, and the finished morning with the solved part in place. No lift, no fall                                                                                               |
| **No 3D, or it fails** | The machine and hard parts as flat drawings, the same working form, and the 2D wordmark over a drawn pile                                                                                                                |
| **No JavaScript**      | The title, the email address and every link                                                                                                                                                                              |

### 18.10 Engineering

```text
features/landing-page/
  ending/
    ending.tsx         one pinned scene, two sleeves, one canvas over both
    counter.tsx        the radio group, the slip, posting and copying
    morning.tsx        links, stickers, what you took, play again
    letter.ts          subject and text from choice, message and haul (tested)
    model/
      ending.ts        mounts the stage, camera walk, the lift and the fall
      post-machine.ts  HIMA POST
      hard-parts.ts    four parts, two forms each
      script-letters.ts  the stroke as a tube, and as a wall
      morning-pile.ts  capsules, CDs, what you took
  machines/model/      stage.ts and pile.ts are shared from here
```

- **One stage for both halves,** using the machines' `createStage`. The canvas lies over both sleeves; the machine rides up with the sheet because the camera follows the same number.
- **The pile grows up:** `createPile` learns different sizes and walls that are lines. The walls are baked once into a small grid of distances, so 60 capsules against seven letters cost about the same as the gachapon does now. The gachapon must behave exactly as before, and its test proves it.
- **Sleeping.** When the pile is still, nothing is drawn.
- **Memory.** This is the third 3D scene on the page. On phones the Work machines are let go when the ending is built, and come back when scrolled to; their shelf already covers that moment.
- **Never half-built.** Until the scene is ready its flat version is on show. Work taught us that one.
- **Email length.** Some email apps cut long links, so a message is limited to 600 characters, with a counter from 500 on.
- **Font.** Only `ド` is new to the Japanese subset; it is needed for ドサッ.

### 18.11 Limits

| Thing                               | Limit                                                                            |
| ----------------------------------- | -------------------------------------------------------------------------------- |
| Triangles a frame, shadows included | 110,000, the same as both machines                                               |
| Draw calls                          | 25                                                                               |
| Capsules and CDs                    | 60 on desktop, 30 on phones                                                      |
| Physics                             | Under 2 ms a frame on a mid-range phone, and asleep within 4 s of the last touch |
| Extra JavaScript                    | 28 KB compressed, loaded 2.5 screens before it is needed                         |
| Press _Post it_ to the email app    | At once. No animation comes first                                                |
| Layout shift                        | 0                                                                                |
| Late frames while scrolling         | No worse than Work in the same run                                               |

**Tests:** the subject and text for every hard part, with and without a haul · pick, write, copy and post from the keyboard · nothing written is lost by scrolling away and back · the parcel falls once in each direction · no capsule passes through a letter or covers a link · `mailto` stays under 2,000 characters · nothing overflows at 320, 390, 820 and 1440px · the flat version works with WebGL off.

### 18.12 Build order

| #   | Step                                                                                                     | What you see                          |
| --- | -------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 1   | **Flat first:** the scene, the lift, the form and the footer links on the real page, with plain drawings | The whole ending, working, with no 3D |
| 2   | **HIMA POST** with one hard part you can weigh and post                                                  | Is this the third machine?            |
| 3   | All four hard parts, both forms, and the slip                                                            | Contact finished                      |
| 4   | **The letters and the pile**                                                                             | Is this the morning?                  |
| 5   | The fall, the burst, the solved part, what you took, sounds                                              | The two halves joined                 |
| 6   | Phones, reduced motion, speed, tests; the old card, record and their styles removed                      | Ready                                 |

**Bold** steps are worth a look before going on. Say so if you would rather have it built straight through.

### 18.13 Risks

| Risk                                   | Answer                                                                                                       |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Play gets in the way of writing to you | The email link, **Copy** and **Just say hi** are visible before anything is picked. The form needs one press |
| "Solved" reads as a promise            | It is only ever a toy with a stamp. No text claims that anything of theirs was solved                        |
| Two peaks close together tire people   | Skills lies between them, and the counter holds still while you write                                        |
| The pile hides the name                | Capsules are lower than half the letters' height, and the front row stays below the _o_                      |
| Email app doesn't open                 | The slip keeps the text, and **Copy** is beside it                                                           |
| It feels like a fourth style           | Same stage, light, paint and labels as the two machines. Step 2 settles it                                   |
| 便り, ドサッ, 済 used wrongly          | On the list for the native reader                                                                            |

### 18.14 Your calls

| #   | Question                                     | Default                                |
| --- | -------------------------------------------- | -------------------------------------- |
| 1   | The names of the four hard parts             | As in 18.5                             |
| 2   | The gap in the numbering, A-01, A-03, A-04 … | Stays while Show & tell is only hidden |
| 3   | Sounds                                       | Off until switched on, as in Work      |

### 18.15 As built

| Planned                                        | Built                                                                                                      |
| ---------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| One canvas over both halves                    | Two, one in each half. The machine then rides up on the sheet by itself, and only the half in view draws   |
| Dragging a hard part onto the scale            | Pressing it. The hop to the scale does the same job, and works the same for everybody                      |
| Sound word ドサッ                              | ガタン！, which the site already has. `ド` is not in the font subset, and the full font is not in the repo |
| _Just say hi_ lands as a crane                 | It does                                                                                                    |
| The capsules rise before **Play side A again** | The clouds close over them, as before                                                                      |
| 5.2 screens                                    | 5.5: 4.5 of play and one to be seen on                                                                     |
| `himaone` exactly as the marker script has it  | The _a_ is closed at the top. At this thickness the open one reads as a _u_                                |
| Phones let the Work machines go                | They do, once Work is 1.5 screens away                                                                     |

- **Measured** at 1440 × 900: 92,402 triangles and 24 draw calls in the morning, 37,718 and 18 at the counter. Nothing is drawn once the pile lies still.
- **Found on the way:** with reduced motion, every section title on the page was measured at the wrong size and ran off small screens. Fixed for all of them, with a test.
- **Tests:** `tests/ending.test.ts` for the letter and the pile, `e2e/ending.spec.ts` for the rest.
- **Not checked:** real phones, Safari, Firefox, and a real email app.

---

## 19. The second ending: postbox and paper sunrise

> **One idea:** you post a card at night. In the morning it leaves on the Shinkansen.

**Status:** built on 24 December 2026. What differs from the plan is in [19.13](#1913-as-built).

![Storyboard of the second ending: write on a postcard beside a round postbox, it slides into the slot, the pink sheet lifts and the letter flies to the Shinkansen, and the train carries it behind the 3D name in front of paper Fuji and city](./design/ending/storyboard-2.webp)

### 19.1 What was decided

| Topic        | Decision                                                                               | Turned down                                  |
| ------------ | -------------------------------------------------------------------------------------- | -------------------------------------------- |
| Device       | **A round Japanese postbox and a postcard.** You write on the card itself              | Retro computer; flip phone; public telephone |
| Footer scene | **Layered paper sunrise:** Fuji, Hinata's skyline and the Shinkansen as flat cut paper | Woodblock print; a picture of the hero       |
| Name         | `himaone` in 3D, as **one smooth piece**                                               | Today's joined tubes                         |
| Capsules     | A small pile, about 20                                                                 | Only what was taken; none                    |
| Hand-over    | **The message takes the train**                                                        | Diving through the screen; the sheet alone   |

### 19.2 What was wrong

- **HIMA POST had to be explained.** A scale, four strange toys, a dial and a printer: four rules to learn before you can say hello. A postbox and a postcard need none.
- **The steps came before the words.** You chose a category before you could write. Now the card is open from the start.
- **The name is seven tubes pushed together.** Up close there is a crease at each join, the curves have corners, and the page's paper grain lies on top like dust.
- **The morning was an empty sky.** The page opens on a whole city and ended on a gradient.

### 19.3 The night: a postbox and a postcard

**The postbox** is the old round kind, in our tangerine enamel: domed cap with a knob, a wide brim, a hooded slot with a flap, a cream plate with 便り, a collection door, and a flared foot. About 1.35 m, a little stout, like the other machines. It has no 〒 mark and no maker's plate. Photographs of real ones are looked at for proportion before modelling.

**The postcard** is large, tilted 2.5°, and lies in front of the box:

| Left half                                                   | Right half                                                                       |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------- |
| _Hi Aditya,_ is printed. You write under it, on ruled lines | Seven postcode boxes, the **sun as the stamp**, your name, **Post it**, **Copy** |

- It is a real form in HTML, so typing, spelling help, screen readers and phone keyboards all work.
- Before anyone writes, a grey line suggests what to say: _What you're building, what's stuck, and by when._
- What you took in Work is still written in for you: _I was looking at Kanon._
- The subject is _Hello from your site_, or _The hard part: …_ with the first few words if they wrote any.
- Under it, in one line: email, GitHub, LinkedIn, X, résumé.

**It feels alive, quietly.** The flap lifts a little when the pointer comes near. The box leans towards the card as you type. The sun on the stamp watches the cursor, and blinks. Nothing else moves while someone writes.

### 19.4 Posting it

1. **Post it** opens the email app at once. Everything after that happens behind it.
2. The stamp is cancelled: **ペタッ**.
3. The HTML card is swapped for a 3D one with the same words on it, in the same place. It turns, shrinks and slides into the slot. The flap claps shut and the box gives a small hop.
4. A note stays where the card was: _Ready in your email app. I usually reply within a day or two._ with **Write another**. As before, it never says _sent_.

### 19.5 The message takes the train

| Moment  | What happens                                                                                                 |
| ------- | ------------------------------------------------------------------------------------------------------------ |
| Lift 0% | The collection door swings open. The sheet starts up                                                         |
| 15%     | An envelope flutters out and falls past the edge of the sheet, on a path like a paper plane's                |
| 40%     | Below: Hinata before sunrise. Windows are lit, the sky is violet, 朝 stands behind Fuji as big as the screen |
| 70%     | The Shinkansen comes in from the left. The envelope lands on its roof with a small bounce                    |
| 85%     | 朝 shrinks into its obi. The sun comes out from behind Fuji's shoulder; the windows go dark one by one       |
| 100%    | The name rises from the ground, one letter after another, as the train passes behind it. The pile rolls in   |

- **Nothing written:** the train is simply on time, without the envelope.
- **Written but not posted:** the card stays on the pink sheet and nothing is lost. The train goes without it.
- After that a train passes about every 14 seconds, from alternate sides. The one with the envelope comes back every third time.
- Both directions of scroll work, and someone who jumps to the end finds the finished morning.

### 19.6 The paper sunrise

Cut paper in ink outline with hard shadows, the same hand as the sheets and stickers. It is the hero's own city, seen from the ground:

| From back to front | Drawn from the hero                                                                                           | Moves                                 |
| ------------------ | ------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 1 Sky and sun      | The hero's hours: from its night, through its sunset, to its day                                              | The sun rises and watches the pointer |
| 2 Fuji             | The same flat crater, concave flanks and snow running down in fingers                                         | 2% of the scroll                      |
| 3 Hills and clouds | Mint fields, two paper clouds                                                                                 | 4%; the clouds drift                  |
| 4 Skyline          | Tall cobalt towers left, the red lookout tower right, and the three signs: Interfaces, Design systems, Motion | 7%; windows go dark one by one        |
| 5 Viaduct, train   | The Shinkansen in its real livery here: cream, pink line, cobalt windows                                      | 10%; the train crosses in 5 s         |
| 6 Ground           | The mint quay the name stands on                                                                              | 12%                                   |
| 7 **The name**     | 3D                                                                                                            | Turns a few degrees with the pointer  |
| 8 Pile, stickers   | 3D, and HTML                                                                                                  | Yours to throw                        |

- The city is the hero's, but the giant letters on its island are missing: here they are the 3D name.
- The skyline dips in the middle, so Fuji stays whole above the name, and the train can be seen through the loops of the _h_, _a_, _o_ and _e_.
- The three signs are pictures, not links.
- Pressing the train makes it sound its horn, if sound is on.

### 19.7 A smooth name

- **One surface.** The strokes are blended before the shape is made, so where two meet they flow into each other like poured enamel. No creases, no caps, no visible corners.
- **How:** the script is flat, so the distance to it is worked out once in 2D with soft joins. The thickness follows from that distance, and one closed mesh is wrapped round it. The capsules keep bouncing off the same line.
- **Finish:** cream enamel with a clear coat and a soft long highlight, like HIMA DISC. A faint tangerine light from the sun's side.
- **No grain on it.** The page's paper grain is lifted here, as it already is over the hero's city.
- **Smooth in time too:** the letters rise one after another with a small overshoot, and turn at most 4° after the pointer.
- On phones: `hima` over `one`, as now.

**The pile:** 20 capsules and CDs, 10 on phones, in two heaps at the far left and far right. Never higher than a third of the _m_. What was taken in Work is among them, larger, and still links.

**Stickers:** the same five, stuck on letters and never on the sun or Fuji.

### 19.8 Phones, keyboard, reduced motion, no 3D

| Who                | What they get                                                                                                                                                        |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Phones**         | The card upright and full width, with the box looking over its top edge. Writing hides everything but the card. The skyline keeps the towers, Fuji and the red tower |
| **Keyboard**       | Message, name, Post it, Copy, links. Nothing else to pass through                                                                                                    |
| **Screen readers** | A form called _Write to Aditya_, and the footer. The scene is one hidden picture                                                                                     |
| **Reduced motion** | Box and card, then the finished morning with the train standing still                                                                                                |
| **No 3D**          | A drawn postbox, the same card, the same paper city, and the flat wordmark. Almost nothing is lost                                                                   |

### 19.9 What goes, what stays

| Goes                                         | Stays                                                                |
| -------------------------------------------- | -------------------------------------------------------------------- |
| HIMA POST, the scale, the dial, the printer  | The one pinned scene, the lift, both 3D canvases and their fallbacks |
| The four hard parts, night and morning       | The letter's text and email link, with their tests                   |
| The parcel, the solved part and its 済 stamp | The pile's physics, the name as its wall, the thrown capsules        |
| The big flat sun over an empty sky           | Footer links, stickers, **Play side A again**                        |

### 19.10 Engineering

```text
features/landing-page/ending/
  ending.tsx             the scene, as now
  postcard.tsx           the form on the card, and the note after it
  letter.ts              one letter instead of five
  sunrise/
    sunrise.tsx          the layers and their scroll
    layers.tsx           Fuji, hills, skyline, viaduct, train: drawn from data
    train.ts             when trains run, and whether one carries the letter (tested)
  model/
    postbox.ts           box, card and envelope
    smooth-letters.ts    strokes to one soft surface (tested)
    morning.ts           name and pile
```

- **The city is data,** a list of buildings, so windows can go dark one by one and phones can leave some out.
- **Layers move with transforms only.** The train is one group on one CSS animation, paused off screen.
- **The envelope changes hands once:** 3D while it falls, drawn once it is on the roof. The swap happens at the bounce.
- **The letter surface is built in the browser** in under 80 ms, in pieces, before anyone sees it. If that is missed on a phone it is made at build time instead.

| Thing                         | Limit                                   |
| ----------------------------- | --------------------------------------- |
| Paper city                    | 14 KB compressed, under 900 shapes      |
| Triangles, postbox / morning  | 40,000 / 80,000 (37,718 / 92,402 today) |
| Draw calls, postbox / morning | 14 / 16 (18 / 24 today)                 |
| JavaScript                    | Smaller than today's ending             |
| Late frames while scrolling   | Under 2% (1.3% today)                   |
| Layout shift                  | 0                                       |

**Tests:** write, post and copy from the keyboard · the draft survives scrolling away · subject and text with and without a haul · the letter is on the train only when posted · every sticker and the pile stay off Fuji's peak · the surface is closed and has no sharp edge inside a join · links in reach at 320, 390, 820 and 1440px · flat version with WebGL off · reduced motion.

### 19.11 Build order

| #   | Step                                                                        | What you see              |
| --- | --------------------------------------------------------------------------- | ------------------------- |
| 1   | **The paper sunrise**, with sun, windows and trains, behind today's letters | Is this Hinata in paper?  |
| 2   | **The smooth name** and the small pile                                      | Is it smooth?             |
| 3   | The postcard as a form, with a drawn box                                    | Contact works, with no 3D |
| 4   | **The postbox** in 3D, and posting the card                                 | Is this the postbox?      |
| 5   | The envelope, the lift and the train as one move                            | The two halves joined     |
| 6   | Phones, reduced motion, speed, tests; HIMA POST and its parts removed       | Ready                     |

### 19.12 Risks

| Risk                                              | Answer                                                                       |
| ------------------------------------------------- | ---------------------------------------------------------------------------- |
| A busy city behind the name makes it hard to read | Low buildings behind it, a plain mint ground, and only the train moves there |
| Orange box on pink is too loud                    | Ink-dark shadow side and a cream plate. If it still shouts, it takes butter  |
| Fuji and city look like a second hero             | Flat, from the ground, at sunrise. The hero is solid, from the air, at noon  |
| Card swap from HTML to 3D is seen                 | Same size, place and tilt, swapped at the moment of the stamp                |
| Soft joins close the small holes in _e_ and _a_   | Blending gets weaker where a hole is narrow. A test counts the holes         |
| 便り on a postbox                                 | On the list for the native reader                                            |

### 19.13 As built

| Planned                                       | Built                                                                                                              |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| The envelope is 3D while it falls, then drawn | Drawn all the way, tumbling in perspective. It belongs to the train from the start, so it always lands on its roof |
| Letters rise one after another                | They do, as one wave through the single surface                                                                    |
| The sun on the stamp watches the cursor       | The stamp's sun keeps still. The big one in the morning watches                                                    |
| The train sounds a horn                       | It plays the site's own chime, when sound is on                                                                    |
| 朝 stands behind Fuji                         | It does, and lands in its obi before the sun is up                                                                 |
| Very small phones                             | No room for the box: the card is there alone, and the drawn flight stands in for the 3D one                        |

- **Measured** at 1440 × 900: 30,474 triangles and 8 draw calls at the postbox, 78,426 and 11 in the morning (37,718 / 18 and 92,402 / 24 before).
- **The name** is one closed surface, made in the browser in short slices so the page keeps moving. `tests/smooth-letters.test.ts` proves it is closed, keeps its holes and has no crease beyond a pixel or two in the tightest corners.
- **Tests:** `tests/ending.test.ts`, `tests/smooth-letters.test.ts`, `e2e/ending.spec.ts`.
- **Not checked:** real phones, Safari, Firefox, a real email app, and the native reader for 便り on a postbox.

---

## 20. One light: a warmer hero and a living footer

> **One idea:** the page opens on a warm day and closes at sunrise, in the same air.

**Status:** built on 24 December 2026. What was measured is in [20.8](#208-as-built).

### 20.1 What was decided

| Topic            | Decision                                                                                                   | Turned down                             |
| ---------------- | ---------------------------------------------------------------------------------------------------------- | --------------------------------------- |
| Hero colours     | Aditya's colour notes, as targets **measured on the screen**, not as paint values                          |                                         |
| Tower, billboard | Kept exactly as they look now, with the HIMAONE letters. Only roofs and small signs get 10 to 15% stronger | Boosting them too                       |
| Footer look      | **Soft painted, no outlines:** light side, shadow side, haze with distance. Still SVG and CSS              | Paper with more depth; a rendered image |
| Under the name   | **A living meadow** of 3D grass                                                                            | Wet stone; meadow with a river          |
| Reach            | Hero and footer share the new colours. The page between keeps its cobalt and mint                          | Hero only                               |

### 20.2 The hero, measured

Read from the running city at 1440 × 900 on 24 December. The lens grades every colour, so paint is adjusted until the **screen** shows the target.

| What                   | On screen now              | Target                                           | How                                                          |
| ---------------------- | -------------------------- | ------------------------------------------------ | ------------------------------------------------------------ |
| Lit walls, day         | `#f9f1e9`, `#f5e9dc`       | `#F7ECD3`                                        | Warmer paper, warmer key light                               |
| Sky, day               | `#6c8ceb` to `#89a7f2`     | `#A8C4EA` at the top to `#F6E3C2` at the horizon | New sky stops and fog                                        |
| Windows                | `#656ba8`                  | `#3552D8`, slightly deeper                       | Glass goes from slate to royal                               |
| Shadow sides           | `#cac3ca`, violet grey     | `#232A4A` at the deepest, royal in between       | Ambient shade from violet to royal, more contrast            |
| Grass, trees           | neon green, near `#4fd07a` | `#7FC98A` to `#A8C8B0`                           | Sage paint for lawns, hills and crowns                       |
| Roofs, small signs     |                            | 10 to 15% more saturation                        | Paint                                                        |
| Sky, night             | `#3145c0` to `#7d86d4`     | `#2E4AD8` to `#3D5BE0`                           | New night stops                                              |
| Buildings, night       | `#7577ab`, `#767bb3`       | `#232A4A`                                        | Less fill light, darker paint after dusk, lit windows butter |
| Billboard, tower, name | measured before and after  | **The same**, within ΔE 3                        | Paint corrected against the new light                        |

**Two notes that pull on the same surface,** and how they are read: windows and soft shade are royal; navy is only for the deepest third, where a wall turns away from the sun or two walls meet.

**Calmer walls.** The speckle comes from windows switching between light and dark. They become one tone per building by day, with a slight change floor by floor, and only one in five is lit at night, in groups. Edges get a soft fade at a distance.

**It follows everywhere the city is seen:** the opening clouds' sky, the water (royal, not violet), the hour the scroll reaches at the station, both still images, and Sunset, which becomes a step warmer than the new Day so the two stay different.

### 20.3 The footer, painted

Outlines and hard paper shadows go. Everything keeps its place and shape, so it is still Hinata and still the hero's Fuji.

| Layer        | Painted how                                                                                                          |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| Sky          | `#A8C4EA` to `#F6E3C2`, a wide soft glow round the sun, thin high clouds with lit edges                              |
| Sun          | The same face, with a soft halo. It keeps its rays: it is the page's character                                       |
| Fuji         | Ridges and gullies in four tones, a lit east flank, blue shade in the snow, its foot lost in haze                    |
| Hills        | Three ranges of sage, each paler and warmer than the one before                                                      |
| Far town     | Silhouettes in haze, no detail                                                                                       |
| Skyline      | Every building gets a lit front and a royal side, a soft fall-off to the ground, glass that carries the sky          |
| Signs, tower | The same three signs and vermilion tower, now with a lit and a shaded edge                                           |
| Train        | Rounded by light: bright roof line, dark glass band, a highlight that slides along as it moves, a shadow on the deck |
| Trees        | Clumps with a light and a dark side, in sage, a few in cherry                                                        |
| Mist         | Two soft bands between the layers, drifting. This does more for depth than any detail                                |

At night the same picture turns navy, with lit windows and a glow round each group. The windows still go dark one by one.

### 20.4 The meadow

- **A gentle rise** under the name instead of a flat strip, painted sage from `#7FC98A` to `#A8C8B0`, warmer where the sun reaches.
- **Grass in 3D,** thick round the feet of the letters and thin at the front, so the name stands **in** it. Each blade is darker at its root and catches light at its tip.
- **It moves.** Wind crosses in slow waves from the left. It parts under the pointer and stands up again. Capsules press it down where they lie and leave a short trail when thrown.
- **Small things:** white and butter flowers, some clover, and two butterflies that move on when the pointer comes near.
- **No seam:** the painted hills behind end in the same green, light and haze, with painted tufts along the join.
- **The letters belong there:** soft shade where they meet the grass, a little green reflected in the lowest part of the enamel, and the warm sun on the upper right edges.

### 20.5 Still lightweight

| Thing                           | Limit                                                                           |
| ------------------------------- | ------------------------------------------------------------------------------- |
| Footer picture                  | 20 KB compressed (7.7 KB today), no image files, no live blur filters           |
| Grass                           | One draw call. 6,000 blades on desktop, 2,000 on phones, 3 triangles each       |
| Triangles / draw calls, morning | 100,000 / 14 (78,426 / 11 today)                                                |
| Moving grass                    | Only while the footer is in view; it comes to rest after 20 s without a pointer |
| Hero triangles and draw calls   | Unchanged. This is colour, not shape                                            |
| Late frames                     | Under 2% (about 1% today)                                                       |

Reduced motion: grass stands still, mist and butterflies are left out. No 3D: the painted meadow is drawn in SVG, with the flat name on it.

### 20.6 Build order

| #   | Step                                                                        | What you see               |
| --- | --------------------------------------------------------------------------- | -------------------------- |
| 1   | A small script that reads the screen and compares it with the table in 20.2 | Numbers, before and after  |
| 2   | **Hero by day,** then Sunset and Night, then clouds and still images        | The new light              |
| 3   | **Footer painted:** sky, Fuji, hills, haze, skyline, train                  | Is it a place now?         |
| 4   | **The meadow**                                                              | The name standing in grass |
| 5   | Phones, reduced motion, no 3D, speed, tests                                 | Ready                      |

### 20.7 Risks

| Risk                                              | Answer                                                                                                 |
| ------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Cream walls disappear into a peach horizon        | The skyline gets royal shade sides and the haze stays behind it. Checked at the top edge of the towers |
| Cream letters disappear against cream walls       | Buildings behind HIMAONE stay pale blue, as they are now                                               |
| Day and Sunset look the same                      | Day keeps a blue top; Sunset loses it                                                                  |
| Painted footer no longer fits stickers and sheets | Stickers, obi and link bar keep their ink edge. Only the view behind is painted, as in the hero        |
| Grass flickers or looks like noise                | Blades are wide and few, lit softly, and fade into the painted ground with distance                    |
| Grass is too much for a phone                     | Fewer blades first; if a phone is still slow after a second, the grass stops moving                    |

### 20.8 As built

Measured on screen at 1440 × 900, the same spots before and after:

| What                     | Before                 | After                  | Target                 |
| ------------------------ | ---------------------- | ---------------------- | ---------------------- |
| Lit wall, day            | `#f7ebde`              | `#f7e9ce`              | `#F7ECD3`              |
| Sky, day, top            | `#6d8deb`              | `#a9c3e9`              | `#A8C4EA`              |
| Sky, day, over the hills | `#8cacf2`              | `#ecdfcc`              | `#F6E3C2`              |
| Sky, night               | `#3346c2` to `#465adb` | `#3050de` to `#4260ea` | `#2E4AD8` to `#3D5BE0` |
| Building, night          | `#747ab1`              | `#2f3962`              | `#232A4A`              |
| HIMAONE, day             | `#f9f1eb`              | `#f8f0e6`              | the same               |
| INTERFACES frame, day    | `#fd8c46`              | `#fd8941`              | the same               |

- **The footer picture** is 11 KB compressed, with no image files. The clouds are the ones the page opens with.
- **The meadow:** 6,000 blades on desktop, 2,800 on narrow screens, in one draw. The whole morning is about 100,000 triangles and 15 draw calls.
- **It rests** after 22 seconds without a pointer, and at once on a screen that cannot keep up.
- **Not checked:** real phones, Safari, Firefox.
