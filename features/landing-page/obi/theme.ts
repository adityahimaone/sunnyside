import type { Glyph } from './type/glyphs'

/** Side A Obi, the theme in `design.md`: one ground and one obi per sleeve. */
export type PatternName = 'wave' | 'ray' | 'ring' | 'check'

export type SleeveTheme = {
  code: string
  time: string
  name: string
  word: readonly Glyph[]
  ground: string
  text: string
  /** The giant word, before it lands. */
  loud: string
  obi: string
  obiInk: string
  pattern: PatternName
}

const INK = '#191a2e'
const CREAM = '#fffaf1'

export const SLEEVES = {
  about: {
    code: 'A-01',
    time: '18:10',
    name: 'About',
    word: ['人'],
    ground: '#f3ecdf',
    text: INK,
    loud: '#3d53d6',
    obi: '#3d53d6',
    obiInk: CREAM,
    pattern: 'wave',
  },
  showcase: {
    code: 'A-02',
    time: '20:30',
    name: 'Show & tell',
    word: ['試', '作'],
    ground: '#1d2258',
    text: CREAM,
    loud: '#ff6a2b',
    obi: '#ff6a2b',
    obiInk: INK,
    pattern: 'ray',
  },
  work: {
    code: 'A-03',
    time: '00:00',
    name: 'Work',
    word: ['作', '品'],
    ground: '#3d53d6',
    text: CREAM,
    loud: '#ffd23f',
    obi: '#ffd23f',
    obiInk: INK,
    pattern: 'ring',
  },
  skills: {
    code: 'A-04',
    time: '02:00',
    name: 'Skills',
    word: ['弁', '当'],
    ground: '#ffd23f',
    text: INK,
    loud: '#3d53d6',
    obi: '#3d53d6',
    obiInk: CREAM,
    pattern: 'check',
  },
  contact: {
    code: 'A-05',
    time: '04:50',
    name: 'Contact',
    word: ['便', 'り'],
    ground: '#ffb6e1',
    text: INK,
    loud: INK,
    obi: '#b7e4c7',
    obiInk: INK,
    pattern: 'ray',
  },
  back: {
    code: 'A-06',
    time: '05:30',
    name: 'Back cover',
    word: ['朝'],
    ground: '#3d53d6',
    text: CREAM,
    loud: '#ff6a2b',
    obi: '#ff6a2b',
    obiInk: INK,
    pattern: 'wave',
  },
} as const satisfies Record<string, SleeveTheme>

/** How much scroll the opener takes, in screens. */
export const OPENING = 0.6
