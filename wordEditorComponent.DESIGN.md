# 在线 Word 编辑器详细设计文档

> 组件名：`WordEditorComponent`
> 技术栈：Vue 3 + Tiptap（基于 ProseMirror）+ Vite
> 文档版本：2.0

---

## 1. 概述

在线 Word 编辑器（`WordEditorComponent`）是一款面向 Web 应用的富文本文档编辑组件，以 **Word 桌面端操作体验** 为设计目标，在标准富文本编辑能力之上，深度集成了**溯源追踪、关键词/实体高亮、多用户实时协作、段落智能管理**等业务扩展能力。

组件通过 **Vite Library 模式**打包为独立 JS 文件对外发布，接入方只需引入编译产物，无需配置任何构建工具，也不受宿主项目技术框架限制（Vue / React / 原生 HTML 均可接入）。接入方通过 `props` 配置行为、通过 `events` 接收用户操作数据。

### 1.1 核心功能

#### 1.1.1 基础文档编辑

提供与 Word 一致的标准编辑能力，覆盖文字、段落、插入三大类操作。

```mermaid
flowchart TB
    root["基础文档编辑"]

    root --> g1["剪贴板"]
    root --> g2["文字样式"]
    root --> g3["段落格式"]
    root --> g4["插入对象"]
    root --> g5["查找替换"]

    g1 --> g1a["撤销 / 重做"]
    g1 --> g1b["格式刷"]
    g1 --> g1c["清除格式"]

    g2 --> g2a["字体 / 字号"]
    g2 --> g2b["加粗 / 斜体 / 下划线 / 删除线"]
    g2 --> g2c["文字高亮"]
    g2 --> g2d["行内代码"]

    g3 --> g3a["标题样式库"]
    g3 --> g3b["对齐方式（左/中/右/两端）"]
    g3 --> g3c["行距"]
    g3 --> g3d["缩进 / 减少缩进"]
    g3 --> g3e["无序 / 有序列表"]
    g3 --> g3f["引用块 / 代码块"]

    g4 --> g4a["图片（本地上传 / 拖拽）"]
    g4 --> g4b["表格（可视化行列选择）"]
    g4 --> g4c["表格操作（插列/插行/合并/拆分/删除）"]
```

#### 1.1.2 业务扩展功能

在基础编辑之上，扩展了以下业务能力：

```mermaid
flowchart TB
    root["业务扩展功能"]

    root --> e1["溯源追踪"]
    root --> e2["关键词高亮"]
    root --> e3["实体高亮"]
    root --> e4["段落智能管理"]
    root --> e5["文档大纲"]
    root --> e6["实时多用户协作"]
    root --> e7["工具栏可配置"]
    root --> e8["底部状态栏"]

    e1 --> e1a["自动标记溯源文本"]
    e1 --> e1b["多素材角标（上标）"]
    e1 --> e1c["溯源气泡弹窗"]
    e1 --> e1d["事件上报（trace-click / source-click）"]

    e2 --> e2a["自动标记关键词（颜色变化）"]
    e2 --> e2b["支持自定义颜色"]
    e2 --> e2c["事件上报（keyword-click）"]

    e3 --> e3a["自动标记实体文本（背景色高亮）"]
    e3 --> e3b["支持自定义背景色"]
    e3 --> e3c["事件上报（entity-click）"]

    e4 --> e4a["拖拽手柄（排序 / 菜单触发）"]
    e4 --> e4b["段落右键菜单"]
    e4 --> e4c["复制 / 删除段落"]
    e4 --> e4d["切换段落类型"]
    e4 --> e4e["下方添加段落"]
    e4 --> e4f["AI 润色 / 扩写 / 缩写"]

    e5 --> e5a["实时解析标题层级"]
    e5 --> e5b["点击跳转锚点"]
    e5 --> e5c["可折叠侧边栏"]

    e6 --> e6a["WebSocket 实时同步（Hocuspocus）"]
    e6 --> e6b["多人协作光标"]
    e6 --> e6c["协作用户状态栏"]
    e6 --> e6d["用户名 / 标识色设置"]
```

### 1.2 技术栈

| 层次 | 技术 | 用途 |
| --- | --- | --- |
| 组件框架 | Vue 3（Composition API / Options API） | 响应式渲染、组件通信 |
| 富文本引擎 | Tiptap v2 | 编辑器扩展体系 |
| 底层文档模型 | ProseMirror | 文档状态、事务、节点/标记 |
| 协作后端协议 | Hocuspocus + Y.js（CRDT） | 多用户实时同步 |
| 构建工具 | Vite（Library 模式） | 开发服务器 + 打包为独立 JS |

### 1.3 发布产物

通过 `npm run build` 执行 Vite Library 模式打包，在 `dist/` 目录生成以下文件：

| 文件 | 格式 | 适用场景 |
| --- | --- | --- |
| `word-editor.es.js` | ES Module | Vue 3 / React 等现代工程化项目（`import` 引入） |
| `word-editor.umd.js` | UMD | 原生 HTML `<script>` 标签直接引入，或 CommonJS 项目 |
| `word-editor.css` | CSS | 两种格式均需同步引入此样式文件 |

**外部依赖（不打入产物）**：`vue`、`vue-router`（UMD 模式下宿主页面需自行提供 `Vue` 全局变量）。其余所有依赖（Tiptap、ProseMirror、Y.js 等）**全部内联打包**至 JS 文件，接入方无需单独安装。

