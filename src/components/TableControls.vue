<template>
  <div ref="layerRef" class="tc-layer">
    <div
      v-for="(t, tIdx) in tables"
      :key="tIdx"
      class="tc-overlay"
      :style="{ left: t.left + 'px', top: t.top + 'px', width: t.width + 'px', height: t.height + 'px' }"
    >
      <!-- ── 列头 ── -->
      <div
        v-for="col in t.cols"
        :key="'ch-' + col.index"
        :class="['tc-col-header', (hoveredCol[tIdx] === col.index || (activeColMenu && activeColMenu.tIdx === tIdx && activeColMenu.colIdx === col.index)) ? 'hovered' : '']"
        :style="{ left: col.left + 'px', width: col.width + 'px', top: -COL_HEADER_H + 'px', height: COL_HEADER_H + 'px' }"
        @mouseenter="hoveredCol = { ...hoveredCol, [tIdx]: col.index }"
        @mouseleave="() => { const n = { ...hoveredCol }; delete n[tIdx]; hoveredCol = n }"
        @click.stop="openColMenu(tIdx, col.index)"
      >
        <span class="tc-col-header-dot" />
        <!-- 列菜单 -->
        <div
          v-if="activeColMenu && activeColMenu.tIdx === tIdx && activeColMenu.colIdx === col.index"
          class="tc-menu"
          @mousedown.stop
        >
          <button @mousedown.stop="runCol(t, col.index, 'addColumnBefore')">← 左侧插入列</button>
          <button @mousedown.stop="runCol(t, col.index, 'addColumnAfter')">右侧插入列 →</button>
        </div>
      </div>

      <!-- ── 行头 ── -->
      <div
        v-for="row in t.rows"
        :key="'rh-' + row.index"
        :class="['tc-row-header', (hoveredRow[tIdx] === row.index || (activeRowMenu && activeRowMenu.tIdx === tIdx && activeRowMenu.rowIdx === row.index)) ? 'hovered' : '']"
        :style="{ top: row.top + 'px', height: row.height + 'px', left: -ROW_HEADER_W + 'px', width: ROW_HEADER_W + 'px' }"
        @mouseenter="hoveredRow = { ...hoveredRow, [tIdx]: row.index }"
        @mouseleave="() => { const n = { ...hoveredRow }; delete n[tIdx]; hoveredRow = n }"
        @click.stop="openRowMenu(tIdx, row.index)"
      >
        <span class="tc-row-header-dot" />
        <!-- 行菜单 -->
        <div
          v-if="activeRowMenu && activeRowMenu.tIdx === tIdx && activeRowMenu.rowIdx === row.index"
          class="tc-menu tc-menu-row"
          @mousedown.stop
        >
          <button @mousedown.stop="runRow(t, row.index, 'addRowBefore')">↑ 上方插入行</button>
          <button @mousedown.stop="runRow(t, row.index, 'addRowAfter')">↓ 下方插入行</button>
        </div>
      </div>

      <!-- ── 列间插入线 ── -->
      <div
        v-for="gap in t.colGaps"
        :key="'cg-' + gap.index"
        class="tc-col-gap"
        :style="{ left: (gap.pos - 1) + 'px', top: 0, height: t.height + 'px' }"
        @click.stop="runCol(t, gap.index, 'addColumnAfter')"
      >
        <div class="tc-gap-line" />
        <button class="tc-gap-btn" title="插入列">+</button>
      </div>

      <!-- ── 行间插入线 ── -->
      <div
        v-for="gap in t.rowGaps"
        :key="'rg-' + gap.index"
        class="tc-row-gap"
        :style="{ top: (gap.pos - 1) + 'px', left: 0, width: t.width + 'px' }"
        @click.stop="runRow(t, gap.index, 'addRowAfter')"
      >
        <div class="tc-gap-line" />
        <button class="tc-gap-btn" title="插入行">+</button>
      </div>

      <!-- ── 右侧末尾加列 ── -->
      <div
        class="tc-add-col"
        :style="{ left: t.width + 'px', top: 0, height: t.height + 'px' }"
        @click.stop="runCol(t, t.cols.length - 1, 'addColumnAfter')"
      >
        <button class="tc-add-btn" title="添加列">+</button>
      </div>

      <!-- ── 底部末尾加行 ── -->
      <div
        class="tc-add-row"
        :style="{ top: t.height + 'px', left: 0, width: t.width + 'px' }"
        @click.stop="runRow(t, t.rows.length - 1, 'addRowAfter')"
      >
        <button class="tc-add-btn" title="添加行">+</button>
      </div>

      <!-- ── 右上角删除表格 ── -->
      <button
        class="tc-delete-table"
        title="删除表格"
        @mousedown.stop
        @click.stop="runDeleteTable(t)"
      >✕</button>
    </div>
  </div>
