<script setup lang="ts">
import InkLabel from './InkLabel.vue'
import { usePortfolioStore } from '@/stores/portfolio'
const store = usePortfolioStore()
</script>

<template>
  <section class="record">
    <h2>Experience</h2>
    <article v-for="item in store.experienceItems" :key="item.id">
      <strong>{{ item.timeline }}</strong>
      <h3>{{ item.company }}</h3>
      <h4>{{ item.role }}</h4>
      <p>{{ item.summary }}</p>
      <details v-for="area in item.areas" :key="area.title">
        <summary><InkLabel>{{ area.title }}</InkLabel></summary>
        <ul><li v-for="point in area.points" :key="point">{{ point }}</li></ul>
      </details>
    </article>
  </section>
</template>
