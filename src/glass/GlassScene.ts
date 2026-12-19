import { defineComponent, h } from 'vue'
import './vendor/liquid-glass.js'

// Render the web component directly, without changing Vue's global compiler options.
export default defineComponent({
  name: 'GlassScene',
  props: {
    backdrop: { type: String, default: 'aurora' },
    dim: { type: Number, default: 0.15 },
    still: Boolean
  },
  setup(props, { slots }) {
    return () => h('liquid-glass', {
      backdrop: props.backdrop,
      dim: String(props.dim),
      'reduce-motion': props.still ? '' : undefined
    }, slots.default?.())
  }
})
