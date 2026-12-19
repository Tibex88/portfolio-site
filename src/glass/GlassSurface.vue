<script setup lang="ts">
withDefaults(defineProps<{
  as?: 'button' | 'a' | 'article' | 'div' | 'nav' | 'section'
  shape?: 'panel' | 'pill' | 'circle'
  tone?: 'clear' | 'smoke' | 'neutral' | 'accent'
}>(), { as: 'div', shape: 'panel', tone: 'clear' })
</script>

<template>
  <component :is="as" glass="" :type="as === 'button' ? 'button' : undefined"
    class="pane" :class="[shape, tone]"><slot /></component>
</template>

<style scoped>
.pane {
  box-sizing: border-box; color: inherit; font: inherit; background: transparent;
  padding: 0; border: none; text-decoration: none; --glass-pull: 5;
  --glass-chroma: .014; --glass-shadow: .7;
}
.panel { border-radius: 34px; --glass-press: 1; --glass-pull: 2 }
.pill, .circle { border-radius: 999px; display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px }
.pill { padding-inline: 22px }
.circle { width: 50px; height: 50px }
.neutral { --glass-tint: rgba(0,0,0,.54); --glass-frost: .34 }
.smoke { --glass-tint: backdrop-dark; --glass-frost: .34 }
.accent { --glass-tint: backdrop }
:where(a,button).pane { cursor: pointer; transition: box-shadow .18s }
:where(a,button).pane:hover { box-shadow: inset 0 0 20px #ffffff35 }
.pane:focus-visible { outline: 3px solid white; outline-offset: 3px }
</style>