**接入示例（原生 HTML）**：
```html
<link  rel="stylesheet" href="word-editor.css" />
<script src="https://cdn.jsdelivr.net/npm/vue@3/dist/vue.global.prod.js"></script>
<script src="word-editor.umd.js"></script>
<script>
  const app = Vue.createApp({
    template: `<WordEditorComponent :show-toolbar="true" />`,
    components: { WordEditorComponent: WordEditor.WordEditorComponent }
  })
  app.mount('#app')
</script>
```

**接入示例（Vue 3 工程项目）**：
```javascript
import { WordEditorComponent } from 'word-editor.es.js'
import 'word-editor.css'
```

---

## 2. 组件整体架构

### 2.1 文件结构

```
src/
├── WordEditorComponent.vue          # 主组件（对外唯一入口）
├── editor.css                       # 全局编辑器样式
├── components/
│   ├── Toolbar.vue                  # 工具栏
│   ├── Outline.vue                  # 文档大纲侧栏
│   ├── ParagraphMenu.vue            # 段落操作菜单
│   ├── TraceBubbleMenu.vue          # 溯源气泡弹窗
│   ├── SearchReplace.vue            # 查找替换面板
│   ├── CollaborationStatus.vue      # 协作状态栏
│   ├── CustomSelect.vue             # 自定义下拉选择器
│   ├── StyleGallery.vue             # 标题样式面板
│   ├── InsertTableModal.vue         # 表格行列选择弹窗
│   ├── TableControls.vue            # 表格行列控制层
│   └── TableMergeBar.vue            # 表格合并/拆分工具条
└── extensions/
    ├── sourceTrace.js               # 溯源追踪 Mark 扩展
    ├── coloredHighlight.js          # 实体/关键词高亮 Mark 扩展
    ├── fontFamily.js                # 字体 Mark 扩展
    ├── fontSize.js                  # 字号 Mark 扩展
    ├── lineHeight.js                # 行距 Node 属性扩展
    ├── indent.js                    # 缩进 Node 属性扩展
    └── resizableImage.js            # 可调整大小图片 Node 扩展
```

### 2.2 组件层次结构

```
WordEditorComponent（主组件）
│
├── CollaborationStatus              # 仅在 collabOptions 存在时渲染
│
├── Toolbar                          # 工具栏（showToolbar=true 时渲染）
│   ├── CustomSelect × 3            # 字体/字号/行距 下拉
│   ├── StyleGallery                 # 样式面板（Teleport 到 body）
│   └── InsertTableModal             # 表格选择弹窗（Teleport 到 body）
│
├── SearchReplace                    # 查找替换面板（showSearch=true 时渲染）
│
├── Outline                          # 大纲侧栏（showOutline=true 时渲染）
│
├── EditorContent                    # Tiptap 编辑区域（ProseMirror DOM）
│   ├── TableControls                # 浮动表格行列操作层
│   └── TableMergeBar                # 浮动合并拆分工具条
│
├── [Teleport → body]
│   ├── ParagraphMenu               # 段落操作浮动菜单
│   └── TraceBubbleMenu             # 溯源气泡浮动弹窗
│
└── 拖拽指示线 / 段落拖拽手柄        # 绝对定位悬浮层
```

### 2.3 核心类图

```mermaid
classDiagram
    class WordEditorComponent {
        <<Vue Component>>
        +showToolbar: boolean
        +showOutline: boolean
        +toolbarConfig: object
        +bottomBarConfig: object
        +initialContent: string
        +traceData: object
        +entityData: Array
        +keywordList: Array
        +paragraphTypeList: Array
        +collabOptions: object

        -editor: Editor
        -collabProvider: HocuspocusProvider
        -collabSocket: HocuspocusProviderWebsocket
        -paragraphMenuVisible: boolean
        -currentParagraphPos: number
        -selectedTraceInfo: object
        -traceBubblePos: object
        -showSearch: boolean
        -outlineOpen: boolean

        +initializeEditor()
        +applyTraceMarks()
        +applyEntityHighlights()
        +applyKeywordHighlights()
        +handleParagraphMenuClick()
        +handleMenuCommand()
        +handleChangeParagraphType()
        +handleAddParagraphBelow()
        +showTraceBubble()
        +onEditorDomClick()
        +onWrapperDragOver()
        +onWrapperDrop()
    }

    class Toolbar {
        <<Vue Component>>
        +editor: Editor
        +showSearch: boolean
        +toolbarConfig: object
        -g: computed(groups)
        -b: computed(buttons)
        -formatPainterActive: boolean
        +toggleFormatPainter()
        +insertTable()
        +onImageFile()
    }

    class TraceBubbleMenu {
        <<Vue Component>>
        +traceInfo: object
        +position: object
        -activeId: string
        +sources: computed
        +handleToggle()
        emit: source-click
    }

    class ParagraphMenu {
        <<Vue Component>>
        +visible: boolean
        +position: object
        +paragraphTypeList: Array
        emit: command / change-type / add-below / close
    }

    class CollaborationStatus {
        <<Vue Component>>
        +provider: HocuspocusProvider
        +user: object
        emit: user-change
    }

    class SourceTrace {
        <<Tiptap Mark Extension>>
        +name: "sourceTrace"
        +attrs: id, content, materialCodes
        +renderHTML() → span.source-trace-text
    }

    class ColoredHighlight {
        <<Tiptap Mark Extension>>
        +name: "coloredHighlight"
        +attrs: color, entity, entityId, highlightType
        +renderHTML() → mark (entity) | span (keyword)
    }

    WordEditorComponent --> Toolbar
    WordEditorComponent --> TraceBubbleMenu
    WordEditorComponent --> ParagraphMenu
    WordEditorComponent --> CollaborationStatus
    WordEditorComponent --> SourceTrace : 注册扩展
    WordEditorComponent --> ColoredHighlight : 注册扩展
```

