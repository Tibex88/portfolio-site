<script setup lang="ts">
defineProps<{ id: string }>()
</script>

<template>
  <svg viewBox="0 0 480 360" aria-hidden="true" class="art" stroke="black" stroke-width="6" stroke-linejoin="round" stroke-linecap="round" fill="var(--paper)">
    <defs>
      <pattern :id="'dots-'+id" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(30)">
        <rect width="6" height="6" :fill="id === 'ebp' ? 'var(--pink)' : 'var(--paper)'" stroke="none"/>
        <circle cx="3" cy="3" r="1.9" fill="black" stroke="none"/>
      </pattern>
      <path :id="'shine-'+id" fill="var(--pink)" stroke-width="3" d="M0-25Q3-3 20 0Q3 3 0 25Q-3 3-20 0Q-3-3 0-25Z"/>
    </defs>
    <use :href="'#shine-'+id" x="415" y="75"/>
    <use :href="'#shine-'+id" transform="translate(95 286) scale(.7)"/>
    <g v-if="id === 'et-delivery'" transform="rotate(-12 240 180)">
      <!-- Express parcel with a folded wing -->
      <path d="M25 172H185M60 195H180M16 221H201M94 247H185" stroke-width="4"/>
      <path fill="black" d="M151 94L293 57L405 103V273L250 315L151 264Z"/>
      <path d="M151 94L285 61L394 100L246 137Z"/>
      <path :fill="'url(#dots-'+id+')'" d="M151 94L246 137V303L151 253Z"/>
      <path d="M246 137L394 100V263L246 303Z"/>
      <path fill="black" d="M199 82L233 74L336 115V155L327 150L319 160L309 154L302 164V123Z"/>
      <path fill="var(--pink)" d="M216 215C183 124 95 162 37 52Q24 105 71 143L53 139Q66 180 110 188L91 189Q128 235 216 215Z"/>
      <path fill="none" stroke-width="4" d="M71 143Q100 163 152 169M110 188L165 195M53 104Q83 138 127 147"/>
      <g fill="black">
        <ellipse cx="297" cy="196" rx="9" ry="20"/>
        <ellipse cx="361" cy="181" rx="9" ry="20"/>
        <path d="M285 233Q336 236 373 208Q355 274 314 253Z"/>
      </g>
      <path d="M306 244Q333 226 352 242Q334 264 306 244Z" stroke-width="3"/>
      <path d="M279 240L290 224M368 202L380 214M323 208Q348 207 332 191" fill="none" stroke-width="4"/>
      <path d="M165 239L223 267M165 249L223 277" stroke-width="4"/>
    </g>
    <g v-else-if="id === 'Navi-Thera'" transform="rotate(10 240 180)">
      <!-- Rotary phone -->
      <path fill="none" d="M87 118C-8 243 167 243 92 152S11 317 194 281" stroke-width="10" stroke-dasharray="2 9"/>
      <path fill="black" d="M155 110H325L351 193L402 255V291Q240 325 78 291V255L129 193Z"/>
      <path :fill="'url(#dots-'+id+')'" d="M162 110H318L343 195L388 254Q240 288 92 254L137 195Z"/>
      <ellipse fill="var(--pink)" cx="240" cy="197" rx="89" ry="68"/>
      <ellipse cx="240" cy="197" rx="53" ry="38" fill="black"/>
      <path stroke="var(--paper)" stroke-width="4" fill="none" d="M202 197H221L231 178L246 217L256 197H278"/>
      <circle v-for="i in 12" :key="i" :cx="240+70*Math.cos(i*Math.PI/6)" :cy="197+53*Math.sin(i*Math.PI/6)" r="9" fill="black"/>
      <path fill="black" d="M68 130Q48 31 240 30Q432 31 412 130L322 115Q326 78 240 78Q154 78 158 115Z"/>
      <path d="M68 130L158 115L162 133L72 149ZM412 130L322 115L318 133L408 149Z"/>
      <path d="M113 72Q175 29 298 48M103 276Q235 303 374 277" stroke="var(--paper)" fill="none" stroke-width="4"/>
    </g>
    <g v-else transform="rotate(-10 240 180)">
      <!-- Network globe and shopping cart -->
      <circle cx="240" cy="173" r="141" :fill="'url(#dots-'+id+')'"/>
      <g fill="none" stroke-width="4">
        <ellipse v-for="r in [48,101]" :key="r" cx="240" cy="173" :rx="r" ry="141"/>
        <path d="M100 173H380M120 99Q240 145 360 99M120 247Q240 201 360 247"/>
      </g>
      <path fill="black" d="M57 85H141L158 118H381L331 222H185L196 244H337V265H177L110 106H57Z"/>
      <path stroke="var(--paper)" fill="none" d="M179 169H224L266 139L304 183L341 145"/>
      <circle v-for="x in [206,309]" :key="x" :cx="x" cy="288" r="22" stroke-width="13"/>
      <circle v-for="[x,y] in [[224,169],[266,139],[304,183]]" :key="x" :cx="x" :cy="y" r="10" stroke="var(--paper)"/>
    </g>
    <!-- Trace the flight path, heartbeat or orbit in marker. -->
    <path class="ink" pathLength="1" stroke-width="18" :d="id === 'et-delivery'
      ? 'M24 252Q93 188 219 147L112 243Q242 136 434 48L373 50L434 48L408 108'
      : id === 'Navi-Thera'
        ? 'M23 187Q78 181 114 188L157 135L187 224L232 56L264 292L306 144L332 201Q389 197 452 188'
        : 'M66 246C128 148 445 28 458 101C471 175 47 337 26 266Q13 223 145 153'" />
  </svg>
</template>
