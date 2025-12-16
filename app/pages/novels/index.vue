<script setup lang="ts">
import { ref, computed } from 'vue'
import MediaCard from '@/components/MediaCard.vue'
import { useApi } from '@/composables/useApi'

// API State
const { novelsState } = useApi()

// Filter & Sort State
const searchQuery = ref('')
const sortBy = ref('popular')
const showFilters = ref(false)
const selectedGenre = ref('All Genres')
const selectedStatus = ref('All Status')
const selectedYear = ref('All Years')

const route = useRoute()

watchEffect(() => {
  if (route.query.search) {
    searchQuery.value = String(route.query.search)
  }
})


// Options untuk Select
const genreOptions = computed(() => {
  if (!novelsState.data.value) return ['All Genres']
  const allGenres: string[] = []
  novelsState.data.value.forEach(novel => {
    if (novel.genres) {
      novel.genres.forEach((genre: any) => {
        const name = typeof genre === 'string' ? genre : genre.name
        if (name && !allGenres.includes(name)) allGenres.push(name)
      })
    }
  })
  return ['All Genres', ...allGenres.sort()]
})

const statusOptions = ['All Status', 'Ongoing', 'Completed']

const yearOptions = computed(() => {
  if (!novelsState.data.value) return ['All Years']
  const allYears: number[] = []
  novelsState.data.value.forEach(novel => {
    if (novel.release_year && !allYears.includes(novel.release_year)) allYears.push(novel.release_year)
  })
  return ['All Years', ...allYears.sort((a, b) => b - a)]
})


// Menghitung jumlah filter aktif
const activeFiltersCount = computed(() => {
  let count = 0
  if (selectedGenre.value !== 'All Genres') count++
  if (selectedStatus.value !== 'All Status') count++
  if (selectedYear.value !== 'All Years') count++
  return count
})

// Reset semua Filters
const resetFilters = () => {
  searchQuery.value = ''
  selectedGenre.value = 'All Genres'
  selectedStatus.value = 'All Status'
  selectedYear.value = 'All Years'
  sortBy.value = 'popular'
}

// Computed: Filtered Comics
const filteredComics = computed(() => {
  if (!novelsState.data.value) return []

  let filteredList = [...novelsState.data.value]

  // 1. Filter by search query
  if (searchQuery.value) {
    const queryLower = searchQuery.value.toLowerCase()
    filteredList = filteredList.filter(comic =>
      comic.title.toLowerCase().includes(queryLower)
    )
  }

  // 2. Filter by genre
  if (selectedGenre.value !== 'All Genres') {
    const genreFilter = selectedGenre.value.toLowerCase()
    filteredList = filteredList.filter(comic => {
      if (!comic.genres) return false
      const comicGenres = comic.genres.map((g: any) => (typeof g === 'string' ? g : g.name).toLowerCase())
      return comicGenres.includes(genreFilter)
    })
  }

  // 3. Filter by status
  if (selectedStatus.value !== 'All Status') {
    const statusFilter = selectedStatus.value.toLowerCase()
    filteredList = filteredList.filter(comic =>
      comic.status?.toLowerCase() === statusFilter
    )
  }

  // 4. Filter by year
  if (selectedYear.value !== 'All Years') {
    const yearFilter = parseInt(selectedYear.value)
    filteredList = filteredList.filter(comic =>
      comic.release_year === yearFilter
    )
  }

  // 5. Sort
  if (sortBy.value === 'popular') {
    // Popular: kombinasi rating dan jumlah reviews (jika ada)
    // Atau bisa pakai view_count jika API mengirim field tersebut
    filteredList.sort((a, b) => {
      const scoreA = (a.average_rating || 0) * a.reviews 
      const scoreB = (b.average_rating || 0) * b.reviews
      return scoreB - scoreA
    })
  } else if (sortBy.value === 'rating') {
    // Highest rated: sort by rating descending
    filteredList.sort((a, b) => {
      const ratingA = a.average_rating || 0
      const ratingB = b.average_rating || 0
      return ratingB - ratingA
    })
  } else if (sortBy.value === 'title') {
    // Title A-Z: alphabetical ascending
    filteredList.sort((a, b) => a.title.localeCompare(b.title))
  }

  return filteredList
})
</script>