---

## 3. Props 接口详细说明

组件对外暴露以下 Props，接入方通过 Props 驱动编辑器行为：

```mermaid
classDiagram
    class Props {
        showToolbar: boolean = true
        showOutline: boolean = true
        toolbarConfig: ToolbarConfig = {}
        bottomBarConfig: BottomBarConfig
        initialContent: string = ""
        traceData: TraceData = {}
        entityData: EntityItem[] = []
        keywordList: KeywordItem[] = []
        paragraphTypeList: ParagraphType[] = [...]
        collabOptions: CollabOptions = null
    }

    class ToolbarConfig {
        groups: GroupsConfig
        buttons: ButtonsConfig
    }

    class GroupsConfig {
        clipboard: boolean = true
        text: boolean = true
        paragraph: boolean = true
        insert: boolean = true
        search: boolean = true
    }

    class ButtonsConfig {
        undo: boolean = true
        redo: boolean = true
        formatPainter: boolean = true
        clearFormat: boolean = true
        fontFamily: boolean = true
        fontSize: boolean = true
        bold: boolean = true
        italic: boolean = true
        underline: boolean = true
        strike: boolean = true
        textHighlight: boolean = true
        code: boolean = true
        styleGallery: boolean = true
        alignLeft: boolean = true
        alignCenter: boolean = true
        alignRight: boolean = true
        alignJustify: boolean = true
        lineHeight: boolean = true
        outdent: boolean = true
        indent: boolean = true
        bulletList: boolean = true
        orderedList: boolean = true
        blockquote: boolean = true
        codeBlock: boolean = true
        image: boolean = true
        table: boolean = true
        searchBtn: boolean = true
    }

    class BottomBarConfig {
        show: boolean = true
        wordCount: boolean = true
    }

    class TraceData {
        [paragraphIndex: string]: TraceItem[]
    }

    class TraceItem {
        id: string
        content: string
        materialTraceDtoList: MaterialItem[]
    }

    class MaterialItem {
        id: string
        title: string
        content: string
        code: number
    }

    class EntityItem {
        id: string
        content: string
        color: string
    }

    class KeywordItem {
        id: string
        text: string
        color: string
    }

    class CollabOptions {
        wsUrl: string
        documentName: string
    }

    Props --> ToolbarConfig
    Props --> BottomBarConfig
    Props --> TraceData
    TraceData --> TraceItem
    TraceItem --> MaterialItem
    Props ..> EntityItem
    Props ..> KeywordItem
    Props ..> CollabOptions
    ToolbarConfig --> GroupsConfig
    ToolbarConfig --> ButtonsConfig
```

### 3.1 Props 说明表

| Prop | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `showToolbar` | `Boolean` | `true` | 是否显示工具栏 |
| `showOutline` | `Boolean` | `true` | 是否显示大纲侧栏 |
| `toolbarConfig` | `Object` | `{}` | 工具栏分组/按钮显隐配置，见 §3.2 |
| `bottomBarConfig` | `Object` | `{show:true, wordCount:true}` | 底部状态栏配置 |
| `initialContent` | `String` | `''` | 初始 HTML 内容（协作模式下忽略） |
| `traceData` | `Object` | `{}` | 溯源数据，key 为段落索引，见 §7 |
| `entityData` | `Array` | `[]` | 实体高亮列表，每项 `{ id, content, color? }` |
| `keywordList` | `Array` | `[]` | 关键词高亮列表，每项 `{ id, text, color? }` |
| `paragraphTypeList` | `Array` | 见下 | 段落类型列表，用于段落菜单切换 |
| `collabOptions` | `Object` | `null` | 协作配置，`null` 表示禁用协作，见 §9 |

`paragraphTypeList` 默认值：
```javascript
[
  { value: 'paragraph', label: '正文' },
  { value: 'primary',   label: '一级标题' },
  { value: 'secondary', label: '二级标题' }
]
```

### 3.2 toolbarConfig 说明

`toolbarConfig` 分两层控制：

- **`groups`**：控制整组的显隐，隐藏一组时组内所有按钮及分隔线均消失
- **`buttons`**：控制单个按钮的显隐，可在组已显示的前提下精细控制

未传或部分未传时，未配置项默认全部显示。

```javascript
// 示例：隐藏搜索组，隐藏代码块按钮
toolbarConfig: {
  groups:  { search: false },
  buttons: { codeBlock: false }
}
```

---

## 4. Events 事件说明

组件通过 `$emit` 将用户操作数据向父组件上报：

| 事件 | 触发时机 | 参数结构 |
| --- | --- | --- |
| `focus` | 编辑器获得焦点 | `{ editor, event }` |
| `selection-change` | 用户选区变化 | `{ editor, from, to, empty }` |
| `document-change` | 文档内容变化 | `{ oldContent, newContent }` |
| `keyword-click` | 点击关键词高亮文本 | `{ id, text, color }` |
| `entity-click` | 点击实体高亮文本 | `{ id, content, color }` |
| `trace-click` | 点击溯源标注文本（气泡弹出时） | `{ traceId, content, materialCodes, materialTraceDtoList }` |
| `source-click` | 点击溯源气泡内某条素材 | `{ sourceId, code, title, content, traceId, traceContent }` |

