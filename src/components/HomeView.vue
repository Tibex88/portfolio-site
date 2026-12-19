<script setup lang="ts">
import AboutOverlay from './AboutOverlay.vue'

import ExperienceTimeline from './ExperienceTimeline.vue'
import HeroBoard from './HeroBoard.vue'
import PortfolioFooter from './PortfolioFooter.vue'
import ProjectStream from './ProjectStream.vue'
import SkillsSection from './SkillsSection.vue'
</script>

<template>
  <main>
    <div class="holes" aria-hidden="true"><i v-for="n in 4" :key="n" /></div>
    <AboutOverlay />
    <HeroBoard />
    <ProjectStream />
    <SkillsSection />
    <ExperienceTimeline />
    <PortfolioFooter />
  </main>
</template>
