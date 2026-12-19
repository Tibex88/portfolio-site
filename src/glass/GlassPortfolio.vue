<script setup lang="ts">
import { computed, nextTick, watch, ref, onMounted, onUnmounted } from 'vue'
import { ArrowDown, ArrowUpRight, ArrowUp, BriefcaseBusiness, Check, ChevronLeft, ChevronRight, CodeXml, Download, FolderOpen, Image as Picture, Mail, Network, Plus, Route, Activity, X } from 'lucide-vue-next'
import { projects, experience, skillGroups, infoCards, hero } from '@/data/siteContent'
import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
import GlassScene from './GlassScene'
import GlassSurface from './GlassSurface.vue'
import LiquidPointer from './LiquidPointer.vue'
import { timelineColor, useBackgrounds } from './backgrounds'

const { options, active: saved, add, remove, choose, busy, message } = useBackgrounds()
const picker = ref<HTMLDialogElement>()
const upload = ref<HTMLInputElement>()
const scroller = ref<HTMLElement>()
const selected = ref('home')
const link = (id: string) => infoCards.find(item => item.id === id)?.href
const navigation = [
  { id: 'home', title: 'Top', icon: ArrowUp },
  { id: 'projects', title: 'Projects', icon: FolderOpen },
  { id: 'experience', title: 'Experience', icon: BriefcaseBusiness },
  { id: 'skills', title: 'Skills', icon: CodeXml },
  { id: 'contact', title: 'Contact', icon: Mail },
]

function updateSection() {
  const el = scroller.value!
  const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
  const visible = navigation.filter(item => document.getElementById(item.id)!.getBoundingClientRect().top < el.clientHeight * .32)
  selected.value = atEnd ? 'contact' : visible.at(-1)?.id ?? 'home'
}
onMounted(updateSection)

// Keep the lens on the requested tab while other sections scroll past.
let settleTimer: number | undefined
function trackScroll() {
  if (settleTimer === undefined) updateSection()
  else waitForScrollToSettle()
}

function waitForScrollToSettle() {
  window.clearTimeout(settleTimer)
  settleTimer = window.setTimeout(() => {
    settleTimer = undefined
    updateSection()
  }, 160)
}
onUnmounted(() => window.clearTimeout(settleTimer))

function go(id: string) {
  const section = document.getElementById(id)!
  selected.value = id
  waitForScrollToSettle()
  section.scrollIntoView({ block: 'start' })
  section.focus({ preventScroll: true })
}
const preview = ref<string>()
const active = computed(() => options.value.find(item => item.id === preview.value) ?? saved.value)
const dotColor = ref('#888888')
watch(active, async background => {
  const color = await timelineColor(background)
  if (background === active.value) dotColor.value = color
}, { immediate: true })

// Keep the current wallpaper in the first slot without reordering on preview.
const firstChoice = ref<string>()
const filmstrip = computed(() => {
  const first = options.value.find(item => item.id === firstChoice.value) ?? saved.value
  return [first, ...options.value.filter(item => item !== first)]
})
const hasUploads = computed(() => options.value.some(item => item.custom))
const gallery = ref<HTMLElement>()
const canScrollBack = ref(false)
const canScrollForward = ref(false)

function updateArrows() {
  const el = gallery.value!
  canScrollBack.value = el.scrollLeft > 1
  canScrollForward.value = el.scrollLeft + el.clientWidth < el.scrollWidth - 1
}

watch(options, () => {
  if (picker.value?.open) updateArrows()
}, { flush: 'post' })

