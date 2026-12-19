<script setup lang="ts">
defineProps<{ loop?: boolean }>()
</script>

<template>
  <span class="ink-label">
    <slot />
    <svg viewBox="0 0 160 44" preserveAspectRatio="none" aria-hidden="true">
      <path class="ink" pathLength="1" :d="loop
        ? 'M125 6C79 -5 1 11 6 30S161 46 154 15C150 1 91 0 56 9'
        : 'M4 36Q44 29 153 29L50 40Q101 35 146 38'" />
    </svg>
  </span>
</template>
