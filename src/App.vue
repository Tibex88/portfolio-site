<script setup lang="ts">
import ThemeSwitcher from './components/ThemeSwitcher.vue'
</script>

<template>
  <RouterView />
  <ThemeSwitcher v-if="$route.name !== 'glass'" />
</template>
