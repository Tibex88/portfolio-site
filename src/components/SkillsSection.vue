<script setup lang="ts">
import {
  Blocks,
  Bot,
  BrainCircuit,
  ChartNetwork,
  DatabaseZap,
  Network,
  Terminal,
  Waypoints,
  Zap,
} from 'lucide-vue-next'
import { storeToRefs } from 'pinia'
import { type Component, computed } from 'vue'
import { usePortfolioStore } from '@/stores/portfolio'
import awsIcon from '@/assets/generated/skill-icons/aws.svg'
import cppIcon from '@/assets/generated/skill-icons/cpp.svg'
import dockerIcon from '@/assets/generated/skill-icons/docker.svg'
import ec2Icon from '@/assets/generated/skill-icons/ec2.svg'
import graphmodelingIcon from '@/assets/generated/skill-icons/graphmodeling.svg'
import javaIcon from '@/assets/generated/skill-icons/java.svg'
import javascriptIcon from '@/assets/generated/skill-icons/javascript.svg'
import linuxIcon from '@/assets/generated/skill-icons/linux.svg'
import mongodbIcon from '@/assets/generated/skill-icons/mongodb.svg'
import mysqlIcon from '@/assets/generated/skill-icons/mysql.svg'
import sqliteIcon from '@/assets/generated/skill-icons/sqlite.svg'
import neo4jIcon from '@/assets/generated/skill-icons/neo4j.svg'
import vbIcon from '@/assets/generated/skill-icons/virtualbox.svg'
import nestjsIcon from '@/assets/generated/skill-icons/nestjs.svg'
import nodejsIcon from '@/assets/generated/skill-icons/nodejs.svg'
import openaiIcon from '@/assets/generated/skill-icons/openai.svg'
import pythonIcon from '@/assets/generated/skill-icons/python.svg'
import typescriptIcon from '@/assets/generated/skill-icons/typescript.svg'

const store = usePortfolioStore()
const { skillGroupItems } = storeToRefs(store)

type SkillVisual = {
  iconSrc?: string
  iconComponent?: Component
}

const skillVisualMap: Record<string, SkillVisual> = {
  Python: { iconSrc: pythonIcon },
  JavaScript: { iconSrc: javascriptIcon },
  TypeScript: { iconSrc: typescriptIcon },
  'Node.js': { iconSrc: nodejsIcon },
  'C++': { iconSrc: cppIcon },
  Java: { iconSrc: javaIcon },
  NestJS: { iconSrc: nestjsIcon },
  'REST APIs': { iconComponent: Waypoints },
  'Modular System Design': { iconComponent: Blocks },
  MySQL: { iconSrc: mysqlIcon },
  SQLite: { iconSrc: sqliteIcon },
  MongoDB: { iconSrc: mongodbIcon },
  Neo4j: { iconSrc: neo4jIcon },
  Pinecone: { iconComponent: DatabaseZap },
  Cypher: { iconComponent: Network },
  'Graph Modeling': { iconSrc: graphmodelingIcon },
  'AWS EC2': { iconSrc: ec2Icon },
  S3: { iconSrc: awsIcon },
  Lambda: { iconComponent: Zap },
  Docker: { iconSrc: dockerIcon },
  Linux: { iconSrc: linuxIcon },
  VirtualBox: { iconSrc: vbIcon },
  'Symbolic / Hybrid AI': { iconComponent: BrainCircuit },
  RAG: { iconComponent: DatabaseZap },
  'Agentic Systems': { iconComponent: Bot },
  'Knowledge Graphs': { iconComponent: ChartNetwork },
  'Prompt Engineering': { iconSrc: openaiIcon },
}

function resolveSkillVisual(title: string) {
  return skillVisualMap[title] ?? { iconComponent: Terminal }
}

const skillCards = computed(() =>
  skillGroupItems.value.flatMap((group) =>
    group.items.map((item, index) => ({
      id: `${group.id}-${index}`,
      title: item,
      group: group.title,
      visual: resolveSkillVisual(item),
    })),
  ),
)
</script>

<template>
  <section class="tools">
    <h2>Technical skills</h2>
    <ul>
      <li v-for="skill in skillCards" :key="skill.id" :title="skill.group">
        <img v-if="skill.visual.iconSrc" :src="skill.visual.iconSrc" alt="" />
        <component v-else :is="skill.visual.iconComponent" aria-hidden="true" />
        {{ skill.title }}
      </li>
    </ul>
  </section>
</template>
