import type { DesignCase } from '@/features/case-library/cases'

/** The four gachapon machines. One series each, as in real life. */
export const SERIES = [
  {
    id: 'glass',
    name: 'Glass',
    ja: 'ガラス',
    color: '#a9c8ff',
    pattern: 'ring',
  },
  { id: 'paper', name: 'Paper', ja: '紙', color: '#ff6a2b', pattern: 'ray' },
  {
    id: 'street',
    name: 'Street',
    ja: '街',
    color: '#ffd23f',
    pattern: 'check',
  },
  {
    id: 'stone',
    name: 'Stone & linen',
    ja: '石と布',
    color: '#b7e4c7',
    pattern: 'wave',
  },
] as const
export type SeriesId = (typeof SERIES)[number]['id']

/** What each system is made of, in its own words, decides its machine. */
const MADE_OF: readonly (readonly [SeriesId, RegExp])[] = [
  ['stone', /travertine|porphyry|linen|quartz sand/i],
  ['street', /blueprint blue|kraft|enamel \+ vinyl|deep water/i],
  ['glass', /glass|pane\b|haze/i],
]

export const seriesOf = (item: Pick<DesignCase, 'material'>): SeriesId =>
  MADE_OF.find(([, made]) => made.test(item.material))?.[0] ?? 'paper'
