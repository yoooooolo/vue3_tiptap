<template>
  <div class="sg-wrap" ref="wrap">
    <!-- ── 工具栏内横向展示区 ── -->
    <div class="sg-strip">
      <button
        v-for="s in visibleStyles"
        :key="s.id"
        class="sg-pill"
        :class="{ active: isActive(s) }"
        :title="s.label"
        @click="apply(s)"
      >
        <span :style="s.pillStyle">{{ s.label }}</span>
      </button>

      <!-- 左右滚动 + 展开 -->
      <div class="sg-ctrl">
        <button class="sg-ctrl-btn" title="向前" @click="scroll(-1)">
          <svg viewBox="0 0 6 10" fill="none" style="width:6px;height:10px"><path d="M5 1L1 5l4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="sg-ctrl-btn" title="向后" @click="scroll(1)">
          <svg viewBox="0 0 6 10" fill="none" style="width:6px;height:10px"><path d="M1 1l4 4-4 4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
        <button class="sg-ctrl-btn sg-ctrl-expand" :class="{ open: panelOpen }" title="展开全部样式" @click.stop="togglePanel">
          <svg viewBox="0 0 10 7" fill="none" style="width:10px;height:7px"><path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>
    </div>

    <!-- ── 展开面板（teleport 到 body） ── -->
    <teleport to="body">
      <div v-if="panelOpen" class="sg-panel" :style="panelStyle" @click.stop>
        <div class="sg-panel-title">预设样式</div>
        <div class="sg-panel-grid">
          <button
            v-for="s in allStyles"
            :key="s.id"
            class="sg-panel-item"
            :class="{ active: isActive(s) }"
            @mousedown.prevent="applyAndClose(s)"
          >
            <span :style="s.panelStyle">{{ s.label }}</span>
          </button>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script>
export default {
  name: 'StyleGallery',
  props: {
    editor: { type: Object, default: null }
  },
  data() {
    return {
      panelOpen: false,
      panelStyle: {},
      offset: 0,
      visibleCount: 3,
      allStyles: [
        {
          id: 'paragraph',
          label: '正文',
          pillStyle: { fontSize: '12px', color: '#333' },
          panelStyle: { fontSize: '13px', color: '#333' }
        },
        {
          id: 'h1',
          label: '标题 1',
          level: 1,
          pillStyle: { fontSize: '13px', fontWeight: '700', color: '#111' },
          panelStyle: { fontSize: '20px', fontWeight: '700', color: '#111' }
        },
        {
          id: 'h2',
          label: '标题 2',
          level: 2,
          pillStyle: { fontSize: '12px', fontWeight: '700', color: '#222' },
          panelStyle: { fontSize: '16px', fontWeight: '700', color: '#222' }
        },
        {
          id: 'h3',
          label: '标题 3',
          level: 3,
          pillStyle: { fontSize: '12px', fontWeight: '600', color: '#333' },
          panelStyle: { fontSize: '14px', fontWeight: '600', color: '#333' }
        },
        {
          id: 'h4',
          label: '标题 4',
          level: 4,
          pillStyle: { fontSize: '12px', fontWeight: '600', color: '#555' },
          panelStyle: { fontSize: '13px', fontWeight: '600', color: '#555' }
        },
        {
          id: 'h5',
          label: '标题 5',
          level: 5,
          pillStyle: { fontSize: '12px', fontWeight: '500', color: '#555' },
          panelStyle: { fontSize: '12px', fontWeight: '500', color: '#555' }
        },
        {
          id: 'h6',
          label: '标题 6',
          level: 6,
          pillStyle: { fontSize: '12px', color: '#666' },
          panelStyle: { fontSize: '12px', color: '#666', fontStyle: 'italic' }
        },
        {
          id: 'default',
          label: '默认段落字体',
          pillStyle: { fontSize: '12px', color: '#888' },
          panelStyle: { fontSize: '12px', color: '#888' }
        }
      ]
    }
  },
  computed: {
    visibleStyles() {
      const end = this.offset + this.visibleCount
      return this.allStyles.slice(this.offset, end)
    }
  },
  mounted() {
    this._off = (e) => {
      if (!this.$refs.wrap?.contains(e.target)) this.panelOpen = false
    }
    document.addEventListener('mousedown', this._off)
  },
  beforeUnmount() {
    document.removeEventListener('mousedown', this._off)
  },
  methods: {
    isActive(s) {
      if (!this.editor) return false
      if (s.level) return this.editor.isActive('heading', { level: s.level })
      if (s.id === 'paragraph') return !this.editor.isActive('heading')
      return false
    },
    apply(s) {
      if (!this.editor) return
      if (s.level) {
        this.editor.chain().focus().toggleHeading({ level: s.level }).run()
      } else {
        this.editor.chain().focus().setParagraph().run()
      }
    },
    applyAndClose(s) {
      this.apply(s)
      this.panelOpen = false
    },
    scroll(dir) {
      const max = this.allStyles.length - this.visibleCount
      this.offset = Math.max(0, Math.min(max, this.offset + dir))
    },
    togglePanel() {
      if (this.panelOpen) { this.panelOpen = false; return }
      const rect = this.$refs.wrap.getBoundingClientRect()
      this.panelStyle = {
        top:  (rect.bottom + window.scrollY + 4) + 'px',
        left: (rect.left + window.scrollX) + 'px'
      }
      this.panelOpen = true
    }
  }
}
</script>
