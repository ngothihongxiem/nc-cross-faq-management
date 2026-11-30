import { describe, expect, it } from 'vitest'
import { renderMarkdown } from './markdown'

describe('renderMarkdown', () => {
  it('renders the agreed subset: paragraphs, lists, bold, links', () => {
    const html = renderMarkdown('手順:\n\n- 申請する\n- **承認**を待つ\n\n[規程](https://drive.google.com/file/d/x)')

    expect(html).toContain('<ul>')
    expect(html).toContain('<li>申請する</li>')
    expect(html).toContain('<strong>承認</strong>')
    expect(html).toContain('href="https://drive.google.com/file/d/x"')
  })

  it('renders a list inside a list: steps with sub-steps', () => {
    const html = renderMarkdown('1. 申請する\n   - 2週間以内\n     - 家族分も\n2. 再申請する')

    expect(html).toMatch(/<ol>\s*<li>申請する\s*<ul>\s*<li>2週間以内\s*<ul>\s*<li>家族分も<\/li>/)
    expect(html).toMatch(/<\/ul>\s*<\/li>\s*<li>再申請する<\/li>\s*<\/ol>/)
  })

  it('opens links in a new tab without giving the new page access to the panel', () => {
    const html = renderMarkdown('[規程](https://example.com)')

    expect(html).toContain('target="_blank"')
    expect(html).toContain('rel="noopener noreferrer"')
  })

  it('turns bare URLs into links', () => {
    expect(renderMarkdown('https://example.com/a')).toContain('href="https://example.com/a"')
  })

  it('escapes raw HTML instead of rendering it', () => {
    const html = renderMarkdown('<img src=x onerror="alert(1)"><script>alert(1)</script>')

    expect(html).not.toContain('<img')
    expect(html).not.toContain('<script')
    expect(html).toContain('&lt;script&gt;')
  })

  it('never produces javascript: links', () => {
    expect(renderMarkdown('[押して](javascript:alert(1))')).not.toContain('href="javascript')
  })

  it('does not render images, headings, tables or code blocks (outside the subset)', () => {
    const html = renderMarkdown('![x](https://tracker.example/p.png)\n\n# 見出し\n\n| a | b |\n|---|---|\n| 1 | 2 |\n\n```\ncode\n```')

    expect(html).not.toContain('<img')
    expect(html).not.toContain('<h1')
    expect(html).not.toContain('<table')
    expect(html).not.toContain('<pre')
  })

  it('keeps single line breaks', () => {
    expect(renderMarkdown('一行目\n二行目')).toContain('<br>')
  })

  it('keeps bold working next to Japanese brackets and punctuation', () => {
    expect(renderMarkdown('**「休暇申請」**を選択')).toContain('<strong>「休暇申請」</strong>を選択')
    expect(renderMarkdown('この**「申請書」**を提出')).toContain('この<strong>「申請書」</strong>を提出')
    expect(renderMarkdown('**重要（必須）**です')).toContain('<strong>重要（必須）</strong>です')
  })

  it('ends an auto-detected link at the first Japanese character', () => {
    const html = renderMarkdown('詳細はhttps://example.com/aをご覧ください')

    expect(html).toContain('<a href="https://example.com/a" target="_blank" rel="noopener noreferrer">https://example.com/a</a>をご覧ください')
  })

  it('leaves explicit links with Japanese text untouched', () => {
    expect(renderMarkdown('[就業規則](https://example.com/rules)を参照')).toContain('>就業規則</a>を参照')
  })
})