```mermaid
sequenceDiagram
    participant User as 用户操作
    participant Component as WordEditorComponent
    participant Parent as 父组件

    User ->> Component: 点击溯源文本
    Component ->> Component: onEditorDomClick() 识别 .source-trace-badge
    Component ->> Component: showTraceBubble() 解析 materialCodes
    Component -->> Parent: emit('trace-click', traceInfo)
    Component ->> Component: 显示 TraceBubbleMenu

    User ->> Component: 点击气泡内素材条目
    Component ->> Component: TraceBubbleMenu.handleToggle()
    Component -->> Parent: emit('source-click', sourceInfo)
```

---

## 5. 工具栏功能详解

工具栏（`Toolbar.vue`）按功能分为五组，每组以分隔线区分，隐藏某组时其分隔线也随之消失。

### 5.1 工具栏分组总览

```mermaid
flowchart LR
    TB["工具栏 Toolbar"]
    TB --> G1["剪贴板组\nclipboard"]
    TB --> G2["文字组\ntext"]
    TB --> G3["段落组\nparagraph"]
    TB --> G4["插入组\ninsert"]
    TB --> G5["搜索组\nsearch"]

    G1 --> B1["撤销"]
    G1 --> B2["重做"]
    G1 --> B3["格式刷"]
    G1 --> B4["清除格式"]

    G2 --> B5["字体下拉"]
    G2 --> B6["字号下拉"]
    G2 --> B7["加粗 B"]
    G2 --> B8["斜体 I"]
    G2 --> B9["下划线 U"]
    G2 --> B10["删除线 S"]
    G2 --> B11["高亮"]
    G2 --> B12["行内代码"]

    G3 --> B13["样式库"]
    G3 --> B14["对齐四项"]
    G3 --> B15["行距下拉"]
    G3 --> B16["减少缩进"]
    G3 --> B17["增加缩进"]
    G3 --> B18["无序列表"]
    G3 --> B19["有序列表"]
    G3 --> B20["引用块"]
    G3 --> B21["代码块"]

    G4 --> B22["插入图片"]
    G4 --> B23["插入表格"]
    G4 --> B24["[表格上下文操作]"]

    G5 --> B25["查找替换"]
```

### 5.2 格式刷工作流程

格式刷激活后，下次选中文本即自动套用复制的格式，属于一次性操作。

```mermaid
sequenceDiagram
    participant U as 用户
    participant TB as Toolbar
    participant Ed as Editor

    U ->> TB: 点击格式刷按钮
    TB ->> TB: 读取当前光标处所有 Mark
    TB ->> TB: formatPainterActive = true（按钮高亮）
    TB ->> Ed: 注册 selectionUpdate 事件监听

    U ->> Ed: 选中目标文本
    Ed -->> TB: 触发 selectionUpdate
    TB ->> Ed: 将 copiedMarks 应用到选区
    TB ->> TB: formatPainterActive = false（解除激活）
    TB ->> Ed: 移除 selectionUpdate 监听
```

### 5.3 表格插入与上下文操作

表格插入通过可视化行列选择器（`InsertTableModal`）完成，插入后工具栏"插入组"会自动出现表格上下文操作行：

```mermaid
stateDiagram-v2
    [*] --> 普通状态: 光标不在表格内
    普通状态 --> 选择行列: 点击插入表格按钮
    选择行列 --> 普通状态: 取消
    选择行列 --> 表格活跃: 确认插入（rows × cols）

    表格活跃 --> 表格活跃: 左插列 / 右插列 / 上插行 / 下插行
    表格活跃 --> 表格活跃: 合并单元格（需选中多个）
    表格活跃 --> 表格活跃: 拆分单元格
    表格活跃 --> 普通状态: 删除整个表格
    表格活跃 --> 普通状态: 光标移出表格
```

---

## 6. 文档大纲

### 6.1 功能说明

大纲侧栏（`Outline.vue`）实时解析文档中的标题节点，以树形结构展示层级，支持点击跳转至对应位置。

- 由 `showOutline` prop 控制整体可见性
- 侧栏可通过切换按钮折叠/展开（折叠状态仅显示切换触发器图标）
- 大纲内容随文档变化实时更新（监听编辑器 `update` 事件）

### 6.2 大纲状态流

```mermaid
stateDiagram-v2
    [*] --> 隐藏: showOutline=false
    [*] --> 展开: showOutline=true

    展开 --> 折叠: 点击收起按钮
    折叠 --> 展开: 点击展开按钮

    展开 --> 展开: 文档更新 → 重新解析标题
    展开 --> 展开: 点击标题 → 滚动到对应位置
```

---

## 7. 溯源追踪

溯源追踪是本组件的核心扩展功能，实现了**将素材来源信息以视觉标注形式嵌入文档**，并支持用户点击查看和向上传递事件。

### 7.1 数据结构

```
traceData（Object）
└── "0"（段落索引，字符串）
    └── Array<TraceItem>
        ├── id: string           → 溯源项唯一标识
        ├── content: string      → 在文档中需要标注的文本片段
        └── materialTraceDtoList: Array<MaterialItem>
            ├── id: string       → 素材唯一标识
            ├── title: string    → 素材标题
            ├── content: string  → 素材内容摘录
            └── code: number     → 角标序号（决定上标显示的数字）
```

**示例**：
```javascript
traceData: {
  '0': [
    {
      id: 'trace-1',
      content: '溯源文本',
      materialTraceDtoList: [
        { id: 's1', title: '素材1·第一段', content: '来自素材1…', code: 1 },
        { id: 's2', title: '素材2·引用',  content: '来自素材2…', code: 2 }
      ]
    }
  ]
}
```

