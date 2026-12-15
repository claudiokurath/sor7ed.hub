'use client'

import { useEffect, useRef, useState } from 'react'
import { CATEGORY_LIST } from '@/lib/categoryStyles'
import type { CatalogItem, CollectionType } from '@/components/CollectionCatalog'
import { PreviewCard } from '@/components/page/PreviewCard'
import '@/components/page/s7.css'
import './CatalogBrowser.css'

export function CatalogBrowser({ items, type }: { items: CatalogItem[]; type: CollectionType }) {
  const [category, setCategory] = useState('All')
  const shown = category === 'All' ? items : items.filter(item => item.category === category)
  const grid = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const touch = matchMedia('(hover: none)')
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    let observer: IntersectionObserver | undefined
    const update = () => {
      observer?.disconnect()
      const cards = grid.current?.querySelectorAll('[data-s7p-card]')
      cards?.forEach(card => card.classList.remove('is-on'))
      if (!touch.matches || reduced.matches || !('IntersectionObserver' in window)) return
      observer = new IntersectionObserver(entries => entries.forEach(entry => entry.target.classList.toggle('is-on', entry.intersectionRatio > .6)), { threshold: [0, .6, 1] })
      cards?.forEach(card => observer?.observe(card))
    }
    update()
    touch.addEventListener('change', update)
    reduced.addEventListener('change', update)
    return () => { observer?.disconnect(); touch.removeEventListener('change', update); reduced.removeEventListener('change', update) }
  }, [category, items])
  useEffect(() => {
    let disposed = false
    const fit = () => grid.current?.querySelectorAll<HTMLElement>('[data-s7p-card]').forEach(card => {
      if (disposed) return
      const h = card.querySelector<HTMLElement>('.s7p-h'), unit = card.offsetWidth / 100
      if (!h || !unit) return
      h.style.transition = 'none'
      let size = 8.6
      h.style.fontSize = `${size}cqw`
      while (size > 4.4 && (h.scrollWidth > h.clientWidth + 2 || h.offsetHeight > 27 * unit)) {
        size -= .3; h.style.fontSize = `${size}cqw`
      }
      card.style.setProperty('--card-head', `${size}cqw`)
      card.style.setProperty('--card-hover', `${Math.min(6.4, size * .78)}cqw`)
      card.style.setProperty('--card-subtop', `${13.4 + h.scrollHeight / unit + 2.2}cqw`)
      h.style.fontSize = `${Math.min(6.4, size * .78)}cqw`
      card.style.setProperty('--card-introtop', `${13.4 + h.scrollHeight / unit + 2.2}cqw`)
      h.style.fontSize = ''; h.style.transition = ''
    })
    const observer = new ResizeObserver(fit)
    if (grid.current) observer.observe(grid.current)
    void document.fonts.ready.then(fit)
    return () => { disposed = true; observer.disconnect() }
  }, [category, items])
  const route = type === 'Tool' ? '/tools' : '/guidebooks'
  const label = type === 'Tool' ? 'tools' : 'guides'
  return <div className="sorted-catalog-browser">
    <div role="group" aria-label={`Filter ${label} by topic`} className="sorted-catalog-filters">
      {['All', ...CATEGORY_LIST.filter(topic => items.some(item => item.category === topic.label)).map(item => item.label)].map(name => <button type="button" key={name} aria-pressed={name === category} onClick={() => setCategory(name)}>{name}</button>)}
    </div>
    <p className="sorted-catalog-count" role="status" aria-live="polite">{shown.length} {shown.length === 1 ? type === 'Tool' ? 'tool' : 'guide' : label}{category !== 'All' ? ` in ${category}` : ''}</p>
    {shown.length ? <div className="s7p-grid" ref={grid}>
      {shown.map(item => <PreviewCard key={item.slug} href={`${route}/${item.slug}`} title={item.title} slug={item.slug} kind={type === 'Tool' ? 'tool' : 'guide'}
        intro={(type === 'Article' ? item.excerpt || item.summary : item.summary || item.excerpt) || undefined} category={item.category} />)}
    </div> : <div className="sorted-catalog-empty"><p>Nothing published in {category} yet.</p><button type="button" onClick={() => setCategory('All')}>Show all {label} →</button></div>}
  </div>
}
