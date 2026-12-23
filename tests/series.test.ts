import { seriesOf } from '@/features/landing-page/machines/series'

const made = (material: string) => seriesOf({ material })

describe('the four gachapon series', () => {
  it('sorts a system by what it is made of', () => {
    expect(made('Hazy sky + translucent pane + one bus red')).toBe('glass')
    expect(made('Paper + ink + cobalt')).toBe('paper')
    expect(made('Corrugated kraft + brick oxide')).toBe('street')
    expect(made('Woven ivory linen + sunlit terracotta')).toBe('stone')
  })
  it('puts anything new in Paper until it is given a home', () => {
    expect(made('Something nobody has used yet')).toBe('paper')
  })
})
