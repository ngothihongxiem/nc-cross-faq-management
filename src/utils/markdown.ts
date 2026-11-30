// The answer as employees see it.
import MarkdownIt from 'markdown-it'
import cjkFriendly from 'markdown-it-cjk-friendly'

// Paragraphs, lists, bold and links only; raw HTML is escaped, so the output is safe for v-html.
const md = new MarkdownIt('default', { html: false, linkify: true, breaks: true })

// Bold next to Japanese punctuation, e.g. **「申請」**を選択.
md.use(cjkFriendly)

md.disable([
  'image',
  'heading',
  'lheading',
  'table',
  'code',
  'fence',
  'blockquote',
  'hr',
  'backticks',
  'strikethrough',
])

const renderLinkOpen =
  md.renderer.rules.link_open ?? ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options))

md.renderer.rules.link_open = (tokens, idx, options, env, self) => {
  const token = tokens[idx]!
  token.attrSet('target', '_blank')
  token.attrSet('rel', 'noopener noreferrer')
  return renderLinkOpen(tokens, idx, options, env, self)
}

// End auto-detected links at the first non-ASCII character: Japanese puts no space after a URL.
md.core.ruler.after('linkify', 'linkify_stop_at_non_ascii', (state) => {
  for (const block of state.tokens) {
    const tokens = block.children
    if (block.type !== 'inline' || !tokens) continue
    for (let i = 0; i < tokens.length - 2; i++) {
      const open = tokens[i]!
      const text = tokens[i + 1]!
      if (open.type !== 'link_open' || open.markup !== 'linkify' || text.type !== 'text') continue
      const cut = text.content.search(/[\u0080-\uffff]/)
      if (cut <= 0) continue
      const rest = new state.Token('text', '', 0)
      rest.content = text.content.slice(cut)
      text.content = text.content.slice(0, cut)
      open.attrSet('href', md.normalizeLink(text.content))
      tokens.splice(i + 3, 0, rest)
    }
  }
})

export function renderMarkdown(text: string): string {
  return md.render(text)
}
