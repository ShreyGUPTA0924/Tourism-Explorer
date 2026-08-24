// Maps the free-text part of a user's query (e.g. "museums", "old ruins")
// to the Geoapify Places category taxonomy (https://apidocs.geoapify.com/docs/places/#categories).
//
// This exists because the trigger regex only tells us a query is "in scope"
// for Tourism Explorer (e.g. matches "things to do in HD_LOCATION") -- it
// doesn't tell Geoapify what *kind* of place the user actually wants. A
// bare "tourism.sights" search returns a generic grab-bag; matching the
// query's own wording to a narrower category gives more relevant results.
//
// Rules are checked independently (not first-match-wins) and their
// categories are combined, so a query like "historic castles" pulls in
// both the historic and castle category sets rather than only the first
// rule matched.
const CATEGORY_RULES = [
  {
    id: 'museum',
    label: 'Museums',
    // Direct 1:1 mapping -- Geoapify's museum category sits under "entertainment".
    categories: ['entertainment.museum'],
    pattern: /\bmuseums?\b/i,
  },
  {
    id: 'landmark',
    label: 'Landmarks',
    // Geoapify has no dedicated "landmark" category; tourism.sights is its
    // closest general-purpose "notable place" bucket, so "landmark" maps
    // to the same broad category used as our overall default.
    categories: ['tourism.sights'],
    pattern: /\blandmarks?\b/i,
  },
  {
    id: 'monument',
    label: 'Monuments & Memorials',
    // Monuments and memorials are treated as one concept -- someone
    // searching for a "memorial" and someone searching for a "monument"
    // want the same kind of result.
    categories: ['tourism.sights.monument'],
    pattern: /\b(monuments?|memorials?)\b/i,
  },
  {
    id: 'viewpoint',
    label: 'Viewpoints & Scenic Spots',
    // "Scenic" and "view" are treated as synonyms for viewpoint intent
    // rather than literal keyword matches on unrelated places.
    categories: ['tourism.attraction.viewpoint'],
    pattern: /\b(viewpoints?|scenic|views?)\b/i,
  },
  {
    id: 'historic',
    label: 'Historic Sites & Ruins',
    // Two categories combined: tourism.sights.ruins covers ruin sites
    // specifically, building.historic broadens the net to historic
    // buildings that Geoapify doesn't tag as "ruins" but are still what
    // someone means by "historic sights".
    categories: ['tourism.sights.ruins', 'building.historic'],
    pattern: /\b(historic|historical|ruins?)\b/i,
  },
  {
    id: 'castle',
    label: 'Castles & Forts',
    // Castles and forts are distinct Geoapify categories, but a query
    // mentioning either almost always welcomes both kinds of result.
    categories: ['tourism.sights.castle', 'tourism.sights.fort'],
    pattern: /\b(castles?|forts?|fortress(es)?)\b/i,
  },
]

// Nothing in the query matched a specific concept above -- fall back to
// Geoapify's general "notable sights" category so the search still
// returns something reasonable instead of failing.
const DEFAULT_RULE = {
  id: 'default',
  label: 'Tourist Sights',
  categories: ['tourism.sights'],
}

// All rules plus the default, in priority order -- used to populate the
// manual-override dropdown in the transparency chip (Part E.5) so users
// can see (and pick from) every category this component understands.
export const ALL_CATEGORY_RULES = [...CATEGORY_RULES, DEFAULT_RULE]

export function mapQueryToCategories(query) {
  const text = query || ''
  const matches = CATEGORY_RULES.filter((rule) => rule.pattern.test(text))

  if (matches.length === 0) {
    return {
      categories: DEFAULT_RULE.categories.join(','),
      label: DEFAULT_RULE.label,
      matchedOn: null,
      matchedRuleIds: [DEFAULT_RULE.id],
    }
  }

  const categories = [...new Set(matches.flatMap((rule) => rule.categories))]
  const label = matches.map((rule) => rule.label).join(' + ')
  const matchedOn = matches
    .map((rule) => text.match(rule.pattern)?.[0])
    .filter(Boolean)
    .join(', ')

  return {
    categories: categories.join(','),
    label,
    matchedOn,
    matchedRuleIds: matches.map((rule) => rule.id),
  }
}

// Used by the manual-override dropdown: build the same shape
// mapQueryToCategories returns, but for a single explicitly-chosen rule.
export function categoriesForRuleId(ruleId) {
  const rule = ALL_CATEGORY_RULES.find((r) => r.id === ruleId) || DEFAULT_RULE
  return {
    categories: rule.categories.join(','),
    label: rule.label,
    matchedOn: 'manual override',
    matchedRuleIds: [rule.id],
  }
}

// Reverse lookup: given a POI's raw Geoapify category tags, find which of
// our rules it belongs to, purely for consistent badge/pin coloring
// between a card and its marker on the map.
export function ruleIdForCategories(categories) {
  const rule = ALL_CATEGORY_RULES.find((r) => r.categories.some((c) => categories?.includes(c)))
  return rule?.id || DEFAULT_RULE.id
}
