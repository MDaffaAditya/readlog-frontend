<script setup lang="ts">
import MediaCard from '@/components/MediaCard.vue'
import { useApi } from '@/composables/useApi'

definePageMeta({
  layout: 'default'
})

const HOME_LIMIT = 12

const { comicsState, novelsState, statsState } = useApi()

await comicsState
await novelsState
await statsState

const popularComics = computed(() => {
  const list = comicsState.data.value || []
  
  return [...list]
    .sort((a, b) => {
      const scoreA = (a.average_rating || 0) * a.reviews_count
      const scoreB = (b.average_rating || 0) * b.reviews_count
      return scoreB - scoreA
    })
    .slice(0, HOME_LIMIT)
})

const popularNovels = computed(() => {
  const list = novelsState.data.value || []
  
  return [...list]
    .sort((a, b) => {
      const scoreA = (a.average_rating || 0) * a.reviews_count
      const scoreB = (b.average_rating || 0) * b.reviews_count
      return scoreB - scoreA
    })
    .slice(0, HOME_LIMIT)
})
</script>

<template>
  <div>
    <!-- Hero Section -->
    <section class="bg-gradient-to-b from-slate-800 to-slate-900 py-12 px-6">
      <div class="max-w-7xl mx-auto">
        <h1 class="text-4xl md:text-5xl font-bold text-white mb-4">
          Track comics and novels<br/>
          <span class="text-green-400">you've read.</span>
        </h1>
        <p class="text-slate-400 text-lg max-w-2xl">
          Save the ones you want to read. Tell your friends what's good.
        </p>
        
        <!-- Quick Stats -->
        <div class="mt-8 flex gap-8 text-sm">
          <div>
            <div class="text-2xl font-bold text-white">
              {{ statsState.pending.value ? '...' : statsState.data.value?.total_comics }}
            </div>
            <div class="text-slate-400">Comics</div>
          </div>
          <div>
            <div class="text-2xl font-bold text-white">
              {{ statsState.pending.value ? '...' : statsState.data.value?.total_novels }}
            </div>
            <div class="text-slate-400">Novels</div>
          </div>
          <div>
            <div class="text-2xl font-bold text-white">
              {{ statsState.pending.value ? '...' : statsState.data.value?.total_reviews }}
            </div>
            <div class="text-slate-400">Reviews</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Content Sections -->
    <div class="max-w-7xl mx-auto px-6 py-12">
      
      <!-- Popular Comics -->
      <section class="mb-16">
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-2xl font-bold text-white mb-1">Popular Comics</h2>
            <p class="text-slate-400 text-sm">Most popular comics</p>
          </div>
          <NuxtLink 
            to="/comics" 
            class="text-sm text-green-400 hover:text-green-300 font-medium flex items-center gap-1"
          >
            View All
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </NuxtLink>
        </div>

        <div v-if="comicsState.pending.value" class="text-slate-400">
          Loading comics...
        </div>
        <div v-else-if="popularComics.length === 0" class="text-slate-400">
          No comics found
        </div>
        <div v-else class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <MediaCard
            v-for="comic in popularComics"
            :key="comic.id"
            :item="comic"
          />
        </div>
      </section>

      <!-- Popular Novels -->
      <section>
        <div class="flex items-center justify-between mb-6">
          <div>
            <h2 class="text-2xl font-bold text-white mb-1">Popular Novels</h2>
            <p class="text-slate-400 text-sm">Most popular novels</p>
          </div>
          <NuxtLink 
            to="/novels" 
            class="text-sm text-green-400 hover:text-green-300 font-medium flex items-center gap-1"
          >
            View All
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </NuxtLink>
        </div>

        <div v-if="novelsState.pending.value" class="text-slate-400">
          Loading novels...
        </div>
        <div v-else-if="popularNovels.length === 0" class="text-slate-400">
          No novels found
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