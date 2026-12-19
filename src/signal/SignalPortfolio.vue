<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { BriefcaseBusiness, ChevronUp, FolderCode, Mail, Scan, Terminal } from 'lucide-vue-next'
import { aboutOverlay, experience, hero, infoCards, projects, skillGroups } from '@/data/siteContent'
import ThemeSwitcher from '@/components/ThemeSwitcher.vue'
import { paintTexture } from './texture'

const targets = [
  { label: 'Work', title: 'Selected work', color: '#e156fc', icon: FolderCode },
  {
    label: 'Experience',
    title: 'Engineering at ' + experience[0].company,
    color: '#d8fc50',
    icon: BriefcaseBusiness,
  },
  { label: 'Tools', title: 'Tools I work with', color: '#ffb569', icon: Terminal },
  { label: 'Contact', title: 'Get in touch', color: '#82dbfb', icon: Mail },
]
const links = infoCards.filter((card) => card.href)
const number = (index: number) => String(index + 1).padStart(2, '0')
const map = ref<HTMLElement>()
const smoke = ref<HTMLCanvasElement>()
const grain = ref<HTMLCanvasElement>()
const beam = ref<HTMLElement>()
const position = ref<HTMLElement>()
const sheet = ref<HTMLElement>()
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const opened = ref(false)
const last = ref(0)
const hot = ref(0)
const section = computed(() => targets[last.value])
const locked = computed(() => targets[hot.value])

// Native cursors keep the hotspot under the mouse while the scanner eases toward it.
function reticle(color: string, lock: boolean) {
  const marks = lock
    ? 'M5 11V5H11 M21 5H27V11 M27 21V27H21 M11 27H5V21'
    : 'M16 2V10 M16 22V30 M2 16H10 M22 16H30'
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32">
    <path d="${marks}" fill="none" stroke="#121213" stroke-width="4"/>
    <path d="${marks}" fill="none" stroke="${lock ? color : '#f6f5ed'}" stroke-width="2"/>
    <rect x="13" y="13" width="6" height="6" fill="${color}" stroke="#121213" stroke-width="2"/>
  </svg>`
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}") 16 16`
}
const scanCursor = reticle('#ffb569', false)
const lockCursors = targets.map(target => reticle(target.color, true))
const size = ref(120)
type Point = { x: number; y: number }
const sites = ref<Point[]>([])
let goal = { x: 0, y: 0 }
let at = { ...goal }
let frame = 0
let hoverTimer = 0

function draw() {
  frame = 0
  for (const axis of ['x', 'y'] as const) {
    const delta = goal[axis] - at[axis]
    at[axis] = reduced.matches || Math.abs(delta) < 0.45 ? goal[axis] : at[axis] + delta * 0.32
  }
  const x = Math.round(at.x - size.value / 2)
  const y = Math.round(at.y - size.value / 2)
  beam.value!.style.transform = `translate(${x}px, ${y}px)`
  position.value!.textContent = `POS ${x}, ${y}`
  if (at.x !== goal.x || at.y !== goal.y) frame = requestAnimationFrame(draw)
}

function aim(index: number, point = sites.value[index], instant = false) {
  hot.value = index
  goal = point
  if (instant) at = { ...goal }
  if (!frame || instant) {
    cancelAnimationFrame(frame)
    draw()
  }
}

function layout() {
  const { clientWidth: w, clientHeight: h } = map.value!
  if (!w || !h) return
  paintTexture(smoke.value!, grain.value!, w, h)
  size.value = Math.round(Math.min(120, w * 0.215, h * 0.226))
  const layout =
    w < 540
      ? [
          [0.23, 0.27],
          [0.76, 0.43],
          [0.26, 0.62],
          [0.75, 0.785],
        ]
      : [
          [0.224, 0.345],
          [0.705, 0.26],
          [0.375, 0.708],
          [0.812, 0.682],
        ]
  sites.value = layout.map(([x, y]) => ({
    x: Math.round(x * w),
    y: Math.round(Math.max(90, Math.min(y * h, h - (w < 540 ? 116 : 84)))),
  }))
  aim(last.value, undefined, true)
}

