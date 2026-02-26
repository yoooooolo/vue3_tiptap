<template>
  <node-view-wrapper as="span" class="ri-wrap" :class="{ 'ri-selected': selected }">
    <div class="ri-box" ref="box" :style="boxStyle" @click.stop="selectNode">
      <img
        ref="imgEl"
        :src="node.attrs.src"
        :alt="node.attrs.alt || ''"
        class="ri-img"
        draggable="false"
        @load="onLoad"
      />

      <!-- 4 角 + 4 边 共 8 个 handle -->
      <template v-if="selected">
        <div class="ri-handle ri-nw" @mousedown.prevent.stop="startResize($event, 'nw')" />
        <div class="ri-handle ri-n"  @mousedown.prevent.stop="startResize($event, 'n')"  />
        <div class="ri-handle ri-ne" @mousedown.prevent.stop="startResize($event, 'ne')" />
        <div class="ri-handle ri-e"  @mousedown.prevent.stop="startResize($event, 'e')"  />
        <div class="ri-handle ri-se" @mousedown.prevent.stop="startResize($event, 'se')" />
        <div class="ri-handle ri-s"  @mousedown.prevent.stop="startResize($event, 's')"  />
        <div class="ri-handle ri-sw" @mousedown.prevent.stop="startResize($event, 'sw')" />
        <div class="ri-handle ri-w"  @mousedown.prevent.stop="startResize($event, 'w')"  />

        <!-- 尺寸提示 -->
        <div v-if="resizing" class="ri-size-tip">
          {{ currentW }} × {{ currentH }}
        </div>
      </template>
    </div>
  </node-view-wrapper>
</template>

<script>
import { NodeViewWrapper } from '@tiptap/vue-3'

export default {
  name: 'ResizableImageView',
  components: { NodeViewWrapper },
  props: {
    node:       { type: Object, required: true },
    updateAttributes: { type: Function, required: true },
    selected:   { type: Boolean, default: false },
    editor:     { type: Object, required: true },
    getPos:     { type: Function, required: true },
  },
  data() {
    return {
      resizing: false,
      currentW: 0,
      currentH: 0,
      _startX: 0,
      _startY: 0,
      _startW: 0,
      _startH: 0,
      _dir: '',
      _onMove: null,
      _onUp: null,
    }
  },
  computed: {
    boxStyle() {
      const w = this.node.attrs.width
      const h = this.node.attrs.height
      const style = { display: 'inline-block', position: 'relative', lineHeight: '0' }
      if (w) style.width = typeof w === 'number' ? w + 'px' : w
      else   style.maxWidth = '100%'
      if (h) style.height = typeof h === 'number' ? h + 'px' : h
      return style
    }
  },
  methods: {
    selectNode() {
      const { view } = this.editor
      const pos = this.getPos()
      const sel = view.state.tr.setSelection(
        window.__pm?.NodeSelection?.create(view.state.doc, pos)
        || view.state.selection
      )
      view.dispatch(sel)
    },
    onLoad() {
      if (!this.node.attrs.width) {
        const img = this.$refs.imgEl
        const box = this.$refs.box?.parentElement
        const maxW = box ? box.clientWidth : img.naturalWidth
        const ratio = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1
        const w = Math.round(img.naturalWidth * ratio)
        const h = Math.round(img.naturalHeight * ratio)
        this.updateAttributes({ width: w, height: h })
      }
    },
    startResize(e, dir) {
      this.resizing = true
      this._dir = dir
      this._startX = e.clientX
      this._startY = e.clientY

      const box = this.$refs.box
      this._startW = box.offsetWidth
      this._startH = box.offsetHeight
      this.currentW = this._startW
      this.currentH = this._startH

      this._onMove = (ev) => this.onMove(ev)
      this._onUp   = ()  => this.stopResize()
      window.addEventListener('mousemove', this._onMove)
      window.addEventListener('mouseup',   this._onUp)
      document.body.style.cursor = this.getCursor(dir)
      document.body.style.userSelect = 'none'
    },
    onMove(e) {
      const dx = e.clientX - this._startX
      const dy = e.clientY - this._startY
      const dir = this._dir
      let w = this._startW
      let h = this._startH

      if (dir.includes('e')) w = Math.max(40, this._startW + dx)
      if (dir.includes('w')) w = Math.max(40, this._startW - dx)
      if (dir.includes('s')) h = Math.max(30, this._startH + dy)
      if (dir.includes('n')) h = Math.max(30, this._startH - dy)

      // 仅横向拖动时保持比例
      if ((dir === 'e' || dir === 'w') && this._startW > 0) {
        h = Math.round(w * this._startH / this._startW)
      }
      if ((dir === 'n' || dir === 's') && this._startH > 0) {
        w = Math.round(h * this._startW / this._startH)
      }

      this.currentW = Math.round(w)
      this.currentH = Math.round(h)
      this.updateAttributes({ width: this.currentW, height: this.currentH })
    },
    stopResize() {
      this.resizing = false
      window.removeEventListener('mousemove', this._onMove)
      window.removeEventListener('mouseup',   this._onUp)
      document.body.style.cursor = ''
      document.body.style.userSelect = ''
    },
    getCursor(dir) {
      const map = { n:'n-resize', s:'s-resize', e:'e-resize', w:'w-resize', ne:'ne-resize', nw:'nw-resize', se:'se-resize', sw:'sw-resize' }
      return map[dir] || 'default'
    }
  },
  beforeUnmount() {
    this.stopResize()
  }
}
</script>
