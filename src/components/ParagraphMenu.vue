<template>
  <Teleport to="body">
    <div
      v-if="visible"
      class="we-paragraph-menu"
      :style="{ left: x + 'px', top: y + 'px' }"
      @mousedown.stop
    >
      <button @click="$emit('command', 'copy')">复制</button>
      <button @click="$emit('command', 'delete')">删除</button>
      <div class="we-menu-divider" />
      <div class="we-menu-sub">
        <span>段落类型</span>
        <button v-for="t in typeList" :key="t.value" @click="$emit('change-type', t.value)">{{ t.label }}</button>
      </div>
      <div class="we-menu-divider" />
      <div class="we-menu-sub">
        <span>下方添加</span>
        <button v-for="t in typeList" :key="'add-'+t.value" @click="$emit('add-below', t.value)">{{ t.label }}</button>
      </div>
      <div class="we-menu-divider" />
      <button @click="$emit('command', 'polish')">AI 润色</button>
      <button @click="$emit('command', 'expand')">AI 扩写</button>
      <button @click="$emit('command', 'shrink')">AI 缩写</button>
    </div>
  </Teleport>
</template>

<script>
export default {
  name: 'ParagraphMenu',
  props: {
    visible: Boolean,
    x: Number,
    y: Number,
    typeList: {
      type: Array,
      default: () => [
        { value: 'paragraph', label: '正文' },
        { value: 'primary', label: '一级' },
        { value: 'secondary', label: '二级' }
      ]
    }
  },
  emits: ['command', 'change-type', 'add-below']
}
</script>