function locate(event: MouseEvent) {
  const { clientWidth: w, clientHeight: h } = map.value!
  const x = event.clientX,
    y = event.clientY
  const target = (event.target as Element).closest<HTMLElement>('[data-index]')
  const index = target
    ? Number(target.dataset.index)
    : sites.value.findIndex(
        (site) => Math.max(Math.abs(x - site.x), Math.abs(y - site.y)) <= Math.max(32, size.value * 0.6),
      )
  const half = size.value / 2
  if (index >= 0) aim(index)
  else
    aim(-1, {
      x: Math.max(half + 6, Math.min(x, w - half - 9)),
      y: Math.max(half + 23, Math.min(y, h - half - 6)),
    })
  return index
}

async function select(event: MouseEvent) {
  const index = locate(event)
  if (index < 0) return
  last.value = index
  aim(index, undefined, true)
  opened.value = true
  await nextTick()
  sheet.value!.scrollTop = 0
  sheet.value!.focus({ preventScroll: true })
}

function stopHover() {
  clearTimeout(hoverTimer)
  hoverTimer = 0
}
function back() {
  stopHover()
  if (!opened.value) return
  opened.value = false
  aim(last.value, undefined, true)
  nextTick(() => map.value?.querySelectorAll('button')[last.value].focus({ preventScroll: true }))
}
function hover(event: PointerEvent) {
  if (!hoverTimer && event.pointerType === 'mouse') hoverTimer = window.setTimeout(back, 240)
}
function keydown(event: KeyboardEvent) {
  if (event.key === 'Escape') back()
}
const observer = new ResizeObserver(layout)
onMounted(() => {
  observer.observe(map.value!)
  window.addEventListener('keydown', keydown)
})
onUnmounted(() => {
  observer.disconnect()
  cancelAnimationFrame(frame)
  stopHover()
  window.removeEventListener('keydown', keydown)
})
</script>

