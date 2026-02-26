<template>
  <div class="we-editor-layout">

    <!-- 协作状态栏 -->
    <CollaborationStatus
      v-if="collabOptions && collabProvider"
      :provider="collabProvider"
      :user="collabUser"
      @user-change="handleCollabUserChange"
    />

    <!-- 悬浮工具栏 -->
    <div v-if="showToolbar" class="we-toolbar-float-wrap">
      <Toolbar :editor="editor" :show-search="showSearch" :toolbar-config="toolbarConfig" @toggle-search="showSearch = !showSearch" />
      <SearchReplace v-if="showSearch" :editor="editor" @close="showSearch = false" />
    </div>

    <!-- 内容区（大纲 + 编辑器） -->
    <div class="we-body-row">
      <!-- 大纲侧栏（可折叠） -->
      <div v-if="showOutline" :class="['we-outline-sidebar-wrap', outlineOpen ? 'open' : 'closed']">
        <!-- 折叠触发器 -->
        <button class="we-outline-toggle" :title="outlineOpen ? '收起大纲' : '展开大纲'" @click="outlineOpen = !outlineOpen">
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path v-if="!outlineOpen" d="M3 2h8M3 5h5M3 8h8M3 11h5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>
            <path v-else d="M9 3L5 7l4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </button>
        <!-- 大纲内容 -->
        <div class="we-outline-content">
          <Outline :editor="editor" />
        </div>
      </div>

      <!-- 主编辑区 -->
      <div class="we-editor-container">

        <!-- 编辑区域 -->
        <div
          class="we-editor-wrapper"
          ref="wrapperRef"
          @dragover.prevent="onWrapperDragOver"
          @dragleave="onWrapperDragLeave"
          @drop.prevent="onWrapperDrop"
        >
          <editor-content :editor="editor" class="we-editor-content" />

          <!-- 表格行列控制层 -->
          <TableControls v-if="editor" :editor="editor" />
          <!-- 合并/拆分工具条 -->
          <TableMergeBar v-if="editor" :editor="editor" :wrapper-ref="$refs.wrapperRef" />

          <!-- 拖拽放置指示线 -->
          <div
            v-if="dropIndicator.visible"
            class="we-drop-indicator"
            :style="{ top: dropIndicator.y + 'px' }"
          />

          <!-- 段落拖拽把手 -->
          <div
            v-if="editor && paragraphHandleStyle"
            class="we-drag-handle"
            :class="{ dragging: isDraggingHandle }"
            :style="paragraphHandleStyle"
            draggable="true"
            @mousedown.stop
            @click.stop="handleParagraphMenuClick"
            @dragstart="onHandleDragStart"
            @dragend="onHandleDragEnd"
            title="拖拽排序 · 点击操作"
          >⠿</div>
        </div>

        <!-- 底部状态栏 -->
        <div v-if="bottomBarConfig && bottomBarConfig.show" class="we-bottom-bar">
          <span v-if="bottomBarConfig.wordCount" class="we-word-count">字数：{{ wordCount }}</span>
          <span class="we-bottom-sep" />
          <span class="we-bottom-hint">{{ statusHint }}</span>
        </div>

        <!-- Toast 消息 -->
        <Transition name="we-toast">
          <div v-if="toastMsg" :class="['we-toast', `we-toast-${toastType}`]">{{ toastMsg }}</div>
        </Transition>
      </div>
    </div><!-- /.we-body-row -->

    <!-- 段落菜单 -->
    <ParagraphMenu
      :visible="paragraphMenuVisible"
      :x="paragraphMenuX"
      :y="paragraphMenuY"
      :type-list="paragraphTypeList"
      @command="handleMenuCommand"
      @change-type="handleChangeParagraphType"
      @add-below="handleAddParagraphBelow"
    />

    <!-- 溯源气泡 -->
    <TraceBubbleMenu
      :visible="traceBubbleVisible"
      :x="traceBubbleX"
      :y="traceBubbleY"
      :trace-info="selectedTraceInfo"
      @source-click="$emit('source-click', $event)"
      @close="traceBubbleVisible = false"
    />
  </div>
