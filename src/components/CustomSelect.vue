<template>
  <div class="cs-wrap" :style="{ width: width }" ref="wrap">
    <button
      type="button"
      class="cs-trigger"
      :class="{ open: open }"
      :title="title"
      @click.stop="toggle"
    >
      <span class="cs-value">{{ displayLabel }}</span>
      <svg class="cs-arrow" viewBox="0 0 10 6" fill="none">
        <path d="M1 1l4 4 4-4" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </button>

    <teleport to="body">
      <div v-if="open" class="cs-dropdown" :style="dropStyle" @click.stop>
        <div
          v-for="opt in options"
          :key="opt.value"
          class="cs-option"
          :class="{ selected: opt.value === modelValue }"
          :style="opt.style || {}"
          @mousedown.prevent="select(opt)"
        >{{ opt.label }}</div>
      </div>
    </teleport>
  </div>
</template>

<script>
export default {
  name: 'CustomSelect',
  props: {
    modelValue: { type: String, default: '' },
    options:    { type: Array,  default: () => [] },
    placeholder:{ type: String, default: '请选择' },
    title:      { type: String, default: '' },
    width:      { type: String, default: '100px' }
  },
  emits: ['update:modelValue', 'change'],
  data() {
    return { open: false, dropStyle: {} }
  },
  computed: {
    displayLabel() {
      const opt = this.options.find(o => o.value === this.modelValue)
      return opt ? opt.label : (this.modelValue || this.placeholder)
    }
  },
  mounted() {
    this._off = (e) => {
      if (!this.$refs.wrap?.contains(e.target)) this.open = false
    }
    document.addEventListener('mousedown', this._off)
  },
  beforeUnmount() {
    document.removeEventListener('mousedown', this._off)
  },
  methods: {
    toggle() {
      if (this.open) { this.open = false; return }
      const rect = this.$refs.wrap.getBoundingClientRect()
      const spaceBelow = window.innerHeight - rect.bottom
      const listH = Math.min(this.options.length * 28 + 8, 260)
      const top = spaceBelow >= listH
        ? rect.bottom + window.scrollY + 2
        : rect.top + window.scrollY - listH - 2
      this.dropStyle = {
        top:  top + 'px',
        left: rect.left + window.scrollX + 'px',
        minWidth: rect.width + 'px'
      }
      this.open = true
    },
    select(opt) {
      this.open = false
      this.$emit('update:modelValue', opt.value)
      this.$emit('change', opt.value)
    }
  }
}
</script>
