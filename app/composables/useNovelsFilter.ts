import { ref, computed, watchEffect } from 'vue'
import { useApi } from '@/composables/useApi'
import { useRoute } from 'vue-router'

export function useNovelsFilter() {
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

  // Sync query param 'search' dengan searchQuery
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

  // Reset semua Filter
  const resetFilters = () => {
    searchQuery.value = ''
    selectedGenre.value = 'All Genres'
    selectedStatus.value = 'All Status'
    selectedYear.value = 'All Years'
    sortBy.value = 'popular'
  }

  // Computed: Filtered Novels
  const filteredNovels = computed(() => {
    if (!novelsState.data.value) return []

    let filteredList = [...novelsState.data.value]

    // Filter by search query
    if (searchQuery.value) {
      const queryLower = searchQuery.value.toLowerCase()
      filteredList = filteredList.filter(novel =>
        novel.title.toLowerCase().includes(queryLower)
      )
    }

    // Filter by genre
    if (selectedGenre.value !== 'All Genres') {
      const genreFilter = selectedGenre.value.toLowerCase()
      filteredList = filteredList.filter(novel => {
        if (!novel.genres) return false
        const novelGenres = novel.genres.map((g: any) => (typeof g === 'string' ? g : g.name).toLowerCase())
        return novelGenres.includes(genreFilter)
      })
    }

    // Filter by status
    if (selectedStatus.value !== 'All Status') {
      const statusFilter = selectedStatus.value.toLowerCase()
      filteredList = filteredList.filter(novel =>
        novel.status?.toLowerCase() === statusFilter
      )
    }

    // Filter by year
    if (selectedYear.value !== 'All Years') {
      const yearFilter = parseInt(selectedYear.value)
      filteredList = filteredList.filter(novel =>
        novel.release_year === yearFilter
      )
    }

    // Sort
    if (sortBy.value === 'popular') {
      filteredList.sort((a, b) => {
        const scoreA = (a.average_rating || 0) * a.reviews 
        const scoreB = (b.average_rating || 0) * b.reviews
        return scoreB - scoreA
      })
    } else if (sortBy.value === 'rating') {
      filteredList.sort((a, b) => (b.average_rating || 0) - (a.average_rating || 0))
    } else if (sortBy.value === 'title') {
      filteredList.sort((a, b) => a.title.localeCompare(b.title))
    }

    return filteredList
  })

  return {
    novelsState,
    searchQuery,
    sortBy,
    showFilters,
    selectedGenre,
    selectedStatus,
    selectedYear,
    genreOptions,
    statusOptions,
    yearOptions,
    activeFiltersCount,
    resetFilters,
    filteredNovels,
  }
}
