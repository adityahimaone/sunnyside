/**
 * The line. One list drives the header, the line map, the departures board, the
 * station plates, the camera and the sky, so a stop can never be named one way
 * in the navigation and another way on its sign.
 *
 * No Three.js in here: the server renders from this file.
 */

export type StopId =
  | 'home'
  | 'about'
  | 'showcase'
  | 'work'
  | 'skills'
  | 'contact'

export type Stop = {
  id: StopId
  code: string
  name: string
  /** Where it is in the city. */
  place: string
  ja: { text: string; reading: string }
  /** What the departures board says about it. */
  note: string
  status: string
}

/**
 * Chapters kept in the code but left off the page, its menus and the board.
 * Empty this list to bring them back.
 */
export const HIDDEN: readonly string[] = ['showcase']

export const STOPS: readonly Stop[] = [
  {
    id: 'home',
    code: '00',
    name: 'Intro',
    place: 'Hinata Station',
    ja: { text: 'ひなた', reading: 'hinata, a place in the sun' },
    note: 'Start of the line',
    status: 'Here',
  },
  {
    id: 'about',
    code: '01',
    name: 'About',
    place: 'Shrine Hill',
    ja: { text: '参道', reading: 'sandō, the approach to a shrine' },
    note: 'Who builds this',
    status: 'Boarding',
  },
  {
    id: 'showcase',
    code: '02',
    name: 'Show & tell',
    place: 'Print Alley',
    ja: { text: '横丁', reading: 'yokochō, a side alley' },
    note: 'Small studies',
    status: 'On time',
  },
  {
    id: 'work',
    code: '03',
    name: 'Work',
    place: 'The Crossing',
    ja: { text: '交差点', reading: 'kōsaten, a crossing' },
    note: 'What shipped',
    status: 'Express',
  },
  {
    id: 'skills',
    code: '04',
    name: 'Skills',
    place: 'The Depot',
    ja: { text: '車両基地', reading: 'sharyō kichi, a rail depot' },
    note: 'What I reach for',
    status: 'On time',
  },
  {
    id: 'contact',
    code: '05',
    name: 'Contact',
    place: 'Signal Tower',
    ja: { text: '終点', reading: 'shūten, the last stop' },
    note: 'Bring me the hard part',
    status: 'Open late',
  },
] as const

export const stopIndex = (id: string) =>
  STOPS.findIndex((stop) => stop.id === id)

export const stopById = (id: string) => STOPS[Math.max(0, stopIndex(id))]
