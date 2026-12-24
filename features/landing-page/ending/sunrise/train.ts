/** When the Shinkansen runs. No browser here, so it can be tested. */
export const TIMETABLE = {
  /** How long one takes to cross, and how long the line is empty after it. */
  cross: 6200,
  rest: 7000,
}

export type Run = {
  /** From the left, or from the right. */
  from: 'west' | 'east'
  /** Whether it carries the visitor's letter. */
  mail: boolean
}

/** The first one always comes for the letter; then every third has it. */
export const runAt = (n: number, posted: boolean): Run => ({
  from: n % 2 ? 'east' : 'west',
  mail: posted && n % 3 === 0,
})