上述配置会将文档中出现的"溯源文本"标注为可点击状态，右上角显示两个上标 `¹²`。

### 7.2 溯源标记应用流程

```mermaid
flowchart TD
    A["traceData prop 变化\n或编辑器初始化完成"] -->|watch + 500ms 延迟| B["applyTraceMarks()"]

    B --> C["遍历 traceData 所有段落索引"]
    C --> D["取出该段落下所有 TraceItem"]
    D --> E["提取 item.content 作为搜索文本"]
    E --> F["计算 materialCodes\n取各素材 code 值，逗号拼接"]
    F --> G["在文档 DOM 中搜索匹配文本位置"]
    G --> H{是否找到匹配?}
    H -- 否 --> D
    H -- 是 --> I["是否已有 sourceTrace Mark?"]
    I -- 已有 --> D
    I -- 没有 --> J["构建 ProseMirror 事务\n添加 sourceTrace Mark\n写入 id / content / materialCodes"]
    J --> K["dispatch 事务至编辑器状态"]
    K --> D
```

### 7.3 溯源 DOM 结构（renderHTML）

`SourceTrace` 扩展将标注文本渲染为如下 HTML 结构：

```html
<!-- materialCodes = "1,2" 时，渲染两个上标 -->
<span class="source-trace-text" data-trace-id="…" data-material-codes="1,2">
  <span class="source-trace-content">溯源文本内容</span>
  <sup class="source-trace-badge">¹</sup>
  <sup class="source-trace-badge">²</sup>
</span>
```

- `.source-trace-content`：蓝色下划线文字，视觉上标识该段文字有来源
- `.source-trace-badge`：上标角标，数字对应 `MaterialItem.code`，一个素材一个角标

### 7.4 溯源气泡弹窗（TraceBubbleMenu）

点击溯源标注文字后，在文字附近显示浮动气泡弹窗，展示素材详情。

```mermaid
sequenceDiagram
    participant U as 用户
    participant W as WordEditorComponent
    participant B as TraceBubbleMenu

    U ->> W: 点击 .source-trace-badge 或 .source-trace-content
    W ->> W: onEditorDomClick() 定位到外层 .source-trace-text span
    W ->> W: showTraceBubble(spanEl, event)
    W ->> W: 读取 dataset.traceId / dataset.materialCodes
    W ->> W: 在 traceData 中查找完整 TraceItem
    W ->> W: 计算气泡弹窗坐标（相对视口）
    W ->> B: 设置 traceInfo + position，气泡可见

    B ->> B: 渲染折叠列表（每条素材一项）
    B ->> B: 默认展开第一条素材

    U ->> B: 点击某条素材标题
    B ->> B: 切换该条目展开/收起（activeId）
    B -->> W: emit('source-click', { sourceId, code, title, content, traceId, traceContent })
    W -->> Parent: emit('source-click', …)
```

气泡弹窗 UI 结构：

```
┌─────────────────────────────────┐
│  溯源信息   [素材数量角标]  [×] │  ← 标题栏
├─────────────────────────────────┤
│  ▼ ❶ 素材1·第一段               │  ← 折叠项（展开）
│    来自素材1的第一段摘录，       │
│    描述了相关背景信息。          │
├─────────────────────────────────┤
│  ▶ ❷ 素材2·引用                 │  ← 折叠项（收起）
└─────────────────────────────────┘
```

---

## 8. 关键词 & 实体高亮

### 8.1 高亮类型对比

| 特性 | 关键词高亮（keyword） | 实体高亮（entity） |
| --- | --- | --- |
| 输入 prop | `keywordList` | `entityData` |
| 视觉效果 | **文字颜色变化**（无背景） | **背景色高亮**（类似马克笔） |
| 默认颜色 | 红色 `#e53e3e` | 黄色 `rgba(255,212,0,0.3)` |
| 自定义颜色 | ✅ 每项可设 `color` | ✅ 每项可设 `color` |
| 渲染标签 | `<span data-kw-id>` | `<mark data-entity-id>` |
| 点击事件 | `keyword-click` | `entity-click` |
| 是否加粗 | ❌ 不加粗 | ❌ 不加粗 |

### 8.2 高亮应用流程

两种高亮均通过 `ColoredHighlight` Mark 扩展实现，通过 `highlightType` 属性区分，互不干扰：

```mermaid
flowchart LR
    A["watch: keywordList / entityData"] --> B

    subgraph B["applyKeywordHighlights()"]
        direction TB
        K1["移除所有 highlightType='keyword' 的 Mark"]
        K1 --> K2["遍历 keywordList\n搜索文档中的匹配文本"]
        K2 --> K3["添加 coloredHighlight Mark\nhighlightType='keyword'\ncolor=kw.color||'#e53e3e'"]
    end

    A --> C

    subgraph C["applyEntityHighlights()"]
        direction TB
        E1["移除所有 highlightType='entity' 的 Mark"]
        E1 --> E2["遍历 entityData\n搜索文档中的匹配文本"]
        E2 --> E3["添加 coloredHighlight Mark\nhighlightType='entity'\ncolor=entity.color"]
    end
```

### 8.3 点击事件识别逻辑

```mermaid
flowchart TD
    A["用户点击编辑区"] --> B["onEditorDomClick(e)"]
    B --> C{点击目标是 mark 元素?}

    C -- 否 --> D{点击目标是溯源元素?}
    D -- 是 --> E["showTraceBubble()"]
    D -- 否 --> F["关闭气泡 / 忽略"]

    C -- 是 --> G{data-entity 以 'kw-' 开头?}
    G -- 是（关键词）--> H["提取 data-kw-id\n和文字颜色"]
    H --> I["emit('keyword-click', { id, text, color })"]

    G -- 否（实体）--> J["提取 data-entity-id\n和背景颜色"]
    J --> K["emit('entity-click', { id, content, color })"]
```

