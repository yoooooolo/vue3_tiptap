<template>
  <div class="we-outline">
    <div class="we-outline-title">大纲</div>
    <p v-if="!headings.length" class="we-outline-empty">暂无标题</p>
    <ul v-else class="we-outline-list">
      <li
        v-for="(h, i) in headings"
        :key="i"
        :class="['we-outline-item', `we-outline-h${h.level}`, activeIndex === i ? 'active' : '']"
        :title="h.text"
        @click="scrollTo(h)"
      >
        <span class="we-outline-dot" />
        <span class="we-outline-text">{{ h.text }}</span>
      </li>
    </ul>
  </div>
</template>

<script>
export default {
  name: 'Outline',
  props: {
    editor: { type: Object, default: null }
  },
  data() {
    return {
      headings: [],
      activeIndex: -1,
      _updateOff: null
    }
  },
  watch: {
    editor: {
      immediate: true,
      handler(ed) {
        if (!ed) return
        this.parseHeadings()
        ed.on('update', this.parseHeadings)
        ed.on('selectionUpdate', this.updateActive)
        this._updateOff = () => {
          ed.off('update', this.parseHeadings)
          ed.off('selectionUpdate', this.updateActive)
        }
      }
    }
  },
  beforeUnmount() {
    this._updateOff?.()
  },
  methods: {
    parseHeadings() {
      if (!this.editor) return
      const result = []
      this.editor.state.doc.descendants((node, pos) => {
        if (node.type.name === 'heading') {
          result.push({
            level: node.attrs.level,
            text: node.textContent,
            pos
          })
        }
      })
      this.headings = result
    },
    updateActive() {
      if (!this.editor) return
      const { from } = this.editor.state.selection
      let idx = -1
      for (let i = this.headings.length - 1; i >= 0; i--) {
        if (from >= this.headings[i].pos) { idx = i; break }
      }
      this.activeIndex = idx
    },
    scrollTo(h) {
      if (!this.editor) return
      // 将光标移到该标题
      this.editor.chain().focus().setTextSelection(h.pos + 1).run()
      // 滚动到对应 DOM
      try {
        const dom = this.editor.view.domAtPos(h.pos + 1)
        let node = dom.node
        if (node.nodeType === 3) node = node.parentElement
        node?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      } catch { /* ignore */ }
    }
  }
}
</script>
