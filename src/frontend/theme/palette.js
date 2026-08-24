// A single accent hue (teal) carried across both themes, tinted rather
// than inverted for dark mode so the brand reads as one product in either
// mode. Backgrounds/text are off-black/off-white, not pure black/white.
export const lightPalette = {
  mode: 'light',
  primary: { main: '#0F766E' },
  background: { default: '#F6F7F5', paper: '#FFFFFF' },
  text: { primary: '#14181B', secondary: '#5B6670' },
  divider: '#E3E7E6',
}

export const darkPalette = {
  mode: 'dark',
  primary: { main: '#2DD4BF' },
  background: { default: '#12181B', paper: '#1B2226' },
  text: { primary: '#EDEFEE', secondary: '#9BA6AC' },
  divider: '#2A3438',
}

// Fixed per-category colors for badges and map pins. Used as a filled
// background with white glyph/text on top in both themes, so they stay
// legible without needing separate light/dark variants.
export const CATEGORY_COLORS = {
  museum: '#7C3AED',
  landmark: '#0EA5E9',
  monument: '#D97706',
  viewpoint: '#059669',
  historic: '#B45309',
  castle: '#DC2626',
  default: '#64748B',
}

export function colorForRuleIds(ruleIds) {
  const firstKnown = (ruleIds || []).find((id) => CATEGORY_COLORS[id])
  return CATEGORY_COLORS[firstKnown] || CATEGORY_COLORS.default
}
