<script setup lang="ts">
import MediaCard from '@/components/MediaCard.vue'
import { useApi } from '@/composables/useApi'
import { onMounted, computed } from 'vue'

definePageMeta({
  layout: 'default'
})

const HOME_LIMIT = 12

const {
  comicsState,
  novelsState,
  statsState,
  fetchComics,
  fetchNovels
} = useApi()

// Fetch data saat halaman Home dimount
onMounted(async () => {

  await fetchComics({
    ordering: '-popularity'
  })

  await fetchNovels({
    ordering: '-popularity'
  })
})

// Formatter statistik
const formatStat = (num: number | undefined) => {
  if (num === undefined || num === null) return '0'
  return num > 1000 ? '1000+' : num.toString()
}

const popularComics = computed(() => {
  return (comicsState.value.data || []).slice(0, HOME_LIMIT)
})

const popularNovels = computed(() => {
  return (novelsState.value.data || []).slice(0, HOME_LIMIT)
})
</script>


<template>
  <div>
    <section class="bg-gradient-to-b from-slate-800 to-slate-900 py-12 px-6 border-b border-slate-700/50">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
          Track comics and novels<br/>
          <span class="text-green-400">you've read.</span>
        </h1>
        <p class="text-slate-400 text-lg max-w-2xl">
          Save the ones you want to read. Tell your friends what's good.
        </p>
        
        <div class="mt-8 flex gap-10">
          <div v-for="stat in [
            { label: 'Comics', value: statsState.data.value?.total_comics },
            { label: 'Novels', value: statsState.data.value?.total_novels },
            { label: 'Reviews', value: statsState.data.value?.total_reviews }
          ]" :key="stat.label">
            <div class="text-2xl font-bold text-white">
              {{ statsState.pending.value ? '...' : formatStat(stat.value) }}
            </div>
            <div class="text-slate-500 text-sm font-medium uppercase tracking-wider">
              {{ stat.label }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <div class="max-w-7xl mx-auto px-6 py-12">
      
      <section class="mb-16">
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-bold text-white">Popular Comics</h2>
            <p class="text-slate-500 text-sm">Community's favorite comics</p>
          </div>
          <NuxtLink 
            to="/comics" 
            class="group text-sm text-green-400 hover:text-green-300 font-semibold flex items-center gap-1 transition-colors"
          >
            View All
            <svg class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </NuxtLink>
        </div>

        <div v-if="comicsState.pending" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div v-for="i in 6" :key="i" class="aspect-[2/3] bg-slate-800 rounded-lg animate-pulse"></div>
        </div>

        <div v-else-if="popularComics.length === 0" class="text-slate-500 py-12 text-center border border-dashed border-slate-700 rounded-xl">
          No comics found.
        </div>

        <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <MediaCard 
            v-for="comic in popularComics" 
            :key="comic.id" 
            :item="comic" 
          />
        </div>
      </section>

      <section>
        <div class="flex items-center justify-between mb-8">
          <div>
            <h2 class="text-2xl font-bold text-white">Popular Novels</h2>
            <p class="text-slate-500 text-sm">Most read stories</p>
          </div>
          <NuxtLink 
            to="/novels" 
            class="group text-sm text-green-400 hover:text-green-300 font-semibold flex items-center gap-1 transition-colors"
          >
            View All
            <svg class="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </NuxtLink>
        </div>

        <div v-if="novelsState.pending" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <div v-for="i in 6" :key="i" class="aspect-[2/3] bg-slate-800 rounded-lg animate-pulse"></div>
        </div>

        <div v-else-if="popularNovels.length === 0" class="text-slate-500 py-12 text-center border border-dashed border-slate-700 rounded-xl">
          No novels found.
        </div>

        <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <MediaCard 
            v-for="novel in popularNovels" 
            :key="novel.id" 
            :item="novel" 
          />
        </div>
      </section>

    </div>
  </div>
</template>