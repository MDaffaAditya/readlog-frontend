import { ref, computed } from 'vue'
import { useApi } from '@/composables/useApi'

export function useComicsFilter() {
  // API State
  const { comicsState } = useApi()

  // Filter & Sort State
  const searchQuery = ref('')
  const sortBy = ref('popular')
  const showFilters = ref(false)
  const selectedGenre = ref('All Genres')
  const selectedStatus = ref('All Status')
  const selectedYear = ref('All Years')

  // Options untuk Select
  const genreOptions = computed(() => {
    if (!comicsState.data.value) return ['All Genres']
    const allGenres: string[] = []
    comicsState.data.value.forEach(comic => {
      if (comic.genres) {
        comic.genres.forEach((genre: any) => {
          const name = typeof genre === 'string' ? genre : genre.name
          if (name && !allGenres.includes(name)) allGenres.push(name)
        })
      }
    })
    return ['All Genres', ...allGenres.sort()]
  })

  const statusOptions = ['All Status', 'Ongoing', 'Completed']

  const yearOptions = computed(() => {
    if (!comicsState.data.value) return ['All Years']
    const allYears: number[] = []
    comicsState.data.value.forEach(comic => {
      if (comic.release_year && !allYears.includes(comic.release_year)) allYears.push(comic.release_year)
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

  // Computed: Filtered Comics
  const filteredComics = computed(() => {
    if (!comicsState.data.value) return []

    let filteredList = [...comicsState.data.value]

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
      filteredList.sort((a, b) => {
        const scoreA = (a.average_rating || 0) * a.reviews_count
        const scoreB = (b.average_rating || 0) * b.reviews_count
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
    comicsState,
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
    filteredComics,
  }
}
