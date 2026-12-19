<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useRouter } from 'vue-router'

defineProps<{ glassStyle?: boolean; signalStyle?: boolean }>()

const themes = useRouter().getRoutes().filter(route => route.meta.theme)
const angleStep = 90 / Math.max(1, themes.length - 1)
// Three labeled options need 40px of vertical clearance at the top of the arc.
const radius = Math.max(themes.length === 3 ? 144 : 96, Math.ceil(30 / Math.sin(angleStep * Math.PI / 360)))
const open = ref(false)
const dock = ref<HTMLElement>()
const stamp = ref<HTMLButtonElement>()

function dismiss(event: Event) {
  if (!dock.value?.contains(event.target as Node)) open.value = false
}

function escape(event: KeyboardEvent) {
  if (!open.value) return
  event.stopPropagation()
  close()
}

function close() {
  open.value = false
  stamp.value?.focus()
}

onMounted(() => {
  document.addEventListener('pointerdown', dismiss)
  document.addEventListener('focusin', dismiss)
})
onUnmounted(() => {
  document.removeEventListener('pointerdown', dismiss)
  document.removeEventListener('focusin', dismiss)
})
</script>

<template>
  <nav ref="dock" :class="{ crystal: glassStyle, signal: signalStyle }" aria-label="Portfolio themes" @keydown.esc="escape">
    <button ref="stamp" :glass="glassStyle ? '' : undefined" aria-label="Themes" aria-controls="theme-options"
      :aria-expanded="open" @click="open = !open">
      <svg viewBox="0 0 72 72" aria-hidden="true">
        <defs>
          <path id="stamp-ring" d="M36 36m-24 0a24 24 0 1 1 48 0a24 24 0 1 1 -48 0"/>
        </defs>
        <text><textPath href="#stamp-ring" textLength="151">THEMES ✦ THEMES ✦ </textPath></text>
        <circle cx="36" cy="36" r="19" fill="none" stroke="currentColor"/>
        <path v-for="n in 8" :key="n" d="M33 21Q36 19 39 21L37 34H35Z" :transform="'rotate('+n*45+' 36 36)'"/>
      </svg>
    </button>
    <div id="theme-options" v-show="open" :style="{ '--radius': radius + 'px' }"
      :class="{ compact: themes.length > 3 }">
      <RouterLink v-for="(theme, i) in themes" :key="theme.path" :to="theme.path"
        :style="{ '--angle': (themes.length === 1 ? 45 : angleStep * i) + 'deg' }"
        @click="close">
        <span :glass="glassStyle ? '' : undefined">{{ theme.meta.theme }}</span>
        <b :glass="glassStyle ? '' : undefined" aria-hidden="true">
          <svg v-if="glassStyle || signalStyle" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">
            <path v-if="theme.name === 'home'" d="M12 2v20M2 12h20M5 5l14 14M19 5 5 19"/>
            <path v-else-if="theme.name === 'signal'" fill="none" d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15M10 10H14V14H10Z"/>
            <path v-else d="M12 1 23 12 12 23 1 12Z M12 6 18 12 12 18 6 12Z"/>
          </svg>
          <template v-else>{{ theme.meta.symbol }}</template>
        </b>
      </RouterLink>
    </div>
  </nav>
</template>

