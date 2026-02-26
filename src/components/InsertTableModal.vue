<template>
  <teleport to="body">
    <div
      class="we-insert-table-modal"
      :style="style"
      @click.stop
      @mousedown.stop
      @mouseleave="hoveredRow = 0; hoveredCol = 0"
    >
      <div class="we-insert-table-grid">
        <div
          v-for="cell in gridCells"
          :key="cell.key"
          :class="['we-grid-cell', cell.active ? 'active' : '']"
          @mouseenter="hoveredRow = cell.r + 1; hoveredCol = cell.c + 1"
          @click="handleInsert"
        />
      </div>
      <div class="we-insert-table-label">
        {{ hoveredRow > 0 && hoveredCol > 0 ? `${hoveredRow} × ${hoveredCol}` : '悬停选择行列数' }}
      </div>
    </div>
  </teleport>
</template>

<script>
export default {
  name: 'InsertTableModal',
  props: {
    onInsert:  { type: Function, required: true },
    onClose:   { type: Function, required: true },
    anchorEl:  { type: Object,   default: null }   // 触发按钮的 DOM 元素
  },
  data() {
    return { hoveredRow: 0, hoveredCol: 0, style: {} }
  },
  mounted() {
    this.$nextTick(() => {
      if (this.anchorEl) {
        const rect = this.anchorEl.getBoundingClientRect()
        const modalW = 240
        const left   = Math.min(rect.left + window.scrollX, window.innerWidth - modalW - 8)
        this.style = {
          position: 'fixed',
          top:  (rect.bottom + 4) + 'px',
          left: Math.max(4, left) + 'px',
          zIndex: 9999
        }
      }
    })
  },
  computed: {
    gridCells() {
      const cells = []
      for (let r = 0; r < 10; r++)
        for (let c = 0; c < 10; c++)
          cells.push({ key: `${r}-${c}`, r, c, active: r < this.hoveredRow && c < this.hoveredCol })
      return cells
    }
  },
  methods: {
    handleInsert() {
      if (this.hoveredRow > 0 && this.hoveredCol > 0) {
        this.onInsert(this.hoveredRow, this.hoveredCol)
        this.onClose()
      }
    }
  }
}
</script>
