export type RelatedItem = { slug: string; title: string; type: 'Tool' | 'Article'; category?: string | null }

/** The items after `slug` in slug order, wrapping round, so links spread evenly instead of favouring the newest. */
function following(items: RelatedItem[], slug: string): RelatedItem[] {
  const sorted = [...items].sort((a, b) => a.slug < b.slug ? -1 : 1)
  const start = sorted.findIndex(item => item.slug > slug)
  return (start < 0 ? sorted : [...sorted.slice(start), ...sorted.slice(0, start)]).filter(item => item.slug !== slug)
}

/** Three guides and one tool, same topic first. One slot always goes to the next page along, so no page is left without a link. */
export function pickRelated(items: RelatedItem[], current: { slug: string; category?: string | null }): RelatedItem[] {
  const pick = (type: RelatedItem['type'], count: number) => {
    const ofType = items.filter(item => item.type === type)
    const ordered = following(ofType, current.slug)
    const sameTopic = (item: RelatedItem) => Boolean(current.category) && item.category === current.category
    const next = ofType.some(item => item.slug === current.slug) ? ordered.slice(0, 1) : []
    const byTopic = [...ordered.filter(sameTopic), ...ordered.filter(item => !sameTopic(item))]
    const chosen = new Set([...next, ...byTopic.filter(item => !next.includes(item))].slice(0, count))
    return byTopic.filter(item => chosen.has(item))
  }
  return [...pick('Tool', 1), ...pick('Article', 3)]
}

export function relatedPath(item: RelatedItem): string {
  return `/${item.type === 'Tool' ? 'tools' : 'guidebooks'}/${item.slug}`
}