</template>

<script>
import { useEditor, EditorContent } from '@tiptap/vue-3'
import StarterKit from '@tiptap/starter-kit'
import Table from '@tiptap/extension-table'
import TableRow from '@tiptap/extension-table-row'
import TableHeader from '@tiptap/extension-table-header'
import TableCell from '@tiptap/extension-table-cell'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Underline from '@tiptap/extension-underline'
import { ResizableImage } from './extensions/resizableImage.js'
import { SourceTrace } from './extensions/sourceTrace.js'
import { ColoredHighlight, applyEntityHighlights, applyKeywordHighlights } from './extensions/coloredHighlight.js'
import { TableControlsExtension } from './extensions/TableControlsExtension.js'
import TextStyle from '@tiptap/extension-text-style'
import { FontFamily } from './extensions/fontFamily.js'
import { FontSize }   from './extensions/fontSize.js'
import { LineHeight } from './extensions/lineHeight.js'
import { Indent }     from './extensions/indent.js'
import Collaboration from '@tiptap/extension-collaboration'
import CollaborationCursor from '@tiptap/extension-collaboration-cursor'
import { HocuspocusProvider, HocuspocusProviderWebsocket } from '@hocuspocus/provider'
import Toolbar from './components/Toolbar.vue'
import Outline from './components/Outline.vue'
import ParagraphMenu from './components/ParagraphMenu.vue'
import TraceBubbleMenu from './components/TraceBubbleMenu.vue'
import TableControls from './components/TableControls.vue'
import TableMergeBar from './components/TableMergeBar.vue'
import SearchReplace from './components/SearchReplace.vue'
import CollaborationStatus from './components/CollaborationStatus.vue'
import './editor.css'

const COLLAB_COLORS = ['#958DF1','#F98181','#FBBC88','#70CFF8','#94FADB','#B9F18D','#F9A8D4']
const ADJECTIVES = ['快乐的','聪明的','勤劳的','活泼的','冷静的','勇敢的','温柔的']
const ANIMALS    = ['熊猫','狐狸','老虎','企鹅','猫咪','兔子','海豚']
function randItem(arr) { return arr[Math.floor(Math.random() * arr.length)] }
function loadCollabUser() {
  try {
    const raw = localStorage.getItem('collab-user')
    if (raw) { const p = JSON.parse(raw); if (p.name && p.color) return p }
  } catch {}
  const u = { name: `${randItem(ADJECTIVES)}${randItem(ANIMALS)}`, color: randItem(COLLAB_COLORS) }
  localStorage.setItem('collab-user', JSON.stringify(u))
  return u
}