</template>

<script>
import { CellSelection, TableMap } from '@tiptap/pm/tables'

const COL_HEADER_H = 16
const ROW_HEADER_W = 16

function getEditorDom(editor) {
  try {
    if (editor.isDestroyed) return null
    return editor.view?.dom ?? null
  } catch { return null }
}

function parseTableLayout(tableEl, layerRect) {
  const tableRect = tableEl.getBoundingClientRect()
  const top  = tableRect.top  - layerRect.top
  const left = tableRect.left - layerRect.left

  const cols = []
  const colGaps = []
  const firstRow = tableEl.querySelector('tr')
  if (firstRow) {
    const cells = Array.from(firstRow.querySelectorAll('th, td'))
    cells.forEach((cell, i) => {
      const r = cell.getBoundingClientRect()
      const cellLeft = r.left - tableRect.left
      cols.push({ left: cellLeft, width: r.width, index: i })
      if (i < cells.length - 1) colGaps.push({ pos: cellLeft + r.width, index: i })
    })
  }

  const rows = []
  const rowGaps = []
  Array.from(tableEl.querySelectorAll('tr')).forEach((row, i) => {
    const r = row.getBoundingClientRect()
    const rowTop = r.top - tableRect.top
    rows.push({ top: rowTop, height: r.height, index: i })
    if (i < tableEl.querySelectorAll('tr').length - 1)
      rowGaps.push({ pos: rowTop + r.height, index: i })
  })

  return { tableEl, top, left, width: tableRect.width, height: tableRect.height, cols, rows, colGaps, rowGaps }
}

function focusCell(editor, tableEl, rowIdx, colIdx) {
  try {
    const rows  = tableEl.querySelectorAll('tr')
    const row   = rows[Math.min(rowIdx, rows.length - 1)]
    if (!row) return
    const cells = row.querySelectorAll('th, td')
    const cell  = cells[Math.min(colIdx, cells.length - 1)]
    if (!cell) return
    const pos = editor.view.posAtDOM(cell, 0)
    editor.chain().setTextSelection(pos + 1).run()
  } catch { /* ignore */ }
}

