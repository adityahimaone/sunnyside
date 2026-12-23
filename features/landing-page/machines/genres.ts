import type { PatternName } from '../obi/theme'

/** The obi a CD wears comes from what kind of work it is. */
type Label = { ja: string; color: string; pattern: PatternName }

const LABELS: Record<string, Label> = {
  'Developer tools': { ja: '道具', color: '#ff6a2b', pattern: 'ray' },
  Utility: { ja: '便利', color: '#ffd23f', pattern: 'check' },
  'Design system': { ja: 'デザイン', color: '#a9c8ff', pattern: 'wave' },
  Photography: { ja: '写真', color: '#ffb6e1', pattern: 'ring' },
  Corporate: { ja: '会社', color: '#b7e4c7', pattern: 'wave' },
  Learning: { ja: '学習', color: '#b7e4c7', pattern: 'check' },
  Web3: { ja: '電子', color: '#ffb6e1', pattern: 'ray' },
  DeFi: { ja: '電子', color: '#ffb6e1', pattern: 'ray' },
  Biotech: { ja: '生物', color: '#b7e4c7', pattern: 'ring' },
}
export const labelOf = (genre: string): Label =>
  LABELS[genre] ?? { ja: '作品', color: '#ffd23f', pattern: 'wave' }

/** Covers with a small still in `public/work/cd`. The rest get a drawn one. */
const STILLS = new Set([
  'api-playground',
  'code-snippet-manager',
  'fullstack-wannabe',
  'glazeclip',
  'habit-tracker',
  'hayoloka',
  'idx-stock-analyzer',
  'kanon',
  'primarindo-asia',
  'social-vault',
  'switchyard',
  'switchyard-studio',
  'tailmon',
])
export const stillOf = (slug: string) =>
  STILLS.has(slug) ? `/work/cd/${slug}.webp` : null
