import { Mark } from '@tiptap/core'

/**
 * SourceTrace —— 溯源追踪标记
 *
 * 属性：
 *   traceId         溯源条目 id
 *   paragraphIndex  所属段落索引
 *   materialCodes   各素材序号，逗号分隔，如 "1,2,3"
 *                   → 渲染为多个 <sup class="source-trace-badge">
 *
 * DOM 结构：
 *   <span class="source-trace-text" data-trace-id="..." data-material-codes="1,2">
 *     <span class="source-trace-content">{文字}</span>
 *     <sup class="source-trace-badge">1</sup>
 *     <sup class="source-trace-badge">2</sup>
 *   </span>
 */
export const SourceTrace = Mark.create({
  name: 'sourceTrace',

  addOptions() {
    return { HTMLAttributes: {} }
  },

  addAttributes() {
    return {
      traceId: {
        default: null,
        parseHTML: el => el.getAttribute('data-trace-id'),
        renderHTML: attrs => attrs.traceId ? { 'data-trace-id': attrs.traceId } : {}
      },
      paragraphIndex: {
        default: null,
        parseHTML: el => el.getAttribute('data-paragraph-index'),
        renderHTML: attrs => attrs.paragraphIndex != null ? { 'data-paragraph-index': String(attrs.paragraphIndex) } : {}
      },
      materialCodes: {
        default: '',
        parseHTML: el => el.getAttribute('data-material-codes') || '',
        renderHTML: attrs => attrs.materialCodes ? { 'data-material-codes': attrs.materialCodes } : {}
      }
    }
  },

  parseHTML() {
    return [{ tag: 'span[data-source-trace]' }]
  },

  renderHTML({ HTMLAttributes }) {
    // 每个 code 对应一个角标
    const codesStr = HTMLAttributes['data-material-codes'] || ''
    const codes = codesStr.split(',').map(s => s.trim()).filter(Boolean)
    const badgeNodes = codes.map(code => ['sup', { class: 'source-trace-badge' }, code])

    return [
      'span',
      {
        ...HTMLAttributes,
        'data-source-trace': '',
        class: 'source-trace-text'
      },
      ['span', { class: 'source-trace-content' }, 0],
      ...badgeNodes
    ]
  }
})
