<script setup lang="ts">
import InkLabel from './InkLabel.vue'
import { ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { usePortfolioStore } from '@/stores/portfolio'

const store = usePortfolioStore()
const { activeOverlay, selectedProject: project } = storeToRefs(store)
const sheet = ref<HTMLDialogElement>()
watch(activeOverlay, value => {
  if (value) {
    sheet.value?.showModal()
    sheet.value?.scrollTo(0, 0)
  } else sheet.value?.close()
}, { flush: 'post' })
</script>

<template>
  <dialog ref="sheet" aria-labelledby="sheet-title" @close="store.closeOverlay()" @click.self="store.closeOverlay()">
    <article>
      <button autofocus @click="store.closeOverlay()">Close ×</button>
      <template v-if="activeOverlay === 'about'">
        <h2 id="sheet-title"><InkLabel>Tibebe Solomon</InkLabel></h2>
        <p v-for="line in store.aboutContent.paragraphs" :key="line">{{ line }}</p>
      </template>
      <template v-else-if="project">
        <h2 id="sheet-title"><InkLabel>{{ project.title }}</InkLabel></h2>
        <strong>{{ project.role }} <span class="accent">•</span> {{ project.timeline }}</strong>
        <h3>Summary</h3>
        <p>{{ project.summary }}</p>
        <h3>Impact</h3>
        <p>{{ project.impact }}</p>
        <h3>Technology</h3>
        <ul class="stack">
          <li v-for="tech in project.stack" :key="tech">{{ tech }}</li>
        </ul>
        <small>{{ project.tag.join(' / ') }}</small>
      </template>
    </article>
  </dialog>
</template>