export default {
  name: 'WordEditorComponent',
  components: { EditorContent, Toolbar, Outline, ParagraphMenu, TraceBubbleMenu, TableControls, TableMergeBar, SearchReplace, CollaborationStatus },

  props: {
    showToolbar:     { type: Boolean, default: true },
    showOutline:     { type: Boolean, default: true },
    toolbarConfig:   { type: Object,  default: () => ({}) },
    bottomBarConfig: { type: Object,  default: () => ({ show: true, wordCount: true }) },
    traceData:       { type: Object,  default: () => ({}) },
    initialContent:  { type: String,  default: '' },
    entityData:      { type: Array,   default: () => [] },
    keywordList:     { type: Array,   default: () => [] },
    paragraphTypeList: {
      type: Array,
      default: () => [
        { value: 'paragraph', label: '正文' },
        { value: 'primary',   label: '一级标题' },
        { value: 'secondary', label: '二级标题' }
      ]
    },
    /**
     * 协作配置（不传则禁用协作）
     * { wsUrl: 'ws://localhost:8000', documentName: 'doc-1' }
     */
    collabOptions: { type: Object, default: null }
  },

  emits: ['focus', 'selection-change', 'document-change', 'keyword-click', 'entity-click', 'trace-click', 'source-click'],

  setup(props, { emit }) {
    // 协作 provider 在此创建，以便同步传给扩展
    let collabSocket = null
    let collabProvider = null
    const collabExtensions = []

    if (props.collabOptions) {
      const initUser = loadCollabUser()
      collabSocket = new HocuspocusProviderWebsocket({ url: props.collabOptions.wsUrl })
      collabProvider = new HocuspocusProvider({
        websocketProvider: collabSocket,
        name: props.collabOptions.documentName || 'default',
      })
      collabProvider.attach()
      collabProvider.awareness?.setLocalStateField('user', initUser)
      collabExtensions.push(
        Collaboration.configure({ document: collabProvider.document }),
        CollaborationCursor.configure({ provider: collabProvider, user: initUser })
      )
    }

    const editor = useEditor({
      extensions: [
        StarterKit.configure({ history: props.collabOptions ? false : undefined }),
        Table.configure({ resizable: true }),
        TableRow, TableHeader, TableCell,
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Highlight, Underline, ResizableImage,
        TextStyle,
        FontFamily, FontSize, LineHeight, Indent,
        SourceTrace,
        ColoredHighlight,
        TableControlsExtension,
        ...collabExtensions
      ],
      content: props.collabOptions ? undefined : (props.initialContent || '<p></p>'),
      onUpdate: ({ editor: e }) => {
        emit('document-change', { oldContent: null, newContent: e.getHTML(), editor: e })
      }
    })
    return { editor, collabSocket, collabProvider }
  },

  data() {
    return {
      outlineOpen: false,
      paragraphHandleStyle: null,
      currentParagraphPos: 0,
      isDraggingHandle: false,
      dropIndicator: { visible: false, y: 0 },
      _dragSrcPos: null,
      _dropTargetPos: null,
      paragraphMenuVisible: false,
      paragraphMenuX: 0,
      paragraphMenuY: 0,
      selectedTraceInfo: null,
      traceActiveNames: [],
      traceBubbleVisible: false,
      traceBubbleX: 0,
      traceBubbleY: 0,
      showSearch: false,
      wordCount: 0,
      statusHint: '就绪',
      toastMsg: '',
      toastType: 'info',
      _traceTimer: null,
      _kwTimer: null,
      _entityTimer: null,
      collabUser: loadCollabUser(),
    }
  },

  watch: {
    traceData:  { handler() { this.scheduleApplyTraceMarks() }, deep: true },
    entityData: { handler() { this.scheduleApplyEntities() },  deep: true },
    keywordList:{ handler() { this.scheduleApplyKeywords() },  deep: true },
    editor: {
      immediate: true,
      handler(ed) {
        if (!ed) return
        this.$nextTick(() => {
          this.updateWordCount()
          this.scheduleApplyTraceMarks()
          this.scheduleApplyEntities()
          this.scheduleApplyKeywords()
          // 协作扩展延迟挂载（等 editor 就绪后）
          if (this.collabOptions) this.mountCollabExtensions()
        })
      }
    },
    collabUser: {
      deep: true,
      handler(u) {
        this.collabProvider?.awareness?.setLocalStateField('user', u)
      }
    }
  },

  mounted() {
    const ed = this.editor
    if (ed) {
      ed.on('selectionUpdate', this.onSelectionUpdate)
      ed.on('update', this.updateWordCount)
      ed.on('focus', this.onEditorFocus)
    }
    this.$nextTick(() => {
      const el = this.$refs.wrapperRef
      if (el) el.addEventListener('click', this.onEditorDomClick)
    })
    document.addEventListener('click', this.onDocClick)
    document.addEventListener('keydown', this.onDocKeyDown)
  },

  beforeUnmount() {
    const ed = this.editor
    if (ed) {
      ed.off('selectionUpdate', this.onSelectionUpdate)
      ed.off('update', this.updateWordCount)
      ed.off('focus', this.onEditorFocus)
      ed.destroy()
    }
    const el = this.$refs.wrapperRef
    if (el) el.removeEventListener('click', this.onEditorDomClick)
    document.removeEventListener('click', this.onDocClick)
    document.removeEventListener('keydown', this.onDocKeyDown)
    clearTimeout(this._traceTimer)
    clearTimeout(this._kwTimer)
    clearTimeout(this._entityTimer)
    try { this.collabProvider?.destroy() } catch {}
    try { this.collabSocket?.destroy() } catch {}
  },

  methods: {
    // ── 编辑器事件 ──────────────────────────────────────────────
    onEditorFocus(ev) {
      this.$emit('focus', { editor: this.editor, event: ev })
      this.statusHint = '编辑中'
    },

    onSelectionUpdate() {
      if (!this.editor) return
      const { from, to } = this.editor.state.selection
      this.$emit('selection-change', { editor: this.editor, from, to, empty: from === to })
      this.updateParagraphHandle()
    },

    /** 捕获编辑器区域内点击，检测溯源标记 */
    onEditorDomClick(e) {
      let el = e.target
      while (el && el !== this.$refs.wrapperRef) {
        // ① 溯源标记（点击 source-trace-content 或 source-trace-badge 都触发）
        if (el.classList && (el.classList.contains('source-trace-content') || el.classList.contains('source-trace-badge'))) {
          e.stopPropagation()
          // 找到外层 source-trace-text span
          const spanEl = el.closest('.source-trace-text') || el
          this.showTraceBubble(spanEl, e)
          return
        }
        // ② coloredHighlight mark（关键词 / 实体）
        if (el.tagName === 'MARK' && el.dataset.entity !== undefined) {
          e.stopPropagation()
          const entityId = el.dataset.entity || ''
          if (entityId.startsWith('kw-')) {
            // 关键词点击
            const kwId = el.dataset.kwId          // data-kw-id
            const kw = (this.keywordList || []).find(k =>
              (typeof k === 'string' ? k : k.id) === kwId
            )
            this.$emit('keyword-click', kw
              ? { id: kw.id ?? kwId, text: kw.text ?? kw, color: el.style.backgroundColor }
              : { id: kwId, text: el.textContent, color: el.style.backgroundColor }
            )
          } else {
            // 实体点击
            const entityData = (this.entityData || []).find(e => e.id === entityId)
            this.$emit('entity-click', entityData
              ? { ...entityData }
              : { id: entityId, content: el.textContent, color: el.style.backgroundColor }
            )
          }
          return
        }
        el = el.parentElement
      }
      // 点击空白处关闭气泡
      this.traceBubbleVisible = false
      this.closeParagraphMenu()
    },

    onDocClick() {
      this.closeParagraphMenu()
      this.traceBubbleVisible = false
    },

    onDocKeyDown(e) {
      if (e.key === 'Escape') {
        this.closeParagraphMenu()
        this.traceBubbleVisible = false
      }
    },

    // ── 溯源气泡 ────────────────────────────────────────────────
    showTraceBubble(spanEl, e) {
      const traceId      = spanEl.dataset.traceId
      const paraIdx      = spanEl.dataset.paragraphIndex
      const materialCodes = spanEl.dataset.materialCodes || ''

      const info = this._findTraceInfo(traceId, paraIdx)
      if (!info) return

      const traceInfo = { ...info, materialCodes, paraIndex: paraIdx }
      this.selectedTraceInfo = traceInfo
      this.traceBubbleX = e.clientX
      this.traceBubbleY = e.clientY
      this.traceBubbleVisible = true

      this.$emit('trace-click', traceInfo)
    },

    _findTraceInfo(traceId, paraIdx) {
      // 全量搜索 traceData
      const buckets = Object.values(this.traceData || {})
      for (const items of buckets) {
        const found = items.find(i => i.id === traceId)
        if (found) return found
      }
      return null
    },

    handleTraceItemToggle(id) {
      const idx = this.traceActiveNames.indexOf(id)
      this.traceActiveNames = idx >= 0
        ? this.traceActiveNames.filter(x => x !== id)
        : [...this.traceActiveNames, id]
    },

    // ── 溯源标记应用 ─────────────────────────────────────────────
    scheduleApplyTraceMarks() {
      clearTimeout(this._traceTimer)
      this._traceTimer = setTimeout(() => this.applyTraceMarks(), 500)
    },

    applyTraceMarks() {
      const ed = this.editor
      if (!ed?.view || !ed.state.schema.marks.sourceTrace) return
      try {
        const { state } = ed
        const tr = state.tr
        let modified = false
        let globalIndex = 1  // 全文顺序角标

        // 先清除旧标记
        state.doc.descendants((node, pos) => {
          if (node.isText && node.marks.some(m => m.type.name === 'sourceTrace')) {
            tr.removeMark(pos, pos + node.nodeSize, state.schema.marks.sourceTrace)
            modified = true
          }
        })

        // 重新应用（遍历 traceData 的每个 item，按出现顺序分配序号）
        // 先按段落顺序收集所有 items
        const allItems = []
        Object.keys(this.traceData || {}).sort().forEach(paraIdx => {
          ;(this.traceData[paraIdx] || []).forEach(item => {
            allItems.push({ ...item, paragraphIndex: paraIdx })
          })
        })

        allItems.forEach(item => {
          const content = (item.content || '').trim()
          if (!content) return
          // materialCodes：各素材的序号（code），逗号分隔，每个对应一个角标
          const materials = item.materialTraceDtoList || item.sources || []
          const materialCodes = materials
            .map((m, i) => m.code != null ? String(m.code) : String(i + 1))
            .join(',')
          const markType = state.schema.marks.sourceTrace
          const mark = markType.create({
            traceId: item.id,
            paragraphIndex: item.paragraphIndex,
            materialCodes
          })

          // 用当前 tr 中的 doc（已清除旧标记）遍历
          state.doc.descendants((node, pos) => {
            if (!node.isText) return
            const text = node.text || ''
            let start = 0
            while (true) {
              const idx = text.indexOf(content, start)
              if (idx < 0) break
              tr.addMark(pos + idx, pos + idx + content.length, mark)
              modified = true
              start = idx + content.length
            }
          })
          globalIndex++
        })

        if (modified) ed.view.dispatch(tr)
      } catch (err) {
        console.warn('[WordEditor] applyTraceMarks error:', err)
      }
    },

    // ── 实体高亮 ─────────────────────────────────────────────────
    scheduleApplyEntities() {
      clearTimeout(this._entityTimer)
      this._entityTimer = setTimeout(() => {
        applyEntityHighlights(this.editor, this.entityData)
      }, 300)
    },

    // ── 关键词高亮 ────────────────────────────────────────────────
    scheduleApplyKeywords() {
      clearTimeout(this._kwTimer)
      this._kwTimer = setTimeout(() => {
        applyKeywordHighlights(this.editor, this.keywordList)
      }, 300)
    },

    // ── 段落手柄 ─────────────────────────────────────────────────
    // ── 段落拖拽排序 ─────────────────────────────────────────────

    /** 获取 pos 所在的顶层块节点起止位置 */
    _getTopBlockRange(pos) {
      const { doc } = this.editor.state
      const $pos = doc.resolve(pos + 1)
      // 深度1 = doc 的直接子节点（顶层块）
      const depth = Math.min(1, $pos.depth)
      const start = $pos.before(depth)
      const node  = doc.nodeAt(start)
      if (!node) return null
      return { start, end: start + node.nodeSize, node }
    },

    onHandleDragStart(e) {
      const range = this._getTopBlockRange(this.currentParagraphPos)
      if (!range) return
      this._dragSrcPos = range.start
      this._dropTargetPos = null
      this.isDraggingHandle = true

      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', 'we-para-drag')

      // 用段落 DOM 作为拖拽预览图
      try {
        const dom = this.editor.view.nodeDOM(range.start)
        if (dom) {
          e.dataTransfer.setDragImage(dom, 20, dom.offsetHeight / 2)
        }
      } catch { /* ignore */ }
    },

    onHandleDragEnd() {
      this.isDraggingHandle = false
      this.dropIndicator.visible = false
      this._dragSrcPos = null
      this._dropTargetPos = null
    },

    onWrapperDragOver(e) {
      if (this._dragSrcPos === null) return
      e.dataTransfer.dropEffect = 'move'

      const wrapper = this.$refs.wrapperRef
      if (!wrapper) return
      const wrapperRect = wrapper.getBoundingClientRect()

      // 找鼠标坐标对应的文档位置
      const posInfo = this.editor.view.posAtCoords({ left: e.clientX, top: e.clientY })
      if (!posInfo) return

      const { doc } = this.editor.state
      const $pos = doc.resolve(Math.min(posInfo.pos, doc.content.size))
      const depth = Math.min(1, $pos.depth)

      try {
        const blockStart = $pos.before(depth)
        const blockNode  = doc.nodeAt(blockStart)
        if (!blockNode) return

        const blockDom = this.editor.view.nodeDOM(blockStart)
        if (!blockDom) return

        const blockRect = blockDom.getBoundingClientRect()
        const midY = blockRect.top + blockRect.height / 2
        const insertBefore = e.clientY < midY

        // 确定放置目标位置（ProseMirror 文档位置）
        this._dropTargetPos = insertBefore ? blockStart : blockStart + blockNode.nodeSize

        // 指示线 y
        const indicatorY = (insertBefore ? blockRect.top : blockRect.bottom) - wrapperRect.top
        this.dropIndicator = { visible: true, y: indicatorY }
      } catch { /* ignore */ }
    },

    onWrapperDragLeave(e) {
      // 只有真正离开 wrapper 才隐藏（子元素边界不算）
      const wrapper = this.$refs.wrapperRef
      if (wrapper && !wrapper.contains(e.relatedTarget)) {
        this.dropIndicator.visible = false
      }
    },

    onWrapperDrop() {
      this.dropIndicator.visible = false
      const srcPos    = this._dragSrcPos
      const targetPos = this._dropTargetPos
      this._dragSrcPos     = null
      this._dropTargetPos  = null
      this.isDraggingHandle = false

      if (srcPos === null || targetPos === null) return

      const range = this._getTopBlockRange(srcPos)
      if (!range) return
      const { start, end, node } = range

      // 不能放在自身范围内
      if (targetPos >= start && targetPos <= end) return

      // 如果目标在源节点之后，删除后位置需要向前调整
      const adjustedTarget = targetPos > end ? targetPos - node.nodeSize : targetPos

      try {
        const tr = this.editor.state.tr
          .delete(start, end)
          .insert(adjustedTarget, node)
        this.editor.view.dispatch(tr)
        this.editor.view.focus()
      } catch (err) {
        console.warn('[DragDrop]', err)
      }
    },

    updateParagraphHandle() {
      if (!this.editor || !this.$refs.wrapperRef) return
      try {
        const { $from } = this.editor.state.selection

        // 表格内不显示段落把手
        for (let d = $from.depth; d >= 0; d--) {
          const name = $from.node(d).type.name
          if (name === 'table' || name === 'tableRow' || name === 'tableCell' || name === 'tableHeader') {
            this.paragraphHandleStyle = null
            return
          }
        }

        let depth = $from.depth
        while (depth > 0 && $from.node(depth).isInline) depth--
        const pos = $from.before(depth)
        this.currentParagraphPos = pos
        const domInfo = this.editor.view.domAtPos(pos + 1)
        const el = domInfo.node.nodeType === 3 ? domInfo.node.parentElement : domInfo.node
        if (!el?.getBoundingClientRect) return
        const rect = el.getBoundingClientRect()
        const wrapper = this.$refs.wrapperRef.getBoundingClientRect()
        this.paragraphHandleStyle = {
          top: (rect.top - wrapper.top + rect.height / 2 - 10) + 'px'
        }
      } catch { /* ignore */ }
    },

    handleParagraphMenuClick(e) {
      this.paragraphMenuX = e.clientX + 8
      this.paragraphMenuY = e.clientY - 8
      this.paragraphMenuVisible = true
    },

    closeParagraphMenu() {
      this.paragraphMenuVisible = false
    },

    // ── 段落菜单命令 ──────────────────────────────────────────────
    /** 兼容性剪贴板写入：优先用 Clipboard API，降级用 execCommand */
    _writeClipboard(text, onSuccess, onFail) {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(onSuccess).catch(() => {
          this._execCommandCopy(text, onSuccess, onFail)
        })
      } else {
        this._execCommandCopy(text, onSuccess, onFail)
      }
    },

    _execCommandCopy(text, onSuccess, onFail) {
      const el = document.createElement('textarea')
      el.value = text
      el.style.cssText = 'position:fixed;top:-9999px;opacity:0'
      document.body.appendChild(el)
      el.focus()
      el.select()
      try {
        const ok = document.execCommand('copy')
        ok ? onSuccess() : onFail()
      } catch { onFail() }
      document.body.removeChild(el)
    },

    handleMenuCommand(cmd) {
      if (!this.editor) return
      if (cmd === 'copy') {
        // 复制 currentParagraphPos 处的整段文字（不依赖编辑器选区）
        const node = this.editor.state.doc.nodeAt(this.currentParagraphPos)
        const text = node ? node.textContent : ''
        this._writeClipboard(
          text,
          () => this.showMessage('已复制段落内容', 'success'),
          () => this.showMessage('复制失败，请手动选中复制', 'error')
        )
      } else if (cmd === 'delete') {
        if (this.editor.state.doc.content.childCount <= 1) {
          this.showMessage('最后一段不能删除', 'warning')
          return
        }
        const node = this.editor.state.doc.nodeAt(this.currentParagraphPos)
        if (node) {
          this.editor.chain().focus()
            .deleteRange({ from: this.currentParagraphPos, to: this.currentParagraphPos + node.nodeSize })
            .run()
        }
      } else if (['polish', 'expand', 'shrink'].includes(cmd)) {
        this.showMessage('AI 功能请接入后端接口', 'info')
      }
      this.closeParagraphMenu()
    },

    handleChangeParagraphType(type) {
      if (!this.editor) return
      if (type === 'paragraph') {
        this.editor.chain().focus().setParagraph().run()
      } else {
        this.editor.chain().focus().toggleHeading({ level: type === 'primary' ? 1 : 2 }).run()
      }
      this.closeParagraphMenu()
    },

    handleAddParagraphBelow(type) {
      if (!this.editor) return
      const node = this.editor.state.doc.nodeAt(this.currentParagraphPos)
      if (!node) return
      const endPos = this.currentParagraphPos + node.nodeSize
      const map = { paragraph: '<p></p>', primary: '<h1></h1>', secondary: '<h2></h2>' }
      this.editor.chain().focus().insertContentAt(endPos, map[type] || '<p></p>').run()
      this.closeParagraphMenu()
    },

    // ── 工具方法 ──────────────────────────────────────────────────
    updateWordCount() {
      if (!this.editor) return
      this.wordCount = this.editor.getText().replace(/\s/g, '').length
    },

    showMessage(msg, type = 'info') {
      this.toastMsg = msg
      this.toastType = type
      setTimeout(() => { this.toastMsg = '' }, 3000)
    },

    // ── 协作方法 ──────────────────────────────────────────────────
    handleCollabUserChange(name, color) {
      const updated = {
        name: (name || '').trim() || this.collabUser.name,
        color: color ?? this.collabUser.color
      }
      localStorage.setItem('collab-user', JSON.stringify(updated))
      this.collabUser = updated
    }
  }
}
</script>
