import { Image } from '@tiptap/extension-image'
import { VueNodeViewRenderer } from '@tiptap/vue-3'
import ResizableImageView from '../components/ResizableImageView.vue'

export const ResizableImage = Image.extend({
  name: 'image',

  addAttributes() {
    return {
      ...this.parent?.(),
      width: {
        default: null,
        parseHTML: el =>
          el.getAttribute('width')
          || (el.style.width ? parseInt(el.style.width) : null)
          || null,
        renderHTML: attrs =>
          attrs.width ? { width: attrs.width, style: `width:${attrs.width}px` } : {}
      },
      height: {
        default: null,
        parseHTML: el =>
          el.getAttribute('height')
          || (el.style.height ? parseInt(el.style.height) : null)
          || null,
        renderHTML: attrs =>
          attrs.height ? { height: attrs.height, style: `height:${attrs.height}px` } : {}
      }
    }
  },

  addNodeView() {
    return VueNodeViewRenderer(ResizableImageView)
  }
})
