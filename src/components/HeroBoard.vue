<script setup lang="ts">
import InkLabel from './InkLabel.vue'
import { usePortfolioStore } from '@/stores/portfolio'

const store = usePortfolioStore()
const hero = store.heroContent
const panels = [['about', 'contact', 'phone'], ['social', 'work', 'CV']].map(ids =>
  ids.flatMap(id => store.infoCardItems.filter(item => item.id === id))
)
</script>

<template>
  <header>
    <svg class="strap" viewBox="0 0 1200 42" aria-hidden="true">
      <text y="35" textLength="1200" lengthAdjust="spacingAndGlyphs">{{ hero.eyebrow.toUpperCase() }}</text>
    </svg>
    <p class="narrow">{{ hero.eyebrow }}</p>
    <h1 :aria-label="hero.titleTop + ' ' + hero.titleBottom + ' ' + hero.overlayWord + ' — ' + hero.subtitle">
      <svg viewBox="0 0 630 249" aria-hidden="true">
        <text y="103" textLength="273" lengthAdjust="spacingAndGlyphs">{{ hero.titleTop }}</text>
        <text x="298" y="103" textLength="332" lengthAdjust="spacingAndGlyphs">{{ hero.titleBottom }}</text>
        <text class="signature" x="246" y="164" transform="rotate(-7 315 143)" textLength="138" lengthAdjust="spacingAndGlyphs">{{ hero.overlayWord }}</text>
        <path fill="var(--pink)" d="M249 181Q305 162 385 165Q389 168 381 169Q308 169 252 185Z"/>
        <path d="M1 149H222M408 149H629" stroke="currentColor" stroke-width="2"/>
        <text class="subtitle" y="232" textLength="628" lengthAdjust="spacingAndGlyphs">{{ hero.subtitle }}</text>
      </svg>
    </h1>
    <div v-for="panel in panels" :key="panel[0].id" class="contacts">
      <component v-for="item in panel" :key="item.id" :is="item.href ? 'a' : 'button'"
        :href="item.href" :target="item.href && !item.href.startsWith('mailto:') ? '_blank' : undefined"
        rel="noopener noreferrer" @click="item.id === 'about' && store.openOverlay('about')">
        <small>{{ item.label }}</small><InkLabel :loop="['about', 'social', 'CV'].includes(item.id)">{{ item.value }}</InkLabel>
      </component>
    </div>
  </header>
</template>
