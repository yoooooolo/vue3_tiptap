import { Extension } from '@tiptap/core'
import { Plugin, PluginKey } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'

export const tableControlsPluginKey = new PluginKey('tableControls')

/**
 * 表格控制插件：给每个表格节点打上 class + data-table-pos，
 * 供 TableControls 组件定位使用。
 */
export const TableControlsExtension = Extension.create({
  name: 'tableControls',

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key: tableControlsPluginKey,
        props: {
          decorations(state) {
            const { doc, schema } = state
            if (!schema.nodes.table) return DecorationSet.empty
            const decorations = []
            doc.descendants((node, pos) => {
              if (node.type !== schema.nodes.table) return
              decorations.push(
                Decoration.node(pos, pos + node.nodeSize, {
                  class: 'table-with-controls',
                  'data-table-pos': String(pos)
                })
              )
            })
            return DecorationSet.create(doc, decorations)
          }
        }
      })
    ]
  }
})
