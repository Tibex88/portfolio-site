<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'

const pointer = ref<HTMLElement>()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const fine = matchMedia('(any-pointer: fine)')
let x = 0, y = 0, previous = 0, timer = 0

// Opposing red and green gradients pull pixels toward the center of the lens.
const displacement = 'data:image/svg+xml,' + encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" width="27" height="27">
    <linearGradient id="x"><stop stop-color="red"/><stop offset="1"/></linearGradient>
    <linearGradient id="y" x2="0" y2="1"><stop stop-color="lime"/><stop offset="1"/></linearGradient>
    <rect width="27" height="27" fill="url(#x)"/>
    <rect width="27" height="27" fill="url(#y)" style="mix-blend-mode:screen"/>
  </svg>`)

function hide() {
  pointer.value!.hidden = true
  previous = 0
}

function move(event: PointerEvent) {
  const target = event.target
  if (event.pointerType !== 'mouse' || !fine.matches || reduced.matches ||
      !(target instanceof Element) || target.closest('dialog, input, textarea, [contenteditable]')) {
    hide()
    return
  }
  const control = target.closest('button, a, summary')
  if (!control && target.closest('p, li, h1, h2, h3, h4, small, strong')) {
    hide()
    return
  }

  const el = pointer.value!
  const dx = event.clientX - x, dy = event.clientY - y
  const dt = previous ? event.timeStamp - previous : Infinity
  x = event.clientX
  y = event.clientY
  previous = event.timeStamp
  el.hidden = false
  el.style.translate = `${x}px ${y}px`
  el.classList.toggle('hovering', !!control)
  el.classList.toggle('pressed', !!(event.buttons & 1))
  const stretch = dt > 0 && dt < 90 && event.type === 'pointermove'
    ? Math.min(.5, Math.hypot(dx, dy) / Math.max(dt, 8) * .36) : 0
  el.style.setProperty('--angle', Math.atan2(dy, dx) + 'rad')
  el.style.scale = `${1 + stretch} ${1 / Math.sqrt(1 + stretch)}`
  clearTimeout(timer)
  timer = window.setTimeout(() => { el.style.scale = '1 1' }, 35)
}

const events = ['pointermove', 'pointerdown', 'pointerup'] as const
onMounted(() => {
  for (const name of events) window.addEventListener(name, move)
  window.addEventListener('blur', hide)
  document.documentElement.addEventListener('pointerleave', hide)
  reduced.addEventListener('change', hide)
})
onUnmounted(() => {
  clearTimeout(timer)
  for (const name of events) window.removeEventListener(name, move)
  window.removeEventListener('blur', hide)
  document.documentElement.removeEventListener('pointerleave', hide)
  reduced.removeEventListener('change', hide)
})
</script>

<template>
  <svg width="0" height="0" aria-hidden="true" style="position:absolute">
    <filter id="pointer-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
      <feImage :href="displacement" width="100%" height="100%" result="map"/>
      <feDisplacementMap in="SourceGraphic" in2="map" scale="5" xChannelSelector="R" yChannelSelector="G"/>
    </filter>
  </svg>
  <div ref="pointer" class="liquid-pointer" aria-hidden="true" hidden><span/></div>
</template>

<style scoped>
.liquid-pointer {
  position: fixed; top: -13.5px; left: -13.5px; width: 27px; height: 27px;
  pointer-events: none; z-index: 30; rotate: var(--angle); transition: scale .12s ease-out;
}
.liquid-pointer span {
  display: block; width: 100%; height: 100%; border-radius: 50%;
  backdrop-filter: url(#pointer-lens) saturate(1.2);
  background: radial-gradient(ellipse 24% 14% at 32% 16%, #fffd, transparent),
    linear-gradient(145deg, #fff3, transparent 52%, #aeeaff40);
  box-shadow: inset 1px 2px 2px #fffd, inset -1px -1px 3px #ceffffad,
    0 0 0 1px #ffffff8a, 0 2px 9px #0006;
  rotate: calc(-1 * var(--angle)); transition: scale .15s ease-out;
}
.liquid-pointer span::after {
  content: ''; position: absolute; inset: 11.5px; border-radius: 50%;
  background: white; box-shadow: 0 0 3px #000c;
}
.hovering span { scale: 1.22 }
.pressed span { scale: .78 }
</style>
