# Side A Obi: landing page rebuild

> **One idea:** the page is a record from a Japanese shop. Every sleeve opens with one giant word. The word shrinks into the paper band, your title stretches in, and one object plays. The middle track is a vending machine that sells your projects as CDs.

Second version, 24 December 2026, with Aditya. **Steps 1 to 8 are built** and on the real page. The old sections were approved for removal and are gone. Left of step 9: real phones, Safari and Firefox. The look is defined in [`design.md`](./design.md#side-a-obi--the-landing-page-below-the-hero); this file says what each section becomes and in what order.

**New, 24 December 2026: the hero joins the record.** The city keeps its shape and takes the machines' paint; the obi goes on your name, the buttons and the board around it. **Built**: see [section 16](#16-the-hero-joins-the-record--街).

![Theme board](./design/obi/theme-board.webp)

**Contents:** [1 Decisions](#1-decisions) · [2 Research](#2-what-the-research-changed) · [3 Rhythm](#3-the-rhythm-of-the-page) · [4 Movement](#4-how-it-moves) · [5 About](#5-about--人) · [6 Show & tell](#6-show--tell--試作) · [7 Work](#7-work--作品) · [8 Skills](#8-skills--弁当) · [9 Contact](#9-contact--便り) · [10 Back cover](#10-back-cover--朝) · [11 Everyone](#11-phones-keyboard-reduced-motion) · [12 Engineering](#12-engineering) · [13 Build order](#13-build-order) · [14 Risks](#14-risks) · [15 Your calls](#15-your-calls) · [16 The hero](#16-the-hero-joins-the-record--街) · [17 Looking around](#17-the-city-you-can-look-around)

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

**One object: a postcard.** The emptiest sleeve on the page: flat pink, huge words, one card.

1. 便り, _a letter_, becomes the obi while the sleeve slides up. This sleeve is not pinned.
2. **Bring me the hard part.** Set as wide as the screen. _hard part_ is heavier than the rest: it drops, lands, and the line above it jumps.
3. A real Japanese postcard slides over the words and stops: portrait, 100 × 148 mm, red boxes for the postcode, vertical guide lines. The sun is its stamp. The message is already started with the CDs and capsules you took.

- **Email me** and **Copy email** stay the two actions. Copying thumps a postmark over the stamp: **ペタッ**.
- The reply promise stays in your words: _usually within a day or two_.
- Socials and résumé are one line of plain links.

**Removed:** the postbox, can, counter, airmail border and radio.

---

## 10. Back cover · 朝

The last sleeve is turned over, so you see **the back of the record**. Cobalt, as you like it, with everything redrawn.

```text
 ┌────┬────────────────────────────────────────────────┐
 │ 朝 │  Side A                          ☀ rising      │
 │    │  1  About ............ 18:10     behind the    │
 │    │  2  Show & tell ...... 20:30     record        │
 │    │  3  Work ............. 00:00                   │
 │    │  4  Skills ........... 02:00   ◜  record ◝     │
 │    │  5  Contact .......... 04:50   ◟ half out ◞    │
 │    │                                                │
 │    │  h i m a o n e   (marker script, full width)   │
 │ ≋≋ │  credits · email · socials · Jakarta GMT+7     │
 └────┴────────────────────────────────────────────────┘
                 ( Play side A again ↺ )
```

- **It opens like the others:** 朝, morning, fills the screen and becomes the last obi.
- **The tracklist is the site map**, with real links.
- **A record slides half out** of the sleeve as you arrive. Its label is the sun, so this is the sunrise.
- **What you took** is stuck on as die-cut stickers beside the usual ones, and they can still be dragged.
- **Play side A again** closes the clouds and returns to the morning city.
- Kept from the footer you like, because it is Sunnyside itself: the cobalt field, the marker wordmark and the draggable stickers.
- **Removed:** the separate morning strip, so there is nothing between Contact and the footer.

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
  letter/    Contact
  back-cover/ Footer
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
