<template>
  <div v-if="editor" class="we-toolbar">

    <!-- ══ 组1：剪贴板 ══ -->
    <template v-if="g.clipboard">
      <div class="tb-group">
        <div class="tb-group-body">
          <div class="tb-row">
            <button v-if="b.undo"         :class="tbBtn(false,!editor.can().undo())" title="撤销 Ctrl+Z" @click="editor.chain().focus().undo().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M2 7.5a5.5 5.5 0 1 0 1.5-3.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2 3v4.5h4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button v-if="b.redo"         :class="tbBtn(false,!editor.can().redo())" title="重做 Ctrl+Y" @click="editor.chain().focus().redo().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M14 7.5A5.5 5.5 0 1 1 12.5 3.7" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M14 3v4.5h-4.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
          <div class="tb-row">
            <button v-if="b.formatPainter" :class="tbBtn(formatPainterActive)" title="格式刷" @click="toggleFormatPainter">
              <svg viewBox="0 0 16 16" fill="none"><path d="M3 12.5l3.5-3.5 1.2 1.2L4 13.7 3 12.5z" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/><rect x="7" y="2" width="7" height="5" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M10 7v3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
            </button>
            <button v-if="b.clearFormat"   :class="tbBtn()" title="清除格式" @click="editor.chain().focus().clearNodes().unsetAllMarks().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M4 13l3.5-3.5M9 2l5 5-5 5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><path d="M13 13H8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
          </div>
        </div>
        <div class="tb-group-label">剪贴板</div>
      </div>
      <div v-if="g.text || g.paragraph || g.insert || g.search" class="tb-group-sep"/>
    </template>

    <!-- ══ 组2：文字 ══ -->
    <template v-if="g.text">
      <div class="tb-group">
        <div class="tb-group-body">
          <div class="tb-row">
            <CustomSelect
              v-if="b.fontFamily"
              :model-value="currentFontFamily"
              :options="fontFamilyOptions"
              placeholder="默认字体"
              title="字体"
              width="108px"
              @change="onFontFamilyChange"
            />
            <CustomSelect
              v-if="b.fontSize"
              :model-value="fontSizeValue"
              :options="sizeOptions"
              placeholder="字号"
              title="字号"
              width="82px"
              @change="onSizeChange"
            />
          </div>
          <div class="tb-row">
            <button v-if="b.bold"          :class="tbBtn(editor.isActive('bold'))"      title="加粗 Ctrl+B"   @click="editor.chain().focus().toggleBold().run()"><b class="tb-char">B</b></button>
            <button v-if="b.italic"        :class="tbBtn(editor.isActive('italic'))"    title="斜体 Ctrl+I"   @click="editor.chain().focus().toggleItalic().run()"><em class="tb-char tb-italic">I</em></button>
            <button v-if="b.underline"     :class="tbBtn(editor.isActive('underline'))" title="下划线 Ctrl+U" @click="editor.chain().focus().toggleUnderline().run()"><u class="tb-char">U</u></button>
            <button v-if="b.strike"        :class="tbBtn(editor.isActive('strike'))"    title="删除线"         @click="editor.chain().focus().toggleStrike().run()"><s class="tb-char">S</s></button>
            <button v-if="b.textHighlight" :class="tbBtn(editor.isActive('highlight'))" title="文字高亮"       @click="editor.chain().focus().toggleHighlight().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M4.5 12l2-2 5-5-2-2-5 5-2 2 2 2z" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><path d="M3.5 13.5h9" stroke="#facc15" stroke-width="2.5" stroke-linecap="round"/></svg>
            </button>
            <button v-if="b.code"          :class="tbBtn(editor.isActive('code'))" title="行内代码" @click="editor.chain().focus().toggleCode().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M5.5 5L2 8l3.5 3M10.5 5L14 8l-3.5 3" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
        </div>
        <div class="tb-group-label">文字</div>
      </div>
      <div v-if="g.paragraph || g.insert || g.search" class="tb-group-sep"/>
    </template>

    <!-- ══ 组3：段落 ══ -->
    <template v-if="g.paragraph">
      <div class="tb-group">
        <div class="tb-group-body">
          <div class="tb-row">
            <StyleGallery v-if="b.styleGallery" :editor="editor" />
            <div v-if="b.styleGallery && (b.alignLeft || b.alignCenter || b.alignRight || b.alignJustify || b.lineHeight)" class="tb-mini-sep"/>
            <button v-if="b.alignLeft"    :class="tbBtn(editor.isActive({textAlign:'left'}))"    title="左对齐"   @click="editor.chain().focus().setTextAlign('left').run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 7h8M2 10h12M2 13h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
            <button v-if="b.alignCenter"  :class="tbBtn(editor.isActive({textAlign:'center'}))"  title="居中"     @click="editor.chain().focus().setTextAlign('center').run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M4 7h8M2 10h12M4 13h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
            <button v-if="b.alignRight"   :class="tbBtn(editor.isActive({textAlign:'right'}))"   title="右对齐"   @click="editor.chain().focus().setTextAlign('right').run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M6 7h8M2 10h12M6 13h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
            <button v-if="b.alignJustify" :class="tbBtn(editor.isActive({textAlign:'justify'}))" title="两端对齐" @click="editor.chain().focus().setTextAlign('justify').run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 7h12M2 10h12M2 13h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
            <div v-if="b.lineHeight && (b.alignLeft || b.alignCenter || b.alignRight || b.alignJustify)" class="tb-mini-sep"/>
            <CustomSelect
              v-if="b.lineHeight"
              :model-value="currentLineHeight"
              :options="lineHeightOptions"
              placeholder="行距"
              title="行距"
              width="68px"
              @change="onLineHeightChange"
            />
          </div>
          <div class="tb-row">
            <button v-if="b.outdent"      :class="tbBtn()" title="减少缩进 Shift+Tab" @click="editor.chain().focus().outdent().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M6 7h8M2 10h12M6 13h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M4.5 6L2 8l2.5 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button v-if="b.indent"       :class="tbBtn()" title="增加缩进 Tab"       @click="editor.chain().focus().indent().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M2 4h12M2 7h8M2 10h12M2 13h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M11.5 6L14 8l-2.5 2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <div v-if="(b.outdent || b.indent) && (b.bulletList || b.orderedList || b.blockquote || b.codeBlock)" class="tb-mini-sep"/>
            <button v-if="b.bulletList"  :class="tbBtn(editor.isActive('bulletList'))"  title="无序列表" @click="editor.chain().focus().toggleBulletList().run()">
              <svg viewBox="0 0 16 16" fill="none"><circle cx="3" cy="5" r="1.3" fill="currentColor"/><circle cx="3" cy="9" r="1.3" fill="currentColor"/><circle cx="3" cy="13" r="1.3" fill="currentColor"/><path d="M6.5 5h8M6.5 9h8M6.5 13h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>
            </button>
            <button v-if="b.orderedList" :class="tbBtn(editor.isActive('orderedList'))" title="有序列表" @click="editor.chain().focus().toggleOrderedList().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M6.5 5h8M6.5 9h8M6.5 13h8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M2.5 3.5v3.5M2.5 8.2c.3-.4.8-.7 1.3-.2.5.5.1 1-.3 1.3L2.5 11h2M3 12.5l1.5 1.5-1.5 1.5" stroke="currentColor" stroke-width="1.1" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button v-if="b.blockquote"  :class="tbBtn(editor.isActive('blockquote'))"  title="引用" @click="editor.chain().focus().toggleBlockquote().run()">
              <svg viewBox="0 0 16 16" fill="none"><path d="M3 5h4v4H4.5A1.5 1.5 0 0 0 6 11M9 5h4v4h-2.5A1.5 1.5 0 0 0 12 11" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
            <button v-if="b.codeBlock"   :class="tbBtn(editor.isActive('codeBlock'))"   title="代码块" @click="editor.chain().focus().toggleCodeBlock().run()">
              <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="3" width="12" height="10" rx="1.5" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 6.5L3.5 8.5l2 2M10.5 6.5l2 2-2 2" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
            </button>
          </div>
        </div>
        <div class="tb-group-label">段落</div>
      </div>
      <div v-if="g.insert || g.search" class="tb-group-sep"/>
    </template>

    <!-- ══ 组4：插入 ══ -->
    <template v-if="g.insert">
      <div class="tb-group">
        <div class="tb-group-body">
          <div class="tb-row">
            <button v-if="b.image" :class="tbBtn()" title="插入图片" @click="triggerImageUpload">
              <svg viewBox="0 0 16 16" fill="none"><rect x="1" y="2.5" width="14" height="11" rx="1.5" stroke="currentColor" stroke-width="1.3"/><circle cx="5" cy="6.5" r="1.5" stroke="currentColor" stroke-width="1.2"/><path d="M1 11l4-4 2.5 2.5 2-2 4.5 4.5" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"/></svg>
            </button>
            <input ref="imgInput" type="file" accept="image/*" style="display:none" @change="onImageFile"/>
            <div v-if="b.table" class="we-tb-table-wrap" @click.stop @mousedown.stop>
              <button ref="tableBtn" :class="tbBtn(showTablePicker)" title="插入表格" @click.stop="showTablePicker=!showTablePicker">
                <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="1.2" stroke="currentColor" stroke-width="1.3"/><path d="M2 6.5h12M2 10.5h12M7 2v12" stroke="currentColor" stroke-width="1.2"/></svg>
              </button>
              <InsertTableModal
                v-if="showTablePicker"
                :on-insert="insertTable"
                :on-close="()=>showTablePicker=false"
                :anchor-el="$refs.tableBtn"
              />
            </div>
          </div>
          <!-- 表格内上下文操作 -->
          <div class="tb-row">
            <template v-if="editor.isActive('table')">
              <button :class="tbBtn()" title="左插列" @click="editor.chain().focus().addColumnBefore().run()">
                <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M7 2v12M2 7h12" stroke="currentColor" stroke-width="1.2"/><path d="M4.5 5v4M3 7h3" stroke="#2563eb" stroke-width="1.4" stroke-linecap="round"/></svg>
              </button>
              <button :class="tbBtn()" title="右插列" @click="editor.chain().focus().addColumnAfter().run()">
                <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M7 2v12M2 7h12" stroke="currentColor" stroke-width="1.2"/><path d="M11.5 5v4M10 7h3" stroke="#2563eb" stroke-width="1.4" stroke-linecap="round"/></svg>
              </button>
              <button :class="tbBtn()" title="上插行" @click="editor.chain().focus().addRowBefore().run()">
                <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M2 7h12M7 2v12" stroke="currentColor" stroke-width="1.2"/><path d="M5 4.5h4M7 3v3" stroke="#2563eb" stroke-width="1.4" stroke-linecap="round"/></svg>
              </button>
              <button :class="tbBtn()" title="下插行" @click="editor.chain().focus().addRowAfter().run()">
                <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M2 7h12M7 2v12" stroke="currentColor" stroke-width="1.2"/><path d="M5 11.5h4M7 10v3" stroke="#2563eb" stroke-width="1.4" stroke-linecap="round"/></svg>
              </button>
              <button :class="tbBtn(false,!editor.can().mergeCells())" title="合并选中单元格" @click="editor.chain().focus().mergeCells().run()">
                <svg viewBox="0 0 16 16" fill="none"><rect x="1" y="3" width="6" height="10" rx="1" stroke="currentColor" stroke-width="1.3"/><rect x="9" y="3" width="6" height="10" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M7 8h2M7.3 6.3L9 8l-1.7 1.7" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg>
              </button>
              <button :class="tbBtn(false,!editor.can().splitCell())" title="拆分单元格" @click="editor.chain().focus().splitCell().run()">
                <svg viewBox="0 0 16 16" fill="none"><rect x="1" y="3" width="14" height="10" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M8 3v10" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2 1.5"/></svg>
              </button>
              <button :class="[...tbBtn(), 'we-tb-danger']" title="删除整个表格" @click="editor.chain().focus().deleteTable().run()">
                <svg viewBox="0 0 16 16" fill="none"><rect x="2" y="2" width="12" height="12" rx="1" stroke="currentColor" stroke-width="1.3"/><path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>
              </button>
            </template>
            <span v-else class="tb-placeholder-text">选中表格后显示操作</span>
          </div>
        </div>
        <div class="tb-group-label">插入</div>
      </div>
      <div v-if="g.search" class="tb-group-sep"/>
    </template>

    <!-- ══ 组5：搜索 ══ -->
    <template v-if="g.search">
      <div class="tb-group">
        <div class="tb-group-body tb-group-center">
          <button v-if="b.searchBtn" :class="tbBtn(showSearch)" title="查找替换 Ctrl+H" @click="$emit('toggle-search')">
            <svg viewBox="0 0 16 16" fill="none"><circle cx="6.5" cy="6.5" r="4" stroke="currentColor" stroke-width="1.4"/><path d="M10 10.5l3.5 3.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path d="M11 3.5h3M12.5 2v3" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/></svg>
          </button>
        </div>
        <div class="tb-group-label">搜索</div>
      </div>
    </template>

    <slot name="custom" :editor="editor"/>
  </div>
