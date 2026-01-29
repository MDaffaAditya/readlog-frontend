<script setup lang="ts">
import { useRoute } from 'vue-router'
import { watch, onMounted } from 'vue'
import MediaCard from '@/components/MediaCard.vue'
import { useApi } from '@/composables/useApi'

const route = useRoute()
const { comicsState, novelsState, fetchComics, fetchNovels } = useApi()

const keyword = computed(() => (route.query.q || '').toString())
const type = computed(() => (route.query.type || 'all').toString())

// Fungsi untuk trigger fetch dari server berdasarkan query URL
const performSearch = async () => {
  if (!keyword.value.trim()) return

  const searchParams = { search: keyword.value }

  // Eksekusi fetch secara paralel
  const promises = []
  
  if (type.value === 'all' || type.value === 'comics') {
    promises.push(fetchComics(searchParams))
  }
  if (type.value === 'all' || type.value === 'novels') {
    promises.push(fetchNovels(searchParams))
  }

  await Promise.all(promises)
}

// Re-fetch jika query di URL berubah (misal user ngetik lagi di navbar)
watch(() => route.query, () => {
  performSearch()
}, { deep: true })

onMounted(() => {
  performSearch()
})

// Gunakan data langsung dari state API (Hasil dari server-side search)
const comicsResults = computed(() => (type.value === 'novels' ? [] : comicsState.value.data))
const novelsResults = computed(() => (type.value === 'comics' ? [] : novelsState.value.data))

const totalResults = computed(() => {
  const cCount = type.value === 'novels' ? 0 : (comicsState.value.count || 0)
  const nCount = type.value === 'comics' ? 0 : (novelsState.value.count || 0)
  return cCount + nCount
})
</script>

<template>
  <div class="min-h-screen max-w-7xl mx-auto px-6 py-12">
    <div class="mb-8">
      <h1 class="text-2xl md:text-3xl font-bold text-white mb-2">Search Results</h1>
      <div class="flex items-center gap-2 text-slate-400">
        <span v-if="keyword" class="text-base">
          {{ totalResults }} result{{ totalResults !== 1 ? 's' : '' }} for 
          <span class="text-green-400 font-medium">"{{ keyword }}"</span>
        </span>
        <span v-else class="text-base">Enter a keyword in the search bar above</span>
      </div>
    </div>

    <div v-if="keyword" class="space-y-12">
      <section v-if="comicsResults.length > 0">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-white">
            Comics 
            <span class="text-slate-500 font-normal text-base">({{ comicsState?.count }})</span>
          </h2>
          <NuxtLink :to="`/comics?search=${keyword}`" class="text-sm text-green-400 hover:text-green-300 font-medium flex items-center gap-1">
            View All in Comics
            <Icon name="heroicons:chevron-right" class="w-4 h-4" />
          </NuxtLink>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <MediaCard v-for="comic in comicsResults" :key="comic.id" :item="comic" />
        </div>
      </section>

      <section v-if="novelsResults.length > 0">
        <div class="flex items-center justify-between mb-4">
          <h2 class="text-xl font-semibold text-white">
            Novels 
            <span class="text-slate-500 font-normal text-base">({{ novelsState?.count }})</span>
          </h2>
          <NuxtLink :to="`/novels?search=${keyword}`" class="text-sm text-green-400 hover:text-green-300 font-medium flex items-center gap-1">
            View All in Novels
            <Icon name="heroicons:chevron-right" class="w-4 h-4" />
          </NuxtLink>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <MediaCard v-for="novel in novelsResults" :key="novel.id" :item="novel" />
        </div>
      </section>

      <div v-if="totalResults === 0" class="text-center py-20">
        <Icon name="heroicons:magnifying-glass" class="w-12 h-12 mx-auto mb-4 text-slate-600" />
        <h3 class="text-lg font-medium text-slate-300 mb-2">No results found</h3>
        <p class="text-slate-500 text-sm">Try searching with different keywords</p>
      </div>
    </div>
  </div>
</template>