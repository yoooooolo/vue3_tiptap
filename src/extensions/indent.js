import { Extension } from '@tiptap/core'

const INDENT_STEP = 2 // em

export const Indent = Extension.create({
  name: 'indent',
  addOptions() {
    return { types: ['paragraph', 'heading'], minIndent: 0, maxIndent: 10 }
  },
  addGlobalAttributes() {
    return [{
      types: this.options.types,
      attributes: {
        indent: {
          default: 0,
          parseHTML: el => {
            const pl = parseFloat(el.style.paddingLeft || '0')
            return Math.round(pl / INDENT_STEP)
          },
          renderHTML: attrs => {
            if (!attrs.indent) return {}
            return { style: `padding-left:${attrs.indent * INDENT_STEP}em` }
          }
        }
      }
    }]
  },
  addCommands() {
    return {
      indent: () => ({ commands, state }) => {
        const { from, to } = state.selection
        const types = this.options.types
        let updated = false
        state.doc.nodesBetween(from, to, (node) => {
          if (types.includes(node.type.name)) {
            const cur = node.attrs.indent || 0
            if (cur < this.options.maxIndent) {
              commands.updateAttributes(node.type.name, { indent: cur + 1 })
              updated = true
            }
          }
        })
        return updated
      },
      outdent: () => ({ commands, state }) => {
        const { from, to } = state.selection
        const types = this.options.types
        let updated = false
        state.doc.nodesBetween(from, to, (node) => {
          if (types.includes(node.type.name)) {
            const cur = node.attrs.indent || 0
            if (cur > this.options.minIndent) {
              commands.updateAttributes(node.type.name, { indent: cur - 1 })
              updated = true
            }
          }
        })
        return updated
      }
    }
  },
  addKeyboardShortcuts() {
    return {
      'Tab':       () => this.editor.commands.indent(),
      'Shift-Tab': () => this.editor.commands.outdent()
    }
  }
})
