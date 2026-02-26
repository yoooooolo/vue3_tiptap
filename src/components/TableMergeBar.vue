<template>
  <!-- 单格拆分徽标 -->
  <button
    v-if="bar.visible && bar.splitOnly"
    class="tc-split-badge"
    :style="{ left: bar.x + 'px', top: bar.y + 'px' }"
    title="拆分合并的单元格"
    @mousedown.prevent
    @click="editor.chain().focus().splitCell().run()"
  >
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
      <rect x="1" y="1" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.4"/>
      <path d="M7 2V12M2 7H12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
    </svg>
  </button>

  <!-- 合并/拆分工具条 -->
  <div
    v-else-if="bar.visible && !bar.splitOnly"
    class="tc-merge-bar"
    :style="{ left: bar.x + 'px', top: bar.y + 'px' }"
    @mousedown.prevent
  >
    <button v-if="bar.canMerge" class="tc-merge-btn" title="合并选中单元格"
      @click="editor.chain().focus().mergeCells().run()">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style="flex-shrink:0">
        <rect x="1" y="1" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
        <rect x="8" y="1" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
        <rect x="1" y="8" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
        <rect x="8" y="8" width="5" height="5" rx="1" stroke="currentColor" stroke-width="1.4"/>
        <path d="M5.5 3.5H8.5M5.5 10.5H8.5M3.5 5.5V8.5M10.5 5.5V8.5" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
      </svg>
      合并单元格
    </button>
    <button v-if="bar.canSplit" class="tc-merge-btn" title="拆分单元格"
      @click="editor.chain().focus().splitCell().run()">
      <svg width="14" height="14" viewBox="0 0 14 14" fill="none" style="flex-shrink:0">
        <rect x="1" y="1" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.4"/>
        <path d="M7 2V12M2 7H12" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/>
      </svg>
      拆分单元格
    </button>
  </div>
</template>

<script>
import { CellSelection } from '@tiptap/pm/tables'

function getCurrentCellEl(editor) {
  try {
    const { $from } = editor.state.selection
    for (let d = $from.depth; d >= 0; d--) {
      const node = $from.node(d)
      if (node.type.name === 'tableCell' || node.type.name === 'tableHeader') {
        return editor.view.nodeDOM($from.before(d))
      }
    }
  } catch { /* ignore */ }
  return null
}

export default {
  name: 'TableMergeBar',
  props: {
    editor:     { type: Object, required: true },
    wrapperRef: { type: Object, default: null }   // 父组件 $refs.wrapperRef
  },
  data() {
    return {
      bar: { visible: false, x: 0, y: 0, canMerge: false, canSplit: false, splitOnly: false }
    }
  },
  mounted() {
    const ed = this.editor
    if (ed) {
      ed.on('selectionUpdate', this.update)
      ed.on('update', this.update)
    }
  },
  beforeUnmount() {
    const ed = this.editor
    if (ed) {
      ed.off('selectionUpdate', this.update)
      ed.off('update', this.update)
    }
  },
  methods: {
    update() {
      const ed = this.editor
      if (!ed) return

      const wrapper   = this.wrapperRef
      const wrapperRect = wrapper?.getBoundingClientRect() ?? { top: 0, left: 0 }
      const { selection } = ed.state

      // ── CellSelection（框选多格）──
      if (selection instanceof CellSelection) {
        const cells = []
        selection.forEachCell((_, pos) => {
          const dom = ed.view.nodeDOM(pos)
          if (dom) cells.push(dom)
        })
        if (!cells.length) { this.bar.visible = false; return }

        const canMerge = ed.can().mergeCells()
        const canSplit = ed.can().splitCell()
        if (!canMerge && !canSplit) { this.bar.visible = false; return }

        const rect = cells[cells.length - 1].getBoundingClientRect()
        this.bar = {
          visible: true,
          x: rect.right  - wrapperRect.left + 8,
          y: rect.top    - wrapperRect.top,
          canMerge, canSplit,
          splitOnly: false
        }
        return
      }

      // ── 普通光标，检查是否在合并格 ──
      const canSplit = ed.can().splitCell()
      if (canSplit) {
        const cellEl = getCurrentCellEl(ed)
        if (cellEl) {
          const rect = cellEl.getBoundingClientRect()
          this.bar = {
            visible: true,
            x: rect.right - wrapperRect.left - 28,
            y: rect.top   - wrapperRect.top  + 4,
            canMerge: false, canSplit: true,
            splitOnly: true
          }
          return
        }
      }

      this.bar.visible = false
    }
  }
}
</script>