---

## 9. 实时多用户协作

### 9.1 架构说明

协作功能基于 **Y.js（CRDT 算法）+ Hocuspocus WebSocket 服务端** 实现，Tiptap 通过 `@tiptap/extension-collaboration` 和 `@tiptap/extension-collaboration-cursor` 两个扩展接入。

```mermaid
flowchart LR
    subgraph Client A
        WE_A["WordEditorComponent\n用户A"]
        Prov_A["HocuspocusProvider\n（Y.Doc）"]
    end

    subgraph Client B
        WE_B["WordEditorComponent\n用户B"]
        Prov_B["HocuspocusProvider\n（Y.Doc）"]
    end

    subgraph Server
        HP["Hocuspocus Server\n（WebSocket）"]
    end

    WE_A <--> Prov_A
    WE_B <--> Prov_B
    Prov_A <-->|"WebSocket\n(YDoc CRDT 增量同步)"| HP
    Prov_B <-->|"WebSocket\n(YDoc CRDT 增量同步)"| HP
```

### 9.2 协作配置

协作功能通过 `collabOptions` prop 开启，不传（`null`）则完全禁用，不引入任何协作相关代码逻辑：

```javascript
// 禁用协作（默认）
collabOptions: null

// 开启协作
collabOptions: {
  wsUrl: 'ws://localhost:8000',   // Hocuspocus 服务端 WebSocket 地址
  documentName: 'doc-abc-123'     // 多人共同编辑同一个文档的唯一标识
}
```

### 9.3 协作初始化流程

```mermaid
sequenceDiagram
    participant App as 父应用
    participant WE as WordEditorComponent (setup)
    participant WS as HocuspocusProviderWebsocket
    participant HP as HocuspocusProvider
    participant TE as Tiptap Editor

    App ->> WE: 传入 collabOptions

    WE ->> WS: new HocuspocusProviderWebsocket({ url })
    WE ->> HP: new HocuspocusProvider({ websocketProvider, name })
    WE ->> HP: provider.attach()

    WE ->> TE: 注册 Collaboration 扩展（绑定 Y.Doc）
    WE ->> TE: 注册 CollaborationCursor 扩展（绑定 Awareness）
    Note over TE: StarterKit 禁用内置 History\n（由 Y.js 接管撤销/重做）

    TE -->> HP: 用户操作 → 增量 YDoc 变更
    HP -->> WS: 通过 WebSocket 推送
    WS -->> HP: 接收其他用户的变更
    HP -->> TE: 合并 CRDT 操作 → 更新文档
```

### 9.4 协作状态栏（CollaborationStatus）

协作开启时，编辑器顶部显示协作状态栏，展示当前用户信息和连接状态：

```
┌──────────────────────────────────────────────────────┐
│ 🟢 已连接  |  未同步变更: 0        [断开连接] [重连] │
│                                                       │
│  [●] 张三   ← 点击展开颜色选择盘 + 用户名输入框       │
└──────────────────────────────────────────────────────┘
```

- **连接状态**：绿色/红色圆点 + 文字标签
- **未同步变更数**：实时显示 Y.Doc 未推送的变更数量
- **用户信息区**：显示头像（取名字首字母）、标识色圆点；点击展开颜色选择和用户名修改
- **协作光标**：其他在线用户的光标以彩色竖线 + 姓名标签实时呈现在编辑区

### 9.5 协作用户信息持久化

用户名和标识色保存在 `localStorage`（key: `collab-user`），下次打开编辑器自动读取，避免重复设置。

---

## 10. 段落智能管理

### 10.1 段落拖拽手柄

编辑器内每个段落（在鼠标悬停时）左侧会出现拖拽手柄（`⠿` 图标）：

- **拖拽**：按住拖拽进行段落排序，释放时根据放置位置重新排列段落顺序
- **点击**：弹出段落操作菜单（见 §10.2）

```mermaid
stateDiagram-v2
    [*] --> 隐藏: 鼠标不在段落上
    隐藏 --> 显示: 鼠标移入段落区域
    显示 --> 隐藏: 鼠标移出

    显示 --> 拖拽中: mousedown + dragstart
    拖拽中 --> 拖拽指示线可见: dragover（计算插入位置）
    拖拽指示线可见 --> 完成排序: drop（执行段落移动事务）
    完成排序 --> 显示

    显示 --> 菜单打开: click
    菜单打开 --> 显示: 菜单关闭
```

### 10.2 段落操作菜单（ParagraphMenu）

点击拖拽手柄后，在手柄附近弹出浮动菜单（`Teleport` 至 `body`），包含以下操作：

| 操作 | 说明 |
| --- | --- |
| **复制** | 将当前段落 HTML 内容复制到剪贴板 |
| **删除** | 删除当前段落；若为最后一段则弹出确认对话框 |
| **切换类型** | 从 `paragraphTypeList` 中选择段落类型（正文/一级标题/二级标题等） |
| **下方添加** | 在当前段落正下方插入指定类型的新空白段落 |
| **AI 润色** | 触发 AI 润色命令（由外部实现，组件负责发出命令） |
| **AI 扩写** | 触发 AI 扩写命令 |
| **AI 缩写** | 触发 AI 缩写命令 |

