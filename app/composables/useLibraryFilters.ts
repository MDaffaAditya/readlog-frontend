import { useDebounceFn } from '@vueuse/core'

export const useLibraryFilters = (username: string, refreshStats?: () => void) => {
  const route = useRoute()
  const router = useRouter()
  const { fetchLibrary } = useLibrary()

  // --- STATE ---
  const activeTab = ref(route.query.status?.toString() || 'all')
  const mediaType = ref(route.query.media?.toString() || 'all')
  const selectedGenre = ref(route.query.genre?.toString() || '')
  const searchQuery = ref(route.query.search?.toString() || '')
  
  const libraryItems = ref<any[]>([])
  const isLoading = ref(false)
  const page = ref(1)
  const hasNext = ref(false)

  // --- LOGIC ---
  const loadLibrary = async (reset = false) => {
    if (reset) {
      page.value = 1
      libraryItems.value = []
      
      // Update URL
      router.replace({
        query: {
          ...route.query,
          status: activeTab.value !== 'all' ? activeTab.value : undefined,
          media: mediaType.value !== 'all' ? mediaType.value : undefined,
          genre: selectedGenre.value || undefined,
          search: searchQuery.value || undefined
        }
      })
    }

    isLoading.value = true
    try {
      const params = {
        page: page.value,
        status: activeTab.value !== 'all' ? activeTab.value : undefined,
        media_type: mediaType.value, // PERBAIKAN: Ganti is_comic/is_novel jadi media_type
        genre: selectedGenre.value || undefined,
        search: searchQuery.value || undefined,
      }

      const response = await fetchLibrary(username, params)
      libraryItems.value = page.value === 1 ? response.results : [...libraryItems.value, ...response.results]
      hasNext.value = !!response.next
    } catch (err) {
      console.error('Fetch error:', err)
    } finally {
      isLoading.value = false
    }
  }

  // --- WATCHERS ---
  const debouncedSearch = useDebounceFn(() => loadLibrary(true), 500)
  watch([activeTab, mediaType, selectedGenre], () => loadLibrary(true))
  watch(searchQuery, debouncedSearch)

  return {
    activeTab,
    mediaType,
    selectedGenre,
    searchQuery,
    libraryItems,
    isLoading,
    page,
    hasNext,
    loadLibrary
  }
}