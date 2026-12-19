<script setup lang="ts">
import { usePortfolioStore } from '@/stores/portfolio'
import ProjectArt from './ProjectArt.vue'
const store = usePortfolioStore()
const captions: Record<string, string> = {
  'et-delivery': 'Dispatch & logistics',
  'Navi-Thera': 'Virtual care & scheduling',
  ebp: 'Shopping & recommendations',
}
function openProject(id: string) {
  store.setSelectedProject(id)
  store.openOverlay('project')
}
</script>

<template>
  <section class="canvas" aria-label="Selected projects">
    <button v-for="(project, i) in store.projectItems" :key="project.id"
      class="print" :class="project.id" @click="openProject(project.id)" aria-haspopup="dialog">
      <ProjectArt :id="project.id" />
      <span class="lettering">
        <span class="meta">Fig. 0{{ i+1 }} &nbsp; <span class="accent">✦</span> &nbsp; {{ project.timeline }}</span>
        <svg viewBox="0 0 650 158" aria-hidden="true">
          <text x="10" y="145" textLength="630" lengthAdjust="spacingAndGlyphs">{{ project.title.trim() }}</text>
        </svg>
        <span class="sr-only">{{ project.title }}</span>
        <span class="caption">{{ captions[project.id] }}</span>
        <span class="action">View project <span class="accent" aria-hidden="true">↗</span></span>
      </span>
    </button>
  </section>
</template>