```mermaid
flowchart TD
    A["点击拖拽手柄"] --> B["handleParagraphMenuClick(event)"]
    B --> C["定位当前段落节点位置（currentParagraphPos）"]
    C --> D["计算菜单坐标（element.getBoundingClientRect）"]
    D --> E["paragraphMenuVisible = true\n菜单通过 Teleport 渲染至 body"]

    E --> F{用户选择操作}
    F -->|copy| G["window.navigator.clipboard.writeText(HTML)"]
    F -->|delete| H{是最后一段?}
    H -- 否 --> I["deleteNode 事务"]
    H -- 是 --> J["showConfirm() → 用户确认后删除"]
    F -->|切换类型| K["setNode 事务（paragraph/heading）"]
    F -->|下方添加| L["在 currentPos 后插入新节点事务"]
    F -->|polish/expand/shrink| M["emit 或调用外部 AI 接口"]
```

---

## 11. 查找替换

查找替换面板（`SearchReplace.vue`）由工具栏搜索按钮（或 `Ctrl+H`）触发，展开于工具栏下方。

```mermaid
flowchart LR
    A["用户输入搜索词"] --> B["实时标记所有匹配位置\n（装饰层，不修改文档）"]
    B --> C["显示匹配数 N / M"]
    C --> D{用户操作}
    D --> E["上一处 / 下一处\n（跳转光标）"]
    D --> F["替换当前\n（替换选中匹配项）"]
    D --> G["全部替换\n（批量事务替换）"]
    D --> H["关闭面板\n（清除所有高亮标记）"]
```

---

## 12. 图片处理

### 12.1 插入方式

| 方式 | 触发 | 说明 |
| --- | --- | --- |
| 本地上传 | 工具栏"插入图片"按钮 | 弹出系统文件选择框，读取为 Base64 内联 |
| 拖拽上传 | 将文件拖入编辑区 | `onWrapperDrop()` 处理，同样转换为 Base64 内联 |

### 12.2 图片调整大小

使用自定义扩展 `ResizableImage`，替代 Tiptap 默认的 `Image` 扩展，支持：

- 图片四角/四边拖拽调整尺寸
- 保存 `width` 属性至文档节点

---

## 13. 底部状态栏

底部状态栏由 `bottomBarConfig` prop 控制：

| 配置项 | 类型 | 说明 |
| --- | --- | --- |
| `show` | `Boolean` | 是否显示状态栏（`false` 则整栏隐藏） |
| `wordCount` | `Boolean` | 是否显示字数统计（统计文档纯文本字符数） |

状态栏还包含一个**状态提示区**（`statusHint`），根据当前操作显示对应文字（如"已保存"、"编辑中"等）。

---

## 14. 数据流总览

```mermaid
flowchart TD
    subgraph Props["Props 输入"]
        P1[initialContent]
        P2[traceData]
        P3[entityData]
        P4[keywordList]
        P5[collabOptions]
        P6[toolbarConfig / showToolbar / showOutline]
    end

    subgraph Core["核心状态（WordEditorComponent）"]
        S1[Tiptap Editor 实例]
        S2[ProseMirror 文档状态]
    end

    subgraph Render["渲染输出"]
        R1[Toolbar]
        R2[Outline]
        R3[EditorContent]
        R4[TraceBubbleMenu]
        R5[ParagraphMenu]
        R6[CollaborationStatus]
    end

    subgraph Events["Events 输出"]
        E1[focus]
        E2[selection-change]
        E3[document-change]
        E4[keyword-click]
        E5[entity-click]
        E6[trace-click]
        E7[source-click]
    end

    P1 -->|mounted| S1
    P2 -->|watch → applyTraceMarks| S2
    P3 -->|watch → applyEntityHighlights| S2
    P4 -->|watch → applyKeywordHighlights| S2
    P5 -->|setup → HocuspocusProvider| S1
    P6 --> R1
    P6 --> R2

    S1 --> R1
    S1 --> R2
    S1 --> R3
    S2 --> R3

    S1 -->|onFocus| E1
    S1 -->|onSelectionUpdate| E2
    S1 -->|onUpdate| E3

    R3 -->|click: mark[kw]| E4
    R3 -->|click: mark[entity]| E5
    R3 -->|click: trace| R4
    R4 -->|trace-click| E6
    R4 -->|source-click| E7
```

---

## 15. 生命周期与初始化

```mermaid
sequenceDiagram
    participant Vue as Vue 生命周期
    participant WE as WordEditorComponent
    participant Editor as Tiptap Editor
    participant Collab as HocuspocusProvider

    Vue ->> WE: setup()
    WE ->> Collab: 若 collabOptions != null：创建 WS + Provider
    WE ->> Editor: useEditor() / createEditor()\n注册所有扩展（含可选协作扩展）

    Vue ->> WE: mounted()
    WE ->> WE: 注册 document click 事件（高亮/溯源点击识别）
    WE ->> WE: 注册 mousemove（段落手柄定位）
    WE ->> WE: watch: traceData（立即执行）→ applyTraceMarks

    Note over WE,Editor: 编辑器 onFocus 触发
    WE ->> Editor: setContent(initialContent)（非协作模式）
    WE ->> WE: applyTraceMarks() / applyEntityHighlights() / applyKeywordHighlights()

    Vue ->> WE: beforeUnmount()
    WE ->> Collab: provider.destroy() + socket.destroy()
    WE ->> WE: 移除 document 事件监听
    WE ->> Editor: editor.destroy()
```

---

## 16. 错误处理与性能

