<template>
  <div class="page-home">
    <main class="page-body">
      <WordEditorComponent
        :show-toolbar="true"
        :show-outline="true"
        :initial-content="initialContent"
        :trace-data="traceData"
        :entity-data="entityData"
        :keyword-list="keywordList"
        :bottom-bar-config="{ show: true, wordCount: true }"
        :toolbar-config="toolbarConfig"
        :collab-options="collabOptions"
        @focus="onFocus"
        @selection-change="onSelectionChange"
        @document-change="onDocChange"
        @keyword-click="onKeywordClick"
        @entity-click="onEntityClick"
        @trace-click="onTraceClick"
        @source-click="onSourceClick"
      />
    </main>
  </div>
</template>

<script>
import WordEditorComponent from '../WordEditorComponent.vue'

export default {
  name: 'Home',
  components: { WordEditorComponent },
  data() {
    return {
      /**
       * 协作配置：传 null 则禁用协作，传对象则启用
       * { wsUrl: 'ws://localhost:8000', documentName: 'default' }
       */
      collabOptions: null,

      /**
       * 工具栏可见性配置，不传默认全部显示
       * groups 中每个 key 对应一个工具组，设为 false 则隐藏整组
       * buttons 中每个 key 对应单个按钮，设为 false 则隐藏该按钮
       */
      toolbarConfig: {
        // groups: { clipboard: true, text: true, paragraph: true, insert: true, search: true },
        // buttons: { undo: true, redo: true, formatPainter: true, ... }
      },

      initialContent: `
        <h1>整编编辑器演示</h1>
        <h2>功能介绍</h2>
        <p>本编辑器基于 <strong>Tiptap</strong> 构建，支持丰富的文档编辑功能。</p>
        <h2>溯源追踪</h2>
        <p>溯源文本会以蓝色下划线高亮显示，点击可查看来源信息。同一段话可以有多处溯源标注。</p>
        <h2>关键词高亮</h2>
        <p>关键词会自动在文档中高亮标注，方便快速定位重要内容。</p>
      `,
      traceData: {
        '0': [
          {
            id: 'trace-1',
            content: '溯源文本',
            materialTraceDtoList: [
              { id: 's1', title: '素材1·第一段', content: '来自素材1的第一段摘录，描述了相关背景信息。', code: 1 },
              { id: 's2', title: '素材2·引用',  content: '来自素材2的内容，与上文存在关联。',         code: 2 }
            ]
          },
          {
            id: 'trace-2',
            content: '多处溯源',
            materialTraceDtoList: [
              { id: 's3', title: '素材1·补充段', content: '同样来自素材1，与 trace-1 的序号相同。', code: 1 }
            ]
          },
          {
            id: 'trace-3',
            content: '来源信息',
            materialTraceDtoList: [
              { id: 's4', title: '素材3·摘录A', content: '来自素材3的内容片段A。', code: 3 },
              { id: 's5', title: '素材3·摘录B', content: '来自素材3的内容片段B。', code: 3 },
              { id: 's6', title: '素材4·补充',  content: '来自素材4的补充说明。',  code: 4 }
            ]
          }
        ]
      },
      entityData: [
        { id: 'e1', content: '段落管理' },
        { id: 'e2', content: '大纲', color: 'rgba(255,160,0,0.2)' }
      ],
      keywordList: [
        { id: 'kw1', text: 'Tiptap' },
        { id: 'kw2', text: '关键词', color: '#0070f3' },
        { id: 'kw3', text: '溯源',   color: '#16a34a' }
      ]
    }
  },
  methods: {
    onFocus()                { console.log('[focus]') },
    onSelectionChange(e)     { console.log('[selection]', e.from, e.to) },
    onDocChange(e)           { console.log('[change]', e.newContent?.slice(0, 50)) },
    onKeywordClick(keyword)  { console.log('[keyword-click]',  keyword) },
    onEntityClick(entity)    { console.log('[entity-click]',   entity)  },
    onTraceClick(trace)      { console.log('[trace-click]',    trace)   },
    onSourceClick(source)    { console.log('[source-click]',   source)  }
  }
}
</script>
