<template>
  <div class="we-search-panel" @click.stop @keydown.stop>
    <div class="we-search-header">
      <span class="we-search-title">搜索与替换</span>
      <button class="we-search-close" @click="$emit('close')">✕</button>
    </div>

    <div class="we-search-body">
      <!-- 搜索行 -->
      <div class="we-search-row">
        <input
          ref="searchInput"
          v-model="searchText"
          class="we-search-input"
          placeholder="查找内容…"
          @input="doSearch"
          @keydown.enter.prevent="findNext"
        />
        <span v-if="searchText" class="we-search-count">
          {{ matchCount > 0 ? `${currentIdx + 1} / ${matchCount}` : '无结果' }}
        </span>
      </div>

      <!-- 替换行 -->
      <div class="we-search-row">
        <input
          v-model="replaceText"
          class="we-search-input"
          placeholder="替换为…"
          @keydown.enter.prevent="replaceOne"
        />
      </div>

      <!-- 操作按钮 -->
      <div class="we-search-actions">
        <button class="we-search-btn" :disabled="matchCount === 0" @click="findPrev">↑ 上一个</button>
        <button class="we-search-btn" :disabled="matchCount === 0" @click="findNext">↓ 下一个</button>
        <button class="we-search-btn" :disabled="matchCount === 0" @click="replaceOne">替换</button>
        <button class="we-search-btn we-search-btn-primary" :disabled="matchCount === 0" @click="replaceAll">全部替换</button>
      </div>

      <!-- 选项 -->
      <div class="we-search-options">
        <label><input type="checkbox" v-model="caseSensitive" @change="doSearch" /> 区分大小写</label>
        <label><input type="checkbox" v-model="wholeWord"     @change="doSearch" /> 全字匹配</label>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'SearchReplace',
  props: {
    editor: { type: Object, required: true }
  },
  emits: ['close'],
  data() {
    return {
      searchText: '',
      replaceText: '',
      caseSensitive: false,
      wholeWord: false,
      matches: [],      // [{from, to}]
      currentIdx: -1
    }
  },
  computed: {
    matchCount() { return this.matches.length }
  },
  mounted() {
    this.$nextTick(() => this.$refs.searchInput?.focus())
  },
  beforeUnmount() {
    this._clearHighlights()
  },
  methods: {
    // ── 搜索 ────────────────────────────────────────────────────
    doSearch() {
      this._clearHighlights()
      this.matches = []
      this.currentIdx = -1
      const kw = this.searchText
      if (!kw || !this.editor) return

      const { doc } = this.editor.state
      let flags = this.caseSensitive ? 'g' : 'gi'
      let pattern = this.wholeWord ? `\\b${this._escapeReg(kw)}\\b` : this._escapeReg(kw)
      let re
      try { re = new RegExp(pattern, flags) } catch { return }

      doc.descendants((node, pos) => {
        if (!node.isText) return
        const text = node.text || ''
        let m
        while ((m = re.exec(text)) !== null) {
          this.matches.push({ from: pos + m.index, to: pos + m.index + m[0].length })
        }
      })

      if (this.matches.length > 0) {
        this.currentIdx = 0
        this._scrollTo(this.currentIdx)
      }
      this._applyHighlights()
    },

    findNext() {
      if (!this.matchCount) return
      this.currentIdx = (this.currentIdx + 1) % this.matchCount
      this._scrollTo(this.currentIdx)
    },

    findPrev() {
      if (!this.matchCount) return
      this.currentIdx = (this.currentIdx - 1 + this.matchCount) % this.matchCount
      this._scrollTo(this.currentIdx)
    },

    replaceOne() {
      if (!this.matchCount || this.currentIdx < 0) return
      const { from, to } = this.matches[this.currentIdx]
      this.editor.chain().focus()
        .insertContentAt({ from, to }, this.replaceText)
        .run()
      // 重新搜索
      this.$nextTick(() => this.doSearch())
    },

    replaceAll() {
      if (!this.matchCount) return
      // 从后往前替换，避免位移
      const sorted = [...this.matches].sort((a, b) => b.from - a.from)
      sorted.forEach(({ from, to }) => {
        this.editor.chain().insertContentAt({ from, to }, this.replaceText).run()
      })
      this.$nextTick(() => this.doSearch())
    },

    // ── 高亮选区定位 ────────────────────────────────────────────
    _scrollTo(idx) {
      const m = this.matches[idx]
      if (!m) return
      this.editor.chain().focus().setTextSelection({ from: m.from, to: m.to }).run()
      try {
        const dom = this.editor.view.domAtPos(m.from)
        const el = dom.node.nodeType === 3 ? dom.node.parentElement : dom.node
        el?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
      } catch { /* ignore */ }
    },

    _applyHighlights() {
      // 把当前匹配用选区高亮（已通过 _scrollTo 设置了 selection）
    },

    _clearHighlights() {
      // 清除搜索高亮装饰（此处简化：取消选区即可）
    },

    _escapeReg(s) {
      return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    }
  }
}
</script>
