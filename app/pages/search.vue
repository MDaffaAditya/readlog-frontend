<script setup lang="ts">
import { useRoute } from 'vue-router'
import { computed } from 'vue'
import MediaCard from '@/components/MediaCard.vue'
import { useApi } from '@/composables/useApi'

const route = useRoute()
const { comicsState, novelsState } = useApi()

const keyword = computed(() => (route.query.q || '').toString().toLowerCase())
const type = computed(() => (route.query.type || 'all').toString())

// Filter comics
const filteredComics = computed(() => {
  if (!comicsState.data.value) return []
  if (type.value !== 'comics' && type.value !== 'all') return []
  return comicsState.data.value.filter(c => c.title.toLowerCase().includes(keyword.value))
})

// Filter novels
const filteredNovels = computed(() => {
  if (!novelsState.data.value) return []
  if (type.value !== 'novels' && type.value !== 'all') return []
  return novelsState.data.value.filter(n => n.title.toLowerCase().includes(keyword.value))
})

const totalResults = computed(() => filteredComics.value.length + filteredNovels.value.length)
</script>

<template>
  <div class="min-h-screen max-w-7xl mx-auto px-6 py-12">

    <!-- Page Header -->
    <div class="mb-8">
      <h1 class="text-2xl md:text-3xl font-bold text-white mb-2">
        Search Results
      </h1>
      <div class="flex items-center gap-2 text-slate-400">
        <span v-if="keyword" class="text-base">
          {{ totalResults }} result{{ totalResults !== 1 ? 's' : '' }} for 
          <span class="text-green-400 font-medium">"{{ keyword }}"</span>
        </span>
        <span v-else class="text-base">
          Enter a keyword in the search bar above
        </span>
      </div>
    </div>

    <!-- Results -->
    <div v-if="keyword" class="space-y-12">

      <!-- Comics Section -->
      <section v-if="filteredComics.length > 0">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-white">
            Comics 
            <span class="text-slate-500 font-normal text-base">({{ filteredComics.length }})</span>
          </h2>
          <NuxtLink
            to="/comics"
            class="text-sm text-green-400 hover:text-green-300 font-medium flex items-center gap-1"
          >
            Browse All
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </NuxtLink>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <MediaCard v-for="comic in filteredComics" :key="comic.id" :item="comic" />
        </div>
      </section>

      <!-- Novels Section -->
      <section v-if="filteredNovels.length > 0">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-white">
            Novels 
            <span class="text-slate-500 font-normal text-base">({{ filteredNovels.length }})</span>
          </h2>
          <NuxtLink
            to="/novels"
            class="text-sm text-green-400 hover:text-green-300 font-medium flex items-center gap-1"
          >
            Browse All
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
            </svg>
          </NuxtLink>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <MediaCard v-for="novel in filteredNovels" :key="novel.id" :item="novel" />
        </div>
      </section>

      <!-- Empty State -->
      <div v-if="totalResults === 0" class="text-center py-20">
        <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-slate-800 flex items-center justify-center">
          <svg class="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <h3 class="text-lg font-medium text-slate-300 mb-2">No results found</h3>
        <p class="text-slate-500 text-sm">
          Try searching with different keywords
        </p>
      </div>

    </div>
  </div>
</template>