function pageGallery(direction: number) {
  const el = gallery.value!
  el.scrollBy({ left: direction * el.clientWidth, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

function resetFilmstrip() {
  gallery.value!.scrollLeft = 0
  updateArrows()
}

async function openPicker() {
  preview.value = firstChoice.value = undefined
  await nextTick()
  picker.value?.showModal()
  resetFilmstrip()
}

function finishPicker() {
  choose(active.value.id)
  picker.value?.close()
}

async function importImages() {
  const input = upload.value!
  const files = Array.from(input.files ?? [])
  input.value = ''
  if (!files.length) return
  const id = await add(files)
  if (id && picker.value?.open) {
    firstChoice.value = preview.value = id
    await nextTick()
    resetFilmstrip()
  }
}
</script>

<template>
  <GlassScene class="liquid" :backdrop="active.url" :colors="active.colors" :dim="active.custom ? .49 : .24">
    <div class="scroll" ref="scroller" @scroll.passive="trackScroll">
      <main>
        <section id="home" tabindex="-1">
          <header>
            <strong>{{ hero.titleTop }} {{ hero.titleBottom }}<span>.</span></strong>
            <GlassSurface as="a" shape="pill" :href="link('contact')">Get in touch <ArrowUpRight :size="18"/></GlassSurface>
          </header>
          <div class="intro">
            <small>Software engineer</small>
            <h1>Backend systems<br>&amp; AI research</h1>
            <p>I’m Tibebe. I build backend services for logistics, healthcare and commerce, and tools for researchers at iCog Labs.</p>
            <div class="actions">
              <GlassSurface as="button" shape="pill" tone="accent" @click="go('projects')">Selected work <ArrowDown :size="17"/></GlassSurface>
              <GlassSurface as="button" shape="pill" @click="go('experience')">Experience <ArrowDown :size="17"/></GlassSurface>
            </div>
          </div>
        </section>

        <section id="projects" tabindex="-1">
          <h2>Selected projects</h2>
          <GlassSurface v-for="(project,i) in projects" :key="project.id" as="article" tone="neutral" class="project">
            <div class="project-heading">
              <component :is="[Route, Activity, Network][i]" :size="56" :stroke-width="1.5" aria-hidden="true"/>
              <div>
                <small>{{ project.timeline }} · {{ project.role }}</small>
                <h3>{{ project.title }}</h3>
              </div>
            </div>
            <p>{{ project.summary }}</p>
            <strong>Impact</strong>
            <p>{{ project.impact }}</p>
            <ul class="chips" aria-label="Technologies">
              <li glass="" data-lens-tag v-for="tech in project.stack" :key="tech">{{ tech }}</li>
            </ul>
          </GlassSurface>
        </section>

        <section id="experience" tabindex="-1">
          <div v-for="job in experience" :key="job.id">
            <h2>Engineering at {{ job.company }}</h2>
            <GlassSurface as="article" tone="neutral" class="job">
              <small>{{ job.timeline }}</small>
              <h3>{{ job.role }}</h3>
              <p>{{ job.summary }}</p>
              <div class="timeline" :style="{ '--dot-color': dotColor }">
                <div v-for="area in job.areas" :key="area.title">
                  <span glass="" class="timeline-dot" aria-hidden="true"></span>
                  <h4>{{ area.title }}</h4>
                  <ul><li v-for="point in area.points" :key="point">{{ point }}</li></ul>
                </div>
              </div>
            </GlassSurface>
          </div>
        </section>

        <section id="skills" tabindex="-1">
          <h2>Tools I work with</h2>
          <GlassSurface tone="neutral" class="skills">
            <div v-for="group in skillGroups" :key="group.id">
              <h4>{{ group.title }}</h4>
              <ul class="chips"><li glass="" data-lens-tag v-for="item in group.items" :key="item">{{ item }}</li></ul>
            </div>
          </GlassSurface>
        </section>

        <footer id="contact" tabindex="-1">
          <h2><a :href="link('contact')">{{ link('contact')?.replace('mailto:', '') }}</a></h2>
          <div class="actions">
            <GlassSurface as="a" shape="pill" :href="link('CV')" target="_blank" rel="noopener"><Download :size="17"/>View CV</GlassSurface>
            <a v-for="item in infoCards.filter(item => item.href?.startsWith('https:'))" :key="item.id"
              :href="item.href" target="_blank" rel="noopener">{{ item.value }} <ArrowUpRight :size="16"/></a>
          </div>
        </footer>
      </main>
    </div>
    <div class="dock-wrap">
      <GlassSurface as="nav" shape="pill" class="dock" aria-label="Portfolio sections">
        <span glass="" aria-hidden="true" class="tab-indicator"
          :style="{ translate: navigation.findIndex(item => item.id === selected) * 100 + '%' }" />
        <button v-for="item in navigation" :key="item.id" :title="item.title" :aria-label="item.title"
          :aria-current="selected === item.id ? 'location' : undefined" @click="go(item.id)">
          <component :is="item.icon" :size="22"/><span>{{ item.title }}</span>
        </button>
      </GlassSurface>
      <GlassSurface as="button" shape="circle" class="backgrounds" aria-label="Backgrounds"
        title="Backgrounds" @click="openPicker"><Picture :size="22"/></GlassSurface>
    </div>
    <ThemeSwitcher glass-style />
    <LiquidPointer />
    <dialog ref="picker" aria-labelledby="wall-title" @click.self="picker?.close()" @close="preview = undefined">
      <GlassSurface tone="smoke" class="library">
        <header>
          <h3 id="wall-title">Backgrounds</h3>
          <template v-if="hasUploads">
            <button aria-label="Previous backgrounds" :disabled="!canScrollBack" @click="pageGallery(-1)"><ChevronLeft :size="18"/></button>
            <button aria-label="Next backgrounds" :disabled="!canScrollForward" @click="pageGallery(1)"><ChevronRight :size="18"/></button>
          </template>
          <button autofocus aria-label="Cancel" @click="picker?.close()"><X :size="19"/></button>
        </header>
        <div ref="gallery" class="gallery" @scroll.passive="updateArrows">
          <div v-for="item in filmstrip" :key="item.id">
            <button class="choice" :aria-pressed="active.id === item.id" :title="item.name" @click="preview = item.id">
              <span :style="{ backgroundImage: item.colors ? 'linear-gradient(135deg,'+item.colors.split(' ').join(',')+')' : undefined }">
                <img v-if="!item.colors" :src="item.url" alt="" />
                <Check v-if="active.id === item.id" :size="20" :stroke-width="3"/>
              </span>
              <b>{{ item.name }}</b>
            </button>
            <button v-if="item.custom" class="remove" :aria-label="'Remove '+item.name" @click="remove(item)"><X :size="15"/></button>
          </div>
          <button v-if="!hasUploads" class="choice add" :disabled="busy" @click="upload?.click()">
            <span><Plus :size="22"/></span><b>{{ busy ? 'Adding…' : 'Add images' }}</b>
          </button>
        </div>
        <input ref="upload" type="file" accept="image/*" multiple hidden @change="importImages"/>
        <div class="picker-actions">
          <p role="status">{{ message || active.name + (active.id === saved.id ? ' · Current' : ' · Preview') }}</p>
          <button v-if="hasUploads" class="upload" :disabled="busy" @click="upload?.click()">
            <Plus :size="16"/>{{ busy ? 'Adding…' : 'Add images' }}
          </button>
          <button class="done" :disabled="busy" @click="finishPicker">Done</button>
        </div>
      </GlassSurface>
    </dialog>
  </GlassScene>
</template>

<style scoped src="./portfolio.css"></style>