</template>

<script>
import InsertTableModal from './InsertTableModal.vue'
import CustomSelect from './CustomSelect.vue'
import StyleGallery from './StyleGallery.vue'

const ZH_MAP = {'初号':'42pt','小初':'36pt','一号':'26pt','小一':'24pt','二号':'22pt','小二':'18pt','三号':'16pt','小三':'15pt','四号':'14pt','小四':'12pt','五号':'10.5pt','小五':'9pt','六号':'7.5pt','小六':'6.5pt','七号':'5.5pt','八号':'5pt'}

const SIZE_OPTIONS = [
  { value:'42',   label:'初号   42' },
  { value:'36',   label:'小初   36' },
  { value:'26',   label:'一号   26' },
  { value:'24',   label:'小一   24' },
  { value:'22',   label:'二号   22' },
  { value:'18',   label:'小二   18' },
  { value:'16',   label:'三号   16' },
  { value:'15',   label:'小三   15' },
  { value:'14',   label:'四号   14' },
  { value:'12',   label:'小四   12' },
  { value:'10.5', label:'五号   10.5' },
  { value:'9',    label:'小五   9' },
  { value:'7.5',  label:'六号   7.5' },
  { value:'6.5',  label:'小六   6.5' },
  { value:'5.5',  label:'七号   5.5' },
  { value:'5',    label:'八号   5' },
  { value:'72',   label:'72' },
  { value:'48',   label:'48' },
  { value:'28',   label:'28' },
  { value:'20',   label:'20' },
  { value:'11',   label:'11' },
  { value:'10',   label:'10' },
  { value:'8',    label:'8' },
]