<style scoped>
nav {
  --size: 70px;
  position: fixed;
  z-index: 10;
  bottom: calc(18px + env(safe-area-inset-bottom));
  right: calc(16px + env(safe-area-inset-right));
  width: var(--size);
  height: var(--size);
  color: #090609;
}
button, b {
  display: grid;
  place-items: center;
  border: 2px solid currentColor;
  border-radius: 50%;
  background: var(--pink);
  box-shadow: 2px 3px currentColor;
}
button { box-sizing: border-box; width: 100%; height: 100%; transition: transform .35s }
button:hover { transform: rotate(16deg) }
button[aria-expanded=true] { transform: rotate(135deg) }
svg { width: 100%; fill: currentColor; font: bold 11px Arial, sans-serif; letter-spacing: 1.9px }
a {
  width: max-content;
  position: absolute;
  right: calc(50% - 24px);
  bottom: calc(50% - 24px);
  display: flex;
  align-items: center;
  gap: 8px;
  color: inherit;
  text-decoration: none;
  transform: rotate(calc(-1 * var(--angle))) translateY(calc(-1 * var(--radius))) rotate(var(--angle));
  transform-origin: calc(100% - 24px) 50%;
  animation: unfold .28s ease-out;
}
a span {
  color: var(--paper);
  background: #090609;
  font: 19px/1 var(--display);
  letter-spacing: .06em;
  padding: 6px 10px 4px;
  border-radius: 4px;
}
.compact a span {
  position: absolute;
  width: max-content;
  right: calc(-1 * var(--radius) * sin(var(--angle)));
  bottom: calc(60px + var(--radius) * (1 - cos(var(--angle))));
  pointer-events: none;
}
.compact a:not(:hover, :focus-visible) span { transform: scale(0) }
b { flex: none; width: 48px; height: 48px; background: var(--paper); font: 29px Arial, sans-serif }
a[aria-current=page] b::after {
  content: '✓';
  position: absolute;
  top: -4px;
  right: -4px;
  background: var(--pink);
  font: bold 14px/18px Arial, sans-serif;
  width: 21px;
  border-radius: 50%;
  text-align: center;
  border: 1px solid;
}
a:hover span { color: var(--pink) }
.signal { color: var(--accent); --pink: var(--accent) }
@media (any-pointer: fine) {
  .signal, .signal button, .signal a { cursor: var(--theme-cursor), crosshair }
}
.signal button, .signal b {
  background: #171719; border: 1px solid currentColor; box-shadow: 0 0 0 3px #1119;
}
.signal b svg { width: 22px }
.signal a { color: #f6f5ed }
.signal a span {
  background: #171719; border: 1px solid #616162; border-radius: 0;
  text-transform: uppercase; font: 11px/1.4 ui-monospace, monospace;
}
.signal a:is(:hover, [aria-current=page]) { color: var(--accent) }
.signal a[aria-current=page] b::after { color: #121213 }
/* Keep the circular panes stationary while the lettering rotates inside them. */
.crystal {
  color: white;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  text-shadow: 0 1px 5px #0009;
}
.crystal button, .crystal b, .crystal a span {
  --glass-chroma: .014;
  --glass-pull: 5;
  background: transparent;
  border: none;
  box-shadow: none;
  --glass-shadow: .7;
}
.crystal button {
  transform: none;
  cursor: pointer;
  padding: 0;
  --glass-depth: 1.2;
  --glass-ior: 1.48;
  --glass-clear-rim: 12;
  --glass-shadow: 1;
  box-shadow: inset 0 1px 2px #fffb, inset 0 -1px 2px #fff5, 0 4px 14px #0003;
}
.crystal button svg { width: 80%; filter: drop-shadow(0 1px 2px #0006) }
@media (max-width: 760px) {
  nav { --size: 62px; right: calc(12px + env(safe-area-inset-right)) }
}
.crystal svg { font-weight: 600; letter-spacing: 1.6px }
.crystal b svg { width: 24px; fill: none; filter: drop-shadow(0 1px 3px #0009) }
.crystal button:hover svg { transform: rotate(16deg) }
.crystal button[aria-expanded=true] svg { transform: rotate(135deg) }
.crystal a span {
  font-family: inherit;
  font-size: 14px;
  font-weight: 550;
  line-height: 1.2;
  white-space: nowrap;
  letter-spacing: 0;
  color: white;
  padding: 9px 15px;
  border-radius: 30px;
  backdrop-filter: blur(6px);
}
.crystal a:hover span { text-decoration: underline; text-underline-offset: 3px }
.crystal a[aria-current=page] b::after { color: white; background: transparent; border: none; text-shadow: 0 1px 4px #000a; top: -8px; right: -8px }
@media (prefers-reduced-motion: no-preference) {
  .crystal svg { transition: transform .35s }
}
@keyframes unfold { from { transform: scale(.3); opacity: 0 } }
@media (prefers-reduced-motion: reduce) {
  button { transition: none }
  a { animation: none }
}
</style>