<template>
  <div class="signal-page" :style="{
    '--accent': section.color,
    '--scan-cursor': scanCursor,
    '--lock-cursor': lockCursors[hot] ?? lockCursors[last],
    '--theme-cursor': opened ? lockCursors[last] : scanCursor,
  }">
    <main class="stage" :class="{ open: opened }">
      <h1 class="id">
        <span class="sig" aria-hidden="true"></span>{{ hero.titleTop }} {{ hero.titleBottom }}
      </h1>
      <div
        ref="map"
        class="map"
        :class="{ locked: !!locked }"
        role="group"
        aria-label="Scan the four portfolio sections"
        :inert="opened"
        :style="{ '--lock': locked?.color ?? '#ffb569', '--size': size + 'px' }"
        @pointermove="$event.pointerType !== 'touch' && !opened && locate($event)"
        @pointerleave="!opened && aim(last)"
        @click="select"
      >
        <canvas ref="smoke" aria-hidden="true"></canvas>
        <div class="grid"></div>
        <div class="topright micro">{{ locked ? 'Target locked' : 'Scanning' }}</div>
        <button
          v-for="(site, i) in sites"
          :key="i"
          class="target"
          :data-index="i"
          :class="{ hot: hot === i }"
          :style="{ left: site.x + 'px', top: site.y + 'px' }"
          :aria-label="number(i) + ' ' + targets[i].label"
          @focus="aim(i)"
        >
          {{ number(i) }}<small>{{ targets[i].label }}</small>
        </button>
        <div
          ref="beam"
          class="beam"
          :class="{ hit: locked, flip: hot === 1 || hot === 3 }"
          aria-hidden="true"
        >
          <i v-for="pin in 4" :key="pin" class="pin"></i>
          <span ref="position" class="pos"></span>
          <template v-if="locked">
            <component :is="locked.icon" class="symbol" :size="size * 0.32" :stroke-width="1.6" />
            <div class="tag" :data-index="hot">
              <b>[{{ number(hot) }} / {{ locked.label }}]</b>Open section ↗
            </div>
            <span class="below">Section {{ number(hot) }}</span>
          </template>
        </div>
        <div class="mapfoot micro"><span>Move to scan · Select a number</span><span>04 sections</span></div>
        <div class="scale"></div>
        <canvas ref="grain" class="grain" aria-hidden="true"></canvas>
      </div>
      <button
        class="return"
        aria-label="Return to scanner"
        @pointerenter="hover"
        @pointerleave="stopHover"
        @click="back"
      >
        <span class="micro">Back to scanner <ChevronUp /></span>
      </button>
      <section ref="sheet" class="sheet" aria-labelledby="section-title" tabindex="0" :inert="!opened">
        <div class="records">
          <header class="sheet-head">
            <div>
              <div class="micro">Section {{ number(last) }} / {{ section.label }}</div>
              <h2 id="section-title">{{ section.title }}</h2>
            </div>
            <span class="big" aria-hidden="true">{{ number(last) }}</span>
          </header>
          <template v-if="last === 0">
            <article v-for="project in projects" :key="project.id">
              <div class="label">
                <span class="micro">{{ project.role }}</span>
                <h3>{{ project.title }}</h3>
                <span class="micro">{{ project.timeline }}</span>
              </div>
              <div>
                <p>{{ project.summary }}</p>
                <div class="impact"><strong>Impact</strong>{{ project.impact }}</div>
                <div class="chips">
                  <span v-for="tech in project.stack" :key="tech">{{ tech }}</span>
                </div>
                <div class="micro tags">{{ project.tag.join(' / ') }}</div>
              </div>
            </article>
          </template>
          <template v-else-if="last === 1">
            <template v-for="job in experience" :key="job.id">
              <article>
                <div class="label">
                  <span class="micro">{{ job.timeline }}</span>
                  <h3>{{ job.role }}</h3>
                </div>
                <p>{{ job.summary }}</p>
              </article>
              <article v-for="(area, i) in job.areas" :key="area.title">
                <div class="label">
                  <span class="micro">Focus / {{ number(i) }}</span>
                  <h3>{{ area.title }}</h3>
                </div>
                <ul>
                  <li v-for="point in area.points" :key="point">{{ point }}</li>
                </ul>
              </article>
            </template>
          </template>
          <template v-else-if="last === 2">
            <article v-for="(group, i) in skillGroups" :key="group.id">
              <div class="label">
                <span class="micro">Group / {{ number(i) }}</span>
                <h3>{{ group.title }}</h3>
              </div>
              <div class="chips">
                <span v-for="item in group.items" :key="item">{{ item }}</span>
              </div>
            </article>
          </template>
          <template v-else>
            <p class="intro">{{ hero.intro }}</p>
            <article v-for="item in links" :key="item.id">
              <div class="label">
                <h3>{{ item.label.replace(':', '') }}</h3>
              </div>
              <p>
                <a :href="item.href" target="_blank" rel="noopener noreferrer">
                  {{
                    item.id === 'CV'
                      ? 'View CV'
                      : item.id === 'contact'
                        ? item.href?.replace('mailto:', '')
                        : item.value
                  }}
                  ↗
                </a>
              </p>
            </article>
            <article>
              <div class="label">
                <span class="micro">About</span>
                <h3>{{ hero.titleTop }} {{ hero.titleBottom }}</h3>
                <span class="micro">{{ hero.subtitle }}</span>
              </div>
              <div>
                <p v-for="p in aboutOverlay.paragraphs" :key="p">{{ p }}</p>
              </div>
            </article>
          </template>
          <button class="again" @click="back"><Scan /> Return to scanner</button>
        </div>
      </section>
    </main>
    <ThemeSwitcher signal-style />
  </div>
</template>

<style scoped src="./signal.css"></style>
