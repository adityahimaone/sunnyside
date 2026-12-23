import { scrollToSection } from '../studio/studio-data'

/** Follow a hero link: scroll there, and take the address and focus along. */
export function goTo(id: string, reduced: boolean) {
  scrollToSection(id, reduced)
  history.replaceState(null, '', `#${id}`)
  const target = document.getElementById(id)
  if (!target) return
  if (!target.hasAttribute('tabindex')) target.tabIndex = -1
  target.focus({ preventScroll: true })
}
