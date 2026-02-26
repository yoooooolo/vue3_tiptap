import { Mark, mergeAttributes } from '@tiptap/core'

/**
 * ColoredHighlight —— 实体高亮 & 关键词高亮
 *
 * 属性：
 *   color         实体背景色 / 关键词文字色
 *   entityId      实体 id；关键词以 'kw-{id}' 为前缀
 *   highlightType 'entity'（背景色高亮）| 'keyword'（文字色高亮）
 */
export const ColoredHighlight = Mark.create({
  name: 'coloredHighlight',

  addAttributes() {
    return {
      color:         { default: null },
      entityId:      { default: null },
      highlightType: { default: 'entity' }
    }
  },

  parseHTML() {
    return [
      { tag: 'mark[data-entity]' },
      { tag: 'span[data-kw-id]' }
    ]
  },

  renderHTML({ HTMLAttributes }) {
    const entityId      = HTMLAttributes.entityId || ''
    const highlightType = HTMLAttributes.highlightType || 'entity'
    const isKeyword     = highlightType === 'keyword'

    if (isKeyword) {
      // 关键词：只改文字颜色，不加背景
      const color = HTMLAttributes.color || '#e53e3e'
      return [
        'span',
        mergeAttributes(HTMLAttributes, {
          'data-entity': entityId,
          'data-kw-id':  entityId.slice(3),
          style: `color:${color};cursor:pointer;`
        }),
        0
      ]
    }

    // 实体：背景色高亮
    const color = HTMLAttributes.color || 'rgba(255,80,80,0.2)'
    return [
      'mark',
      mergeAttributes(HTMLAttributes, {
        'data-entity':    entityId,
        'data-entity-id': entityId,
        style: [
          `background-color:${color}`,
          'border-radius:3px',
          'padding:1px 2px',
          'border-bottom:1.5px solid currentColor',
          'cursor:pointer'
        ].join(';')
      }),
      0
    ]
  }
})

/* ── 实体高亮 ────────────────────────────────────────────── */
export function applyEntityHighlights(editor, entityList, defaultColor = 'rgba(255,80,80,0.2)') {
  if (!editor?.view) return
  const markType = editor.state.schema.marks.coloredHighlight
  if (!markType) return

  try {
    const { state } = editor
    const tr = state.tr

    // 只清除实体高亮
    state.doc.descendants((node, pos) => {
      if (!node.isText) return
      node.marks.forEach(m => {
        if (m.type === markType && m.attrs.highlightType !== 'keyword') {
          tr.removeMark(pos, pos + node.nodeSize, m.type)
        }
      })
    })

    const entities = (entityList || []).filter(e => e && e.content)
    entities.forEach(entity => {
      const content = entity.content.trim()
      if (!content) return
      const mark = markType.create({
        color: entity.color || defaultColor,
        entityId: entity.id,
        highlightType: 'entity'
      })
      state.doc.descendants((node, pos) => {
        if (!node.isText) return
        const text = node.text || ''
        let start = 0
        while (true) {
          const idx = text.indexOf(content, start)
          if (idx < 0) break
          tr.addMark(pos + idx, pos + idx + content.length, mark)
          start = idx + content.length
        }
      })
    })

    editor.view.dispatch(tr)
  } catch (err) {
    console.warn('[WordEditor] applyEntityHighlights error:', err)
  }
}

/* ── 关键词高亮（纯文字颜色，默认红色，支持每词传入 color）── */
export function applyKeywordHighlights(editor, keywordList) {
  if (!editor?.view) return
  const markType = editor.state.schema.marks.coloredHighlight
  if (!markType) return

  try {
    const { state } = editor
    const tr = state.tr

    // 只清除关键词高亮
    state.doc.descendants((node, pos) => {
      if (!node.isText) return
      node.marks.forEach(m => {
        if (m.type === markType && m.attrs.highlightType === 'keyword') {
          tr.removeMark(pos, pos + node.nodeSize, m.type)
        }
      })
    })

    // 兼容字符串数组 ['xx'] 和对象数组 [{id, text, color?}]
    const words = (keywordList || []).filter(Boolean).map((kw, i) =>
      typeof kw === 'string' ? { id: `idx${i}`, text: kw } : kw
    )

    words.forEach(kw => {
      const kwText = (kw.text || '').trim()
      if (!kwText) return
      const mark = markType.create({
        color: kw.color || '#e53e3e',   // 默认红色
        entityId: `kw-${kw.id}`,
        highlightType: 'keyword'
      })
      state.doc.descendants((node, pos) => {
        if (!node.isText) return
        const text = node.text || ''
        let start = 0
        while (true) {
          const idx = text.indexOf(kwText, start)
          if (idx < 0) break
          tr.addMark(pos + idx, pos + idx + kwText.length, mark)
          start = idx + kwText.length
        }
      })
    })

    editor.view.dispatch(tr)
  } catch (err) {
    console.warn('[WordEditor] applyKeywordHighlights error:', err)
  }
}
