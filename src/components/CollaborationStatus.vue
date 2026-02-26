<template>
  <div class="collab-status-bar">
    <!-- 用户身份 -->
    <div class="collab-user-area">
      <div class="collab-color-picker">
        <div class="collab-user-avatar" :style="{ background: user.color }" title="悬停换颜色">
          {{ user.name.slice(0, 1) }}
        </div>
        <div class="collab-color-palette">
          <button
            v-for="c in COLORS" :key="c"
            class="collab-color-dot"
            :class="{ active: c === user.color }"
            :style="{ background: c }"
            @click="$emit('user-change', user.name, c)"
          />
        </div>
      </div>
      <span v-if="!editing" class="collab-user-name" @click="startEdit" title="点击修改昵称">
        {{ user.name }}<span class="collab-edit-icon">✎</span>
      </span>
      <input
        v-else
        ref="nameInput"
        class="collab-name-input"
        v-model="nameValue"
        maxlength="20"
        @blur="commitName"
        @keydown.enter="commitName"
        @keydown.esc="editing = false"
      />
    </div>

    <!-- 连接状态 -->
    <div class="collab-status-left">
      <span class="collab-status-dot" :style="{ background: dotColor }" />
      <span class="collab-status-label" :style="{ color: dotColor }">{{ statusText }}</span>
      <template v-if="unsyncedChanges > 0">
        <span class="collab-status-sep">·</span>
        <span class="collab-status-unsynced">{{ unsyncedChanges }} 条未同步</span>
      </template>
    </div>

    <!-- 连接控制 -->
    <div class="collab-status-actions">
      <button class="collab-btn collab-btn-danger"
        :disabled="socketStatus === 'disconnected'"
        @click="wsProvider.disconnect()">断开</button>
      <button class="collab-btn collab-btn-success"
        :disabled="socketStatus === 'connected'"
        @click="wsProvider.connect()">连接</button>
    </div>
  </div>
</template>

<script>
const COLORS = ['#958DF1','#F98181','#FBBC88','#70CFF8','#94FADB','#B9F18D','#F9A8D4']

export default {
  name: 'CollaborationStatus',
  props: {
    provider: { type: Object, required: true },
    user:     { type: Object, required: true }  // { name, color }
  },
  emits: ['user-change'],
  data() {
    return {
      COLORS,
      socketStatus: 'connecting',
      unsyncedChanges: 0,
      editing: false,
      nameValue: this.user.name,
      _statusHandler: null,
      _unsyncedHandler: null,
    }
  },
  computed: {
    wsProvider() { return this.provider?.configuration?.websocketProvider },
    dotColor() {
      return { connected: '#16a34a', connecting: '#d97706', disconnected: '#dc2626' }[this.socketStatus] ?? '#9ca3af'
    },
    statusText() {
      return { connected: '已连接', connecting: '连接中', disconnected: '已断开' }[this.socketStatus] ?? this.socketStatus
    }
  },
  mounted() {
    const ws = this.wsProvider
    if (!ws) return
    this.socketStatus = ws.status ?? 'connecting'
    this._statusHandler = ({ status }) => { this.socketStatus = status }
    this._unsyncedHandler = ({ number }) => { this.unsyncedChanges = number }
    ws.on('status', this._statusHandler)
    this.provider.on('unsyncedChanges', this._unsyncedHandler)
  },
  beforeUnmount() {
    const ws = this.wsProvider
    if (ws && this._statusHandler) ws.off('status', this._statusHandler)
    if (this.provider && this._unsyncedHandler) this.provider.off('unsyncedChanges', this._unsyncedHandler)
  },
  methods: {
    startEdit() {
      this.nameValue = this.user.name
      this.editing = true
      this.$nextTick(() => this.$refs.nameInput?.focus())
    },
    commitName() {
      const name = this.nameValue.trim() || this.user.name
      this.$emit('user-change', name)
      this.editing = false
    }
  }
}
</script>