export default {
  name: 'TableControls',
  props: {
    editor: { type: Object, required: true }
  },
  data() {
    return {
      tables: [],
      hoveredCol: {},
      hoveredRow: {},
      activeColMenu: null,
      activeRowMenu: null,
      COL_HEADER_H,
      ROW_HEADER_W,
      _resizeOb: null,
      _timer: null
    }
  },
  mounted() {
    this._bindEditor()
    document.addEventListener('mousedown', this.closeMenus)
  },
  beforeUnmount() {
    this._unbindEditor()
    document.removeEventListener('mousedown', this.closeMenus)
    this._resizeOb?.disconnect()
    clearTimeout(this._timer)
  },
  watch: {
    editor(newEd, oldEd) {
      this._unbindEditor(oldEd)
      this._bindEditor()
    }
  },
  methods: {
    _bindEditor() {
      const ed = this.editor
      if (!ed) return
      ed.on('update',          this.updatePositions)
      ed.on('selectionUpdate', this.updatePositions)
      ed.on('focus',           this.updatePositions)
      ed.on('blur',            this.updatePositions)
      this._timer = setTimeout(() => {
        this.updatePositions()
        const dom = getEditorDom(ed)
        if (dom) {
          this._resizeOb = new ResizeObserver(this.updatePositions)
          this._resizeOb.observe(dom)
        }
      }, 100)
    },
    _unbindEditor(ed) {
      const target = ed || this.editor
      if (!target) return
      target.off('update',          this.updatePositions)
      target.off('selectionUpdate', this.updatePositions)
      target.off('focus',           this.updatePositions)
      target.off('blur',            this.updatePositions)
    },

    updatePositions() {
      const edDom = getEditorDom(this.editor)
      if (!edDom || !this.$refs.layerRef) return
      const layerRect = this.$refs.layerRef.getBoundingClientRect()
      this.tables = Array.from(edDom.querySelectorAll('table'))
        .map(el => parseTableLayout(el, layerRect))
    },

    closeMenus() {
      this.activeColMenu = null
      this.activeRowMenu = null
    },

    openColMenu(tIdx, colIdx) {
      this.activeColMenu = { tIdx, colIdx }
      this.activeRowMenu = null
    },
    openRowMenu(tIdx, rowIdx) {
      this.activeRowMenu = { tIdx, rowIdx }
      this.activeColMenu = null
    },

    _run(tableEl, rowIdx, colIdx, action) {
      focusCell(this.editor, tableEl, rowIdx, colIdx)
      setTimeout(() => {
        action()
        setTimeout(this.updatePositions, 50)
      }, 10)
      this.closeMenus()
    },

    // ── 查找 tableEl 对应的文档位置 ────────────────────────────
    _getTablePos(tableEl) {
      const { state, view } = this.editor
      let found = null
      state.doc.descendants((node, pos) => {
        if (found !== null) return false
        if (node.type.name === 'table') {
          try {
            if (view.nodeDOM(pos) === tableEl) { found = pos; return false }
          } catch { /* ignore */ }
        }
      })
      return found
    },

    // ── 选中整列并合并 ───────────────────────────────────────
    _selectColAndMerge(tableEl, colIdx) {
      const { state, view } = this.editor
      const tablePos = this._getTablePos(tableEl)
      if (tablePos === null) return
      const tableNode = state.doc.nodeAt(tablePos)
      if (!tableNode) return
      const tableStart = tablePos + 1  // 表格内容起始位置
      const map = TableMap.get(tableNode)
      const cells = map.cellsInRect({ left: colIdx, right: colIdx + 1, top: 0, bottom: map.height })
      if (cells.length < 2) return
      const $first = state.doc.resolve(tableStart + cells[0])
      const $last  = state.doc.resolve(tableStart + cells[cells.length - 1])
      view.dispatch(state.tr.setSelection(CellSelection.colSelection($first, $last)))
      this.closeMenus()
      setTimeout(() => {
        this.editor.chain().focus().mergeCells().run()
        setTimeout(this.updatePositions, 50)
      }, 10)
    },

    // ── 选中整行并合并 ───────────────────────────────────────
    _selectRowAndMerge(tableEl, rowIdx) {
      const { state, view } = this.editor
      const tablePos = this._getTablePos(tableEl)
      if (tablePos === null) return
      const tableNode = state.doc.nodeAt(tablePos)
      if (!tableNode) return
      const tableStart = tablePos + 1
      const map = TableMap.get(tableNode)
      const cells = map.cellsInRect({ left: 0, right: map.width, top: rowIdx, bottom: rowIdx + 1 })
      if (cells.length < 2) return
      const $first = state.doc.resolve(tableStart + cells[0])
      const $last  = state.doc.resolve(tableStart + cells[cells.length - 1])
      view.dispatch(state.tr.setSelection(CellSelection.rowSelection($first, $last)))
      this.closeMenus()
      setTimeout(() => {
        this.editor.chain().focus().mergeCells().run()
        setTimeout(this.updatePositions, 50)
      }, 10)
    },

    runCol(t, colIdx, cmd) {
      if (cmd === 'mergeCols') { this._selectColAndMerge(t.tableEl, colIdx); return }
      this._run(t.tableEl, 0, colIdx, () => {
        const chain = this.editor.chain().focus()
        if (cmd === 'addColumnBefore') chain.addColumnBefore().run()
        else if (cmd === 'addColumnAfter') chain.addColumnAfter().run()
        else if (cmd === 'deleteColumn') chain.deleteColumn().run()
      })
    },

    runRow(t, rowIdx, cmd) {
      if (cmd === 'mergeRows') { this._selectRowAndMerge(t.tableEl, rowIdx); return }
      this._run(t.tableEl, rowIdx, 0, () => {
        const chain = this.editor.chain().focus()
        if (cmd === 'addRowBefore') chain.addRowBefore().run()
        else if (cmd === 'addRowAfter') chain.addRowAfter().run()
        else if (cmd === 'deleteRow') chain.deleteRow().run()
      })
    },

    runDeleteTable(t) {
      this._run(t.tableEl, 0, 0, () => {
        this.editor.chain().focus().deleteTable().run()
      })
    }
  }
}
</script>
