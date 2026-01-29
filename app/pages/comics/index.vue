<script setup lang="ts">
import MediaCard from '@/components/MediaCard.vue'
import { useComicsFilter } from '~/composables/useComicFilter'
import { computed } from 'vue'

const {
  comicsState,
  searchQuery,
  sortBy,
  showFilters,
  selectedType,
  selectedGenre,
  selectedStatus,
  selectedYear,
  typeOptions,
  genreOptions,
  statusOptions,
  yearOptions,
  activeFiltersCount,
  currentPage,
  totalPages,
  totalCount,
  pageSize,
  resetFilters,
  goToPage,
} = useComicsFilter()

const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})
</script>

<template>
  <div class="min-h-screen">
    <!-- Header -->
    <header class="bg-gradient-to-b from-slate-800 to-slate-900 border-b border-slate-700">
      <div class="max-w-7xl mx-auto px-6 py-8">
        <h1 class="text-3xl font-bold text-white mb-2">Comics</h1>
        <p class="text-slate-400">Browse and discover comics from our collection</p>
      </div>
    </header>

    <!-- Type Tabs -->
    <div class="bg-slate-900 border-b border-slate-700">
      <div class="max-w-7xl mx-auto px-6">
        <div class="flex gap-1 overflow-x-auto scrollbar-hide">
          <button
            v-for="type in typeOptions"
            :key="type"
            @click="selectedType = type"
            class="px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors border-b-2"
            :class="selectedType === type
              ? 'text-green-400 border-green-400'
              : 'text-slate-400 border-transparent hover:text-white hover:border-slate-600'"
          >
            {{ type }}
          </button>
        </div>
      </div>
    </div>

    <!-- Controls Bar -->
    <div class="bg-slate-900 border-b border-slate-700 sticky top-0 z-10">
      <div class="max-w-7xl mx-auto px-6 py-4">
        <div class="flex flex-col md:flex-row gap-4 md:items-center md:justify-between">
          <div class="relative flex-1 max-w-md">
            <input 
              v-model="searchQuery"
              type="text" 
              placeholder="Search comics..."
              class="w-full px-4 py-2 pl-10 text-sm bg-slate-800 border border-slate-600 rounded text-white placeholder-slate-500 focus:outline-none focus:border-green-400 transition-colors"
            />
            <Icon name="heroicons:magnifying-glass" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <button 
              v-if="searchQuery"
              @click="searchQuery = ''"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
            >
              <Icon name="heroicons:x-mark" class="w-4 h-4" />
            </button>
          </div>

          <div class="flex gap-3">
            <select 
              v-model="sortBy" 
              class="px-4 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors"
            >
              <option value="popular">Popular</option>
              <option value="rating">Highest Rated</option>
              <option value="title">Title (A-Z)</option>
            </select>

            <button 
              @click="showFilters = !showFilters" 
              class="relative px-4 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 flex items-center gap-2 transition-colors"
              :class="{ 'border-green-400 bg-slate-700': activeFiltersCount > 0 }"
            >
              <Icon name="heroicons:funnel" class="w-4 h-4" />
              Filters
              <span 
                v-if="activeFiltersCount > 0" 
                class="absolute -top-1 -right-1 w-5 h-5 bg-green-500 text-white text-xs rounded-full flex items-center justify-center font-medium"
              >
                {{ activeFiltersCount }}
              </span>
            </button>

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
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">Genre</label>
                <select 
                  v-model="selectedGenre" 
                  class="w-full px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors cursor-pointer"
                >
                  <option v-for="genre in genreOptions" :key="genre" :value="genre">{{ genre }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">Status</label>
                <select 
                  v-model="selectedStatus" 
                  class="w-full px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors cursor-pointer"
                >
                  <option v-for="status in statusOptions" :key="status" :value="status">{{ status }}</option>
                </select>
              </div>
              <div>
                <label class="block text-sm font-medium text-slate-300 mb-2">Year</label>
                <select 
                  v-model="selectedYear" 
                  class="w-full px-3 py-2 text-sm bg-slate-700 border border-slate-600 rounded text-white focus:outline-none focus:border-green-400 transition-colors cursor-pointer"
                >
                  <option v-for="year in yearOptions" :key="year" :value="year">{{ year }}</option>
                </select>
              </div>
            </div>
          </div>
        </transition>
      </div>
    </div>

    <!-- Comics List -->
    <main class="max-w-7xl mx-auto px-6 py-8">
      <div class="mb-6 flex flex-wrap items-center gap-2">
        <span class="text-slate-400 text-sm flex items-center gap-2">
          <Icon name="heroicons:book-open" class="w-4 h-4" />
          {{ totalCount }} comics found
        </span>
        <span class="text-slate-500 text-xs">
          • Sorted by: <span class="text-green-400">{{ sortBy === 'popular' ? 'Popular' : sortBy === 'rating' ? 'Highest Rated' : 'Title (A-Z)' }}</span>
        </span>
        <div v-if="activeFiltersCount > 0" class="flex flex-wrap gap-2">
          <span v-if="selectedType !== 'All Types'" class="px-2 py-1 bg-slate-800 text-green-400 text-xs rounded-full flex items-center gap-1">
            Type: {{ selectedType }}
            <button @click="selectedType = 'All Types'" class="hover:text-white">
              <Icon name="heroicons:x-mark" class="w-3 h-3" />
            </button>
          </span>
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

      <!-- Loading, Grid, Empty State, Pagination - tetap sama seperti sebelumnya -->
      
      <div v-if="comicsState.pending" class="text-center py-12 text-slate-400">
        <Icon name="line-md:loading-loop" class="w-8 h-8 mx-auto mb-4" />
        <p class="mt-4">Loading comics...</p>
      </div>

      <div v-else-if="comicsState.data.length > 0" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <MediaCard v-for="comic in comicsState.data" :key="comic.id" :item="comic" />
      </div>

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

      <!-- Pagination (sama seperti sebelumnya) -->
      <div v-if="!comicsState.pending && totalPages > 1" class="mt-8 flex flex-col items-center gap-4">
        <div class="flex items-center gap-2">
          <button
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="px-3 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          >
            <Icon name="heroicons:chevron-left" class="w-4 h-4" />
            Previous
          </button>

          <div class="flex gap-1">
            <button
              v-if="currentPage > 3"
              @click="goToPage(1)"
              class="w-10 h-10 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 transition-colors"
            >
              1
            </button>
            
            <span v-if="currentPage > 4" class="w-10 h-10 flex items-center justify-center text-slate-500">...</span>

            <button
              v-for="page in visiblePages"
              :key="page"
              @click="goToPage(page)"
              class="w-10 h-10 text-sm rounded transition-colors"
              :class="page === currentPage 
                ? 'bg-green-500 text-white font-medium' 
                : 'bg-slate-800 border border-slate-600 text-white hover:bg-slate-700'"
            >
              {{ page }}
            </button>

            <span v-if="currentPage < totalPages - 3" class="w-10 h-10 flex items-center justify-center text-slate-500">...</span>

            <button
              v-if="currentPage < totalPages - 2"
              @click="goToPage(totalPages)"
              class="w-10 h-10 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 transition-colors"
            >
              {{ totalPages }}
            </button>
          </div>

          <button
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="px-3 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          >
            Next
            <Icon name="heroicons:chevron-right" class="w-4 h-4" />
          </button>
        </div>

        <div class="text-center text-sm text-slate-400">
          Page {{ currentPage }} of {{ totalPages }} • Showing {{ ((currentPage - 1) * pageSize) + 1 }}-{{ Math.min(currentPage * pageSize, totalCount) }} of {{ totalCount }} comics
        </div>
      </div>
    </main>
  </div>
</template>