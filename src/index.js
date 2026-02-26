import WordEditorComponent from './WordEditorComponent.vue'
import Outline from './components/Outline.vue'
import { SourceTrace } from './extensions/sourceTrace.js'
import { ColoredHighlight, applyEntityHighlights, applyKeywordHighlights } from './extensions/coloredHighlight.js'
import { FontFamily } from './extensions/fontFamily.js'
import { FontSize }   from './extensions/fontSize.js'
import { LineHeight } from './extensions/lineHeight.js'
import { Indent }     from './extensions/indent.js'
// editor.css 由 WordEditorComponent.vue 内部导入，此处无需重复

export {
  WordEditorComponent, Outline,
  SourceTrace, ColoredHighlight, applyEntityHighlights, applyKeywordHighlights,
  FontFamily, FontSize, LineHeight, Indent
}
export default WordEditorComponent