### 16.1 错误处理

| 模块 | 场景 | 处理策略 |
| --- | --- | --- |
| 编辑器初始化 | 编辑器实例未就绪时调用方法 | 通过 `editor?.` 可选链防御，等待 `onFocus` 再执行初始化 |
| 溯源标记应用 | 文档中找不到匹配文本 | 静默跳过，不添加 Mark，不报错 |
| 溯源标记应用 | 文本已有 Mark | 幂等检测，重复应用时跳过 |
| 段落删除 | 删除最后一段 | `showConfirm()` 拦截，用户确认才执行 |
| 图片上传 | 文件读取失败 | FileReader.onerror 捕获，调用 `showMessage()` 提示 |
| 协作连接 | WebSocket 断开 | Hocuspocus 自动重连，状态栏展示连接状态 |
| 协作连接 | collabOptions 为 null | `if (props.collabOptions)` 门控，完全不创建协作对象 |

### 16.2 性能优化

| 模块 | 措施 | 说明 |
| --- | --- | --- |
| 溯源/高亮应用 | **防抖 300~500ms** | 避免频繁操作触发重复 Mark 计算 |
| 段落手柄 | **requestAnimationFrame 节流** | mousemove 频繁触发，通过 rAF 降频 |
| 段落菜单 / 气泡弹窗 | **`v-if` + `Teleport` 渲染** | 不可见时不占用 DOM，弹窗挂载至 body 避免 z-index 问题 |
| 协作 | **CRDT 增量同步** | 仅传输 diff，不传输全量文档 |
| 事件监听 | **beforeUnmount 清理** | 防止内存泄漏 |
| Mark 移除 | **类型隔离移除** | 关键词/实体两类 Mark 分别管理，互不清除 |

---

## 17. 使用示例

### 17.1 基础使用

```vue
<template>
  <WordEditorComponent
    :initial-content="content"
    :trace-data="traceData"
    :entity-data="entityData"
    :keyword-list="keywordList"
    @keyword-click="onKeywordClick"
    @source-click="onSourceClick"
  />
</template>

<script>
import WordEditorComponent from './WordEditorComponent.vue'

export default {
  components: { WordEditorComponent },
  data() {
    return {
      content: '<p>文档内容</p>',
      traceData: {
        '0': [{
          id: 'trace-1',
          content: '溯源文本',
          materialTraceDtoList: [
            { id: 's1', title: '素材标题', content: '素材摘录内容', code: 1 }
          ]
        }]
      },
      entityData: [
        { id: 'e1', content: '重要实体', color: 'rgba(255, 160, 0, 0.2)' }
      ],
      keywordList: [
        { id: 'kw1', text: '关键词', color: '#e53e3e' }
      ]
    }
  },
  methods: {
    onKeywordClick(kw)   { console.log('点击关键词', kw) },
    onSourceClick(src)   { console.log('点击素材', src)  }
  }
}
</script>
```

### 17.2 开启协作

```vue
<WordEditorComponent
  :collab-options="{ wsUrl: 'ws://your-server:8000', documentName: 'doc-001' }"
/>
```

### 17.3 自定义工具栏

```vue
<!-- 隐藏整个搜索组，隐藏代码块和行内代码按钮 -->
<WordEditorComponent
  :toolbar-config="{
    groups:  { search: false },
    buttons: { codeBlock: false, code: false }
  }"
/>

<!-- 最简工具栏：只保留剪贴板组和文字组 -->
<WordEditorComponent
  :toolbar-config="{
    groups: { paragraph: false, insert: false, search: false }
  }"
/>
```

### 17.4 隐藏大纲与工具栏

```vue
<WordEditorComponent
  :show-toolbar="false"
  :show-outline="false"
  :bottom-bar-config="{ show: false }"
/>
```

---

## 附录

### A. 自定义 Tiptap 扩展列表

| 扩展文件 | 类型 | 功能 |
| --- | --- | --- |
| `sourceTrace.js` | Mark | 溯源标注，渲染带上标角标的可点击文本 |
| `coloredHighlight.js` | Mark | 关键词（颜色文字）和实体（背景高亮）两用 Mark |
| `fontFamily.js` | Mark | 自定义字体族 |
| `fontSize.js` | Mark | 自定义字号（支持 pt 和中文字号） |
| `lineHeight.js` | Node Attr | 段落/标题行距 |
| `indent.js` | Node Attr | 段落缩进（Tab/Shift+Tab） |
| `resizableImage.js` | Node | 可拖拽调整尺寸的图片节点 |

### B. CSS 类名速查

| 类名 | 元素 | 说明 |
| --- | --- | --- |
| `.we-editor-layout` | 最外层容器 | 整个编辑器布局根节点 |
| `.we-toolbar-float-wrap` | 工具栏容器 | 包裹 Toolbar + SearchReplace |
| `.we-outline-sidebar-wrap` | 大纲侧栏 | `.open` / `.closed` 控制展开折叠 |
| `.we-editor-content` | 编辑区 | Tiptap `EditorContent` 挂载点 |
| `.source-trace-text` | 溯源文本外层 | 包含内容 span + 上标角标 |
| `.source-trace-badge` | 溯源角标 | `<sup>` 上标，样式：蓝底白字圆角 |
| `.we-drag-handle` | 拖拽手柄 | 绝对定位，鼠标悬停段落时出现 |
| `.we-drop-indicator` | 拖拽放置指示线 | 水平线，跟随拖拽位置 |
| `.collab-status-bar` | 协作状态栏 | 协作开启时显示于工具栏上方 |
