<template>
  <Teleport to="body">
    <Transition name="we-bubble">
      <div
        v-if="visible && traceInfo"
        class="trace-bubble-wrapper"
        :style="bubbleStyle"
        @mousedown.stop
        @click.stop
      >
        <!-- 有来源 -->
        <div
          v-if="sources.length"
          class="summary-list"
        >
          <div class="custom-collapse">
            <div
              v-for="(item, index) in sources"
              :key="item.id || index"
              class="custom-collapse-item"
            >
              <!-- 折叠头 -->
              <div
                class="custom-collapse-header"
                :class="{ 'is-active': activeId === (item.id || String(index)) }"
                @click="handleToggle(item, index)"
              >
                <div class="collapse-title-wrapper">
                  <div class="collapse-number">{{ index + 1 }}</div>
                  <div
                    class="collapse-title"
                    :title="item.title || item.content || ''"
                  >
                    {{ item.title || item.content || '未命名来源' }}
                  </div>
                </div>
                <svg
                  class="custom-collapse-arrow"
                  :class="{ 'is-active': activeId === (item.id || String(index)) }"
                  viewBox="0 0 12 12" fill="none"
                >
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </div>

              <!-- 折叠内容 -->
              <Transition name="collapse-content">
                <div
                  v-show="activeId === (item.id || String(index))"
                  class="custom-collapse-content"
                >
                  <div class="content">{{ item.content || item.text }}</div>
                </div>
              </Transition>
            </div>
          </div>
        </div>

        <!-- 无来源 -->
        <div v-else class="summary-list-empty">
          <svg class="empty-icon" viewBox="0 0 64 64" fill="none">
            <circle cx="32" cy="32" r="24" stroke="currentColor" stroke-width="2" stroke-dasharray="4 4" opacity="0.3"/>
            <path d="M32 20V32L40 40" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity="0.5"/>
          </svg>
          <p class="empty-text">暂无溯源信息</p>
        </div>

      </div>
    </Transition>
  </Teleport>
</template>

<script>
export default {
  name: 'TraceBubbleMenu',
  props: {
    visible:   { type: Boolean, default: false },
    x:         { type: Number,  default: 0 },
    y:         { type: Number,  default: 0 },
    traceInfo: { type: Object,  default: null }
  },
  emits: ['close', 'source-click'],
  data() {
    return { activeId: null }
  },
  computed: {
    sources() {
      if (!this.traceInfo) return []
      return this.traceInfo.materialTraceDtoList || this.traceInfo.sources || []
    },
    bubbleStyle() {
      const w = 380
      const left = Math.max(8, Math.min(this.x - w / 2, window.innerWidth - w - 8))
      return {
        position: 'fixed',
        left: left + 'px',
        top: this.y + 'px',
        width: w + 'px',
        transform: 'translateY(calc(-100% - 12px))',
        zIndex: 9999
      }
    }
  },
  watch: {
    traceInfo: {
      immediate: true,
      handler(val) {
        // 默认展开第一项
        const list = val?.materialTraceDtoList || val?.sources || []
        this.activeId = list.length ? (list[0].id || '0') : null
      }
    }
  },
  methods: {
    handleToggle(item, index) {
      const id = item.id || String(index)
      this.activeId = this.activeId === id ? null : id
      // 向父组件传递点击的来源数据
      this.$emit('source-click', {
        sourceId:     item.id,
        code:         item.code,
        title:        item.title,
        content:      item.content || item.text,
        traceId:      this.traceInfo?.id,
        traceContent: this.traceInfo?.content
      })
    }
  }
}
</script>