<template>
  <div class="min-h-screen">

    <!-- Header -->
    <header class="bg-gradient-to-b from-slate-800 to-slate-900 border-b border-slate-700">
      <div class="max-w-7xl mx-auto px-6 py-8">
        <h1 class="text-3xl font-bold text-white mb-2">Novels</h1>
        <p class="text-slate-400">Browse and discover novels from our collection</p>
      </div>
    </header>

    <!-- Controls Bar -->
    <div class="bg-slate-900 border-b border-slate-700 sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-6 py-4">
        <div class="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">

          <!-- Search Input -->
          <div class="relative flex-1 max-w-md">
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Search comics..."
              class="w-full px-4 py-2 pl-10 text-sm bg-slate-800 border border-slate-600 rounded text-white placeholder-slate-500 focus:outline-none focus:border-green-400 transition-colors"
            />
            <Icon name="heroicons:magnifying-glass" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            
            <!-- Clear Search -->
            <button 
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <Icon name="heroicons:x-mark" class="w-4 h-4" />
            </button>
          </div>

          <!-- Sort & Filter -->
          <div class="flex gap-3">
            <select 
              v-model="sortBy" 
              class="px-4 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors"
            >
              <option value="popular">Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="title">Title (A-Z)</option>
            </select>

            <!-- Filter Button with Badge -->
            <button 
              @click="showFilters = !showFilters" 
              class="relative px-4 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 flex items-center gap-2 transition-colors"
              :class="{ 'border-green-400 bg-slate-700': activeFiltersCount > 0 }"
            >
              <Icon name="heroicons:funnel" class="w-4 h-4" />
              Filters
              <!-- Active Filter Badge -->
              <span 
                v-if="activeFiltersCount > 0" 
                class="absolute -top-1 -right-1 w-5 h-5 bg-green-500 text-white text-xs rounded-full flex items-center justify-center font-medium"
              >
                {{ activeFiltersCount }}
              </span>
            </button>

            <!-- Reset Filters -->
            <button 
              v-if="activeFiltersCount > 0 || searchQuery"
              @click="resetFilters"
              class="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors flex items-center gap-1"
            >
              <Icon name="heroicons:arrow-path" class="w-4 h-4" />
              Reset
            </button>
          </div>
        </div>

        <!-- Filter Panel -->
        <transition
          enter-active-class="transition-all duration-200 ease-out"
          enter-from-class="opacity-0 -translate-y-2"
          enter-to-class="opacity-100 translate-y-0"
          leave-active-class="transition-all duration-150 ease-in"
          leave-from-class="opacity-100 translate-y-0"
          leave-to-class="opacity-0 -translate-y-2"
        >
          <div v-if="showFilters" class="mt-4 p-4 bg-slate-800 rounded-lg">
            <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
              <!-- Genre -->
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">Genre</label>
                <select v-model="selectedGenre" class="w-full px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors">
                  <option v-for="genre in genreOptions" :key="genre">{{ genre }}</option>
                </select>
              </div>

              <!-- Status -->
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">Status</label>
                <select v-model="selectedStatus" class="w-full px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors">
                  <option v-for="status in statusOptions" :key="status">{{ status }}</option>
                </select>
              </div>

              <!-- Year -->
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">Year</label>
                <select v-model="selectedYear" class="w-full px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors">
                  <option v-for="year in yearOptions" :key="year">{{ year }}</option>
                </select>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Comics List -->
    <main class="max-w-7xl mx-auto px-6 py-8">
      <!-- Active Filters Display -->
      <div class="mb-6 flex flex-wrap items-center gap-2">
        <span class="text-slate-400 text-sm flex items-center gap-2">
          <Icon name="heroicons:book-open" class="w-4 h-4" />
          {{ filteredComics.length }} novels found
        </span>
        
        <!-- Sorting indicator -->
        <span class="text-slate-500 text-xs">
          • Sorted by: <span class="text-green-400">{{ sortBy === 'popular' ? 'Popular' : sortBy === 'rating' ? 'Highest Rated' : 'Title (A-Z)' }}</span>
        </span>
        
        <!-- Filter Tags -->
        <div v-if="activeFiltersCount > 0" class="flex flex-wrap gap-2">
          <span v-if="selectedGenre !== 'All Genres'" class="px-2 py-1 bg-slate-800 text-green-400 text-xs rounded-full flex items-center gap-1">
            Genre: {{ selectedGenre }}
            <button @click="selectedGenre = 'All Genres'" class="hover:text-white">
              <Icon name="heroicons:x-mark" class="w-3 h-3" />
            </button>
          </span>
          <span v-if="selectedStatus !== 'All Status'" class="px-2 py-1 bg-slate-800 text-green-400 text-xs rounded-full flex items-center gap-1">
            {{ selectedStatus }}
            <button @click="selectedStatus = 'All Status'" class="hover:text-white">
              <Icon name="heroicons:x-mark" class="w-3 h-3" />
            </button>
          </span>
          <span v-if="selectedYear !== 'All Years'" class="px-2 py-1 bg-slate-800 text-green-400 text-xs rounded-full flex items-center gap-1">
            {{ selectedYear }}
            <button @click="selectedYear = 'All Years'" class="hover:text-white">
              <Icon name="heroicons:x-mark" class="w-3 h-3" />
            </button>
          </span>
        </div>
      </div>

      <!-- Loading -->
      <div v-if="novelsState.pending.value" class="text-center py-12 text-slate-400">
        <Icon name="line-md:loading-loop" class="w-8 h-8 mx-auto mb-4" />
        <p class="mt-4">Loading novels...</p>
      </div>

      <!-- Grid -->
      <div v-else-if="filteredComics.length > 0" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <MediaCard v-for="comic in filteredComics" :key="comic.id" :item="comic" />
      </div>

      <!-- Empty State -->
      <div v-else class="text-center py-12">
        <Icon name="heroicons:face-frown" class="w-16 h-16 mx-auto text-slate-600 mb-4" />
        <h3 class="text-lg font-medium text-slate-300 mb-2">No comics found</h3>
        <p class="text-slate-500 mb-4">Try adjusting your search or filters</p>
        <button 
          @click="resetFilters"
          class="px-4 py-2 text-sm bg-slate-800 hover:bg-slate-700 text-white rounded transition-colors inline-flex items-center gap-2"
        >
          <Icon name="heroicons:arrow-path" class="w-4 h-4" />
          Clear All Filters
        </button>
      </div>
    </main>
  </div>
</template>