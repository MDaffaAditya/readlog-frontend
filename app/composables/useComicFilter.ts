import { ref, computed, watch, onMounted } from 'vue'
import { useApi } from '@/composables/useApi'
import { useRouter, useRoute } from 'vue-router'

export function useComicsFilter() {
  const { comicsState, fetchComics, fetchGenres } = useApi()
  const router = useRouter()
  const route = useRoute()
  
  // STATE
  const searchQuery = ref('')
  const sortBy = ref<'popular' | 'rating' | 'title'>('popular')
  const showFilters = ref(false)
  const selectedType = ref('All Types')
  const selectedGenre = ref('All Genres')
  const selectedStatus = ref('All Status')
  const selectedYear = ref('All Years')
  const currentPage = ref(1)

  // Debounce state
  let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

  // OPTIONS
  const typeOptions = ref<string[]>([
    'All Types',
    'Manga',
    'Manhwa', 
    'Manhua',
    'Comic'
  ])
  const genreOptions = ref<string[]>(['All Genres'])
  const statusOptions = ref<string[]>(['All Status', 'Ongoing', 'Completed', 'Hiatus'])
  const yearOptions = ref<string[]>(['All Years'])

  // COMPUTED - Backend default page_size = 20
  const pageSize = 20
  const totalPages = computed(() => Math.ceil(comicsState.value.count / pageSize))
  const totalCount = computed(() => comicsState.value.count)
  const activeFiltersCount = computed(() => {
    let count = 0
    if (searchQuery.value) count++
    if (selectedType.value !== 'All Types') count++
    if (selectedGenre.value !== 'All Genres') count++
    if (selectedStatus.value !== 'All Status') count++
    if (selectedYear.value !== 'All Years') count++
    return count
  })

  // INITIALIZATION
  onMounted(async () => {
    if (route.query.type) selectedType.value = String(route.query.type)
    if (route.query.genre) selectedGenre.value = String(route.query.genre)
    if (route.query.status) selectedStatus.value = String(route.query.status)
    if (route.query.year) selectedYear.value = String(route.query.year)
    if (route.query.search) searchQuery.value = String(route.query.search)
    if (route.query.sort) sortBy.value = route.query.sort as 'popular' | 'rating' | 'title'
    if (route.query.page) currentPage.value = parseInt(String(route.query.page))
    
    await initFilterData()
  })

  const initFilterData = async () => {
    try {
      const genres = await fetchGenres()
      if (genres?.length > 0) {
        genreOptions.value = ['All Genres', ...genres.map((g: any) => g.name).sort()]
      }
      await triggerFetch()
    } catch (error) {
      console.error('Error initializing comic filters:', error)
    }
  }

  const extractYears = (data: any[]) => {
    const years = new Set<number>()
    data.forEach(comic => { if (comic.release_year) years.add(comic.release_year) })
    
    if (yearOptions.value.length <= 1 && years.size > 0) {
      yearOptions.value = ['All Years', ...Array.from(years).sort((a, b) => b - a).map(String)]
    }
  }

  const triggerFetch = async () => {
    const params: Record<string, any> = {}

    // Pagination - hanya kirim jika bukan page 1
    if (currentPage.value > 1) {
      params.page = currentPage.value
    }

    if (searchQuery.value) params.search = searchQuery.value
    if (selectedType.value !== 'All Types') params.comic_type = selectedType.value.toLowerCase()
    if (selectedGenre.value !== 'All Genres') params.genre_name = selectedGenre.value
    if (selectedStatus.value !== 'All Status') params.status = selectedStatus.value.toLowerCase()
    if (selectedYear.value !== 'All Years') params.release_year = selectedYear.value

    const sortMap = { popular: '-popularity', rating: '-average_rating', title: 'title' }
    params.ordering = sortMap[sortBy.value]

    await router.push({
      query: {
        search: searchQuery.value || undefined,
        type: selectedType.value !== 'All Types' ? selectedType.value : undefined,
        genre: selectedGenre.value !== 'All Genres' ? selectedGenre.value : undefined,
        status: selectedStatus.value !== 'All Status' ? selectedStatus.value : undefined,
        year: selectedYear.value !== 'All Years' ? selectedYear.value : undefined,
        sort: sortBy.value !== 'popular' ? sortBy.value : undefined,
        page: currentPage.value > 1 ? currentPage.value.toString() : undefined,
      }
    })

    await fetchComics(params)

    if (comicsState.value.data && yearOptions.value.length <= 1) {
      extractYears(comicsState.value.data)
    }
  }

  // WATCHERS
  // Search dengan debounce 500ms
  watch(searchQuery, () => {
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer)
    }
    
    currentPage.value = 1
    
    searchDebounceTimer = setTimeout(() => {
      triggerFetch()
    }, 500)
  })

  // Filter lainnya langsung trigger (tanpa debounce)
  watch([selectedType, selectedGenre, selectedStatus, selectedYear, sortBy], () => {
    currentPage.value = 1
    triggerFetch()
  }, { deep: true })

  watch(currentPage, () => {
    triggerFetch()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  })

  // ACTIONS
  const resetFilters = () => {
    // Clear debounce timer jika ada
    if (searchDebounceTimer) {
      clearTimeout(searchDebounceTimer)
      searchDebounceTimer = null
    }
    
    searchQuery.value = ''
    selectedType.value = 'All Types'
    selectedGenre.value = 'All Genres'
    selectedStatus.value = 'All Status'
    selectedYear.value = 'All Years'
    sortBy.value = 'popular'
    currentPage.value = 1
    router.push({ query: {} })
  }

  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages.value) currentPage.value = page
  }

  return {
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
    goToPage
  }
}