import { existsSync } from 'node:fs'
import path from 'node:path'

import { WORK_PROJECTS } from '@/data/projects'
import { labelOf, stillOf } from '@/features/landing-page/machines/genres'

describe('what is printed on a CD', () => {
  it('has a Japanese word, a colour and a pattern for every genre', () => {
    for (const { genre } of WORK_PROJECTS) {
      const label = labelOf(genre)
      expect(label.ja).toMatch(/^[぀-ヿ一-龯]{2,4}$/)
      expect(label.color).toMatch(/^#[0-9a-f]{6}$/)
      expect(label.pattern).toBeTruthy()
    }
  })
  it('has the file for every cover it says it has', () => {
    for (const { slug } of WORK_PROJECTS) {
      const still = stillOf(slug)
      if (still)
        expect(existsSync(path.join(process.cwd(), 'public', still))).toBe(true)
    }
  })
})