/** 工具组和按钮的默认显隐配置（全部显示） */
const DEFAULT_GROUPS = {
  clipboard: true,
  text: true,
  paragraph: true,
  insert: true,
  search: true
}

const DEFAULT_BUTTONS = {
  // clipboard
  undo: true, redo: true, formatPainter: true, clearFormat: true,
  // text
  fontFamily: true, fontSize: true,
  bold: true, italic: true, underline: true, strike: true, textHighlight: true, code: true,
  // paragraph
  styleGallery: true,
  alignLeft: true, alignCenter: true, alignRight: true, alignJustify: true,
  lineHeight: true, outdent: true, indent: true,
  bulletList: true, orderedList: true, blockquote: true, codeBlock: true,
  // insert
  image: true, table: true,
  // search
  searchBtn: true
}

export default {
  name: 'Toolbar',
  components: { InsertTableModal, CustomSelect, StyleGallery },
  props: {
    editor:        { type: Object,  default: null },
    showSearch:    { type: Boolean, default: false },
    /**
     * 工具栏可见性配置
     * {
     *   groups:  { clipboard, text, paragraph, insert, search }  // false 隐藏整组
     *   buttons: { undo, redo, formatPainter, clearFormat,
     *              fontFamily, fontSize, bold, italic, underline, strike, textHighlight, code,
     *              styleGallery, alignLeft, alignCenter, alignRight, alignJustify,
     *              lineHeight, outdent, indent, bulletList, orderedList, blockquote, codeBlock,
     *              image, table, searchBtn }  // false 隐藏单个按钮
     * }
     */
    toolbarConfig: { type: Object, default: () => ({}) }
  },
  emits: ['toggle-search'],
  data() {
    return {
      showTablePicker: false,
      formatPainterActive: false,
      _copiedMarks: null,
      _painterHandler: null,
      sizeOptions: SIZE_OPTIONS,
      fontFamilyOptions: [
        { label: '默认字体',    value: '' },
        { label: '微软雅黑',    value: '微软雅黑,Microsoft YaHei,sans-serif' },
        { label: '宋体',        value: '宋体,SimSun,serif' },
        { label: '黑体',        value: '黑体,SimHei,sans-serif' },
        { label: '楷体',        value: '楷体,KaiTi,cursive' },
        { label: '仿宋',        value: '仿宋,FangSong,serif' },
        { label: 'Arial',       value: 'Arial,sans-serif' },
        { label: 'Georgia',     value: 'Georgia,serif' },
        { label: 'Courier New', value: '"Courier New",monospace' }
      ],
      lineHeightOptions: [
        { label: '行距',  value: '' },
        { label: '单倍',  value: '1' },
        { label: '1.15', value: '1.15' },
        { label: '1.5倍', value: '1.5' },
        { label: '2倍',  value: '2' },
        { label: '2.5倍', value: '2.5' },
        { label: '3倍',  value: '3' }
      ]
    }
  },
  computed: {
    /** 合并后的组可见配置 */
    g() {
      return { ...DEFAULT_GROUPS, ...(this.toolbarConfig?.groups || {}) }
    },
    /** 合并后的按钮可见配置 */
    b() {
      return { ...DEFAULT_BUTTONS, ...(this.toolbarConfig?.buttons || {}) }
    },
    currentFontFamily() { return this.editor?.getAttributes('textStyle')?.fontFamily || '' },
    currentFontSize()   { return this.editor?.getAttributes('textStyle')?.fontSize   || '' },
    fontSizeValue() {
      const fs = this.currentFontSize
      if (!fs) return ''
      return parseFloat(fs) + ''
    },
    currentLineHeight() {
      return this.editor?.getAttributes('paragraph')?.lineHeight
          || this.editor?.getAttributes('heading')?.lineHeight || ''
    }
  },
  mounted() {
    this._offClick = () => { this.showTablePicker = false }
    document.addEventListener('mousedown', this._offClick)
  },
  beforeUnmount() {
    document.removeEventListener('mousedown', this._offClick)
    this._removePainterHandler()
  },
  methods: {
    tbBtn(active = false, disabled = false) {
      return ['we-toolbar-btn', active && 'active', disabled && 'disabled'].filter(Boolean)
    },
    onFontFamilyChange(v) {
      v ? this.editor.chain().focus().setFontFamily(v).run()
        : this.editor.chain().focus().unsetFontFamily().run()
    },
    onLineHeightChange(v) {
      v ? this.editor.chain().focus().setLineHeight(v).run()
        : this.editor.chain().focus().unsetLineHeight().run()
    },
    onSizeChange(v) {
      if (!v) { this.editor.chain().focus().unsetFontSize().run(); return }
      if (ZH_MAP[v]) { this.editor.chain().focus().setFontSize(ZH_MAP[v]).run(); return }
      const n = parseFloat(v)
      if (!isNaN(n) && n > 0) this.editor.chain().focus().setFontSize(n + 'pt').run()
    },
    toggleFormatPainter() {
      if (this.formatPainterActive) { this.formatPainterActive = false; this._removePainterHandler(); return }
      const { state } = this.editor
      this._copiedMarks = state.storedMarks || state.doc.resolve(state.selection.from).marks()
      this.formatPainterActive = true
      this._painterHandler = () => {
        const { from: f, to: t, empty } = this.editor.state.selection
        if (empty) return
        const tr = this.editor.state.tr
        ;(this._copiedMarks || []).forEach(m => tr.addMark(f, t, m))
        this.editor.view.dispatch(tr)
        this.formatPainterActive = false
        this._removePainterHandler()
      }
      this.editor.on('selectionUpdate', this._painterHandler)
    },
    _removePainterHandler() {
      if (this._painterHandler) { this.editor?.off('selectionUpdate', this._painterHandler); this._painterHandler = null }
    },
    triggerImageUpload() { this.$refs.imgInput?.click() },
    onImageFile(e) {
      const file = e.target.files?.[0]; if (!file) return
      const reader = new FileReader()
      reader.onload = ev => this.editor.chain().focus().setImage({ src: ev.target.result }).run()
      reader.readAsDataURL(file); e.target.value = ''
    },
    insertTable(rows, cols) {
      this.editor?.chain().focus().insertTable({ rows, cols, withHeaderRow: true }).run()
      this.showTablePicker = false
    }
  }
}
</script>
