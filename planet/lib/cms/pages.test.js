import { test } from 'node:test'
import assert from 'node:assert/strict'
import { toCmsPage, safeLink } from './pages.ts'

const rt = v => ({ type: 'rich_text', rich_text: [{ plain_text: v }] })
test('a complete Notion row becomes a page', () => {
  const page = toCmsPage({ Title: { type: 'title', title: [{ plain_text: 'About' }] }, Slug: rt('/about/'), Body: rt('## Summary: Hi\nText'), 'Button Link': { type: 'url', url: '/brain-type' }, 'Button Text': rt('Try the Brain Sorter') })
  assert.equal(page.slug, 'about'); assert.equal(page.buttonLink, '/brain-type'); assert.equal(page.buttonText, 'Try the Brain Sorter')
})
test('rows without a title, slug or body are skipped', () => {
  assert.equal(toCmsPage({ Slug: rt('about'), Body: rt('x') }), null)
})
test('only safe links are used for the button', () => {
  assert.equal(safeLink('javascript:alert(1)'), ''); assert.equal(safeLink('//evil.example'), ''); assert.equal(safeLink('http://x.example'), '')
  assert.equal(safeLink('https://www.sor7ed.com/'), 'https://www.sor7ed.com/'); assert.equal(safeLink('mailto:hello@planetsorted.com'), 'mailto:hello@planetsorted.com')
})
test('Notion bold, italic and links come back as markup', () => {
  const page = toCmsPage({ Title: { type: 'title', title: [{ plain_text: 'A' }] }, Slug: rt('a'), Body: { type: 'rich_text', rich_text: [
    { plain_text: '## What makes SOR7ED ' }, { plain_text: 'different', annotations: { italic: true } }, { plain_text: '\n- ' },
    { plain_text: 'Mind', href: '/category/mind', annotations: { bold: true } }, { plain_text: ' — routines' } ] } })
  assert.equal(page.body, '## What makes SOR7ED *different*\n- [**Mind**](/category/mind) — routines')
})

test('presentation copy can omit Body without publishing an empty normal page', () => {
 const properties={Title:{type:'title',title:[{plain_text:'Quiz title'}]},Slug:rt('brain-type'),Lede:rt('A short explanation')}
 assert.equal(toCmsPage(properties),null)
 assert.equal(toCmsPage(properties,true).lede,'A short explanation')
 assert.equal(toCmsPage({Slug:rt('brain-type')},true),null)
})
