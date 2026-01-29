<script setup lang="ts">
const props = defineProps<{ data: any; reviewCount: number; listRoute: string }>()
const { getRatingColor, getRatingBg, getRatingLabel } = useRating()
const { getStatusColor } = useStatus()
</script>

<template>
  <div class="flex-1 space-y-6">
    <div class="text-center lg:text-left">
      <h1 class="text-3xl md:text-5xl font-bold text-white mb-2 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent leading-tight">
        {{ data.title }}
      </h1>
      <p class="text-lg md:text-xl text-slate-400 mb-3">by {{ data.author }}</p>
      <div class="flex justify-center lg:justify-start">
        <span class="px-3 py-1 bg-slate-800/80 text-slate-300 text-xs md:text-sm rounded-full capitalize border border-slate-700/50">
          {{ data.comic_type || data.novel_type }}
        </span>
      </div>
    </div>

    <div :class="getRatingBg(data.average_rating)" class="p-4 md:p-6 rounded-xl border shadow-xl flex flex-col sm:flex-row justify-between items-center gap-4">
      <div class="flex items-center gap-4">
        <Icon name="heroicons:star-solid" class="w-8 h-8 md:w-10 md:h-10 text-yellow-400 drop-shadow-lg"/>
        <div class="text-left">
          <span :class="getRatingColor(data.average_rating)" class="text-3xl md:text-5xl font-bold">
            {{ Number(data.average_rating).toFixed(1) }}
          </span>
          <span class="text-slate-400 text-sm md:text-base">/10</span>
          <div :class="getRatingColor(data.average_rating)" class="text-[10px] md:text-sm font-medium uppercase tracking-wide">
            {{ getRatingLabel(data.average_rating) }}
          </div>
        </div>
      </div>
      <div class="text-center sm:text-right border-t sm:border-t-0 border-white/10 pt-3 sm:pt-0 w-full sm:w-auto">
        <div class="text-slate-400 text-xs md:text-sm">Based on</div>
        <div class="text-white text-xl md:text-2xl font-bold">{{ reviewCount }} reviews</div>
      </div>
    </div>

    <div class="flex gap-2 md:gap-3 flex-wrap justify-center lg:justify-start">
      <span :class="getStatusColor(data.status)" class="px-3 py-1.5 md:px-4 md:py-2 rounded-full text-xs md:text-sm font-medium border capitalize shadow-md">
        {{ data.status }}
      </span>
      <span v-if="data.release_year" class="px-3 py-1.5 md:px-4 md:py-2 bg-slate-800/80 text-slate-300 rounded-full text-xs md:text-sm flex items-center gap-2 border border-slate-700/50">
        <Icon name="heroicons:calendar" class="w-4 h-4"/>{{ data.release_year }}
      </span>
    </div>

    <div class="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
      <div v-for="s in [
        {l:'Chapters', v:data.total_chapters}, 
        {l:'Volumes', v:data.total_volumes}, 
        {l:'Score', v:Number(data.average_rating).toFixed(1)}, 
        {l:'Reviews', v:reviewCount}
      ]" :key="s.l" class="bg-slate-800/50 p-3 md:p-5 rounded-xl border border-slate-700/50 text-center shadow-lg hover:border-slate-600 transition-colors">
        <div class="text-slate-400 text-[10px] md:text-xs uppercase mb-1 md:mb-2 tracking-wide">{{ s.l }}</div>
        <div class="text-white text-xl md:text-3xl font-bold">{{ s.v || 'N/A' }}</div>
      </div>
    </div>

    <div>
      <h3 class="text-[10px] md:text-xs font-bold uppercase text-slate-500 mb-3 tracking-wider text-center lg:text-left">Genres</h3>
      <div class="flex flex-wrap gap-2 justify-center lg:justify-start">
        <NuxtLink v-for="g in data.genres" :key="g.id" :to="listRoute" class="px-3 py-1.5 bg-slate-800/60 hover:bg-green-500/20 hover:text-green-400 text-slate-300 rounded-lg text-xs md:text-sm border border-slate-700/50 transition-colors">
          {{ g.name }}
        </NuxtLink>
        <span v-if="!data.genres?.length" class="text-slate-500 text-xs italic text-center w-full lg:text-left">No genres specified</span>
      </div>
    </div>

    <div>
      <h3 class="text-[10px] md:text-xs font-bold uppercase text-slate-500 mb-3 tracking-wider text-center lg:text-left">Synopsis</h3>
      <div class="bg-slate-800/30 p-4 md:p-6 rounded-xl border border-slate-700/50 shadow-lg text-slate-300 whitespace-pre-line leading-relaxed text-sm md:text-base italic lg:not-italic">
        {{ data.description || 'No description available.' }}
      </div>
    </div>

    <div class="flex items-center justify-center lg:justify-start gap-2 text-[10px] md:text-sm text-slate-500">
      <Icon name="heroicons:clock" class="w-3 h-3 md:w-4 md:h-4"/>
      <span>Last updated: {{ new Date(data.updated_at).toLocaleDateString() }}</span>
    </div>
  </div>
</template>