import { ref } from 'vue'
import { useRuntimeConfig } from 'nuxt/app'
import type { StatsResponse } from '~/types/stats'

export const useApi = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  // Normalize cover image URL
  const normalizeCover = (cover: string | null) => {
    if (!cover) return null
    return cover.startsWith('http') ? cover : `${apiBase}${cover}`
  }

  // COMICS STATE with Pagination
  const comicsState = ref({
    data: [] as any[],
    pending: false,
    error: null as any,
    count: 0,
    next: null as string | null,
    previous: null as string | null
  })

  const fetchComics = async (params: Record<string, string | number> = {}) => {
    comicsState.value.pending = true
    comicsState.value.error = null

    try {
      const queryString = new URLSearchParams(
        Object.entries(params).map(([k, v]) => [k, String(v)])
      ).toString()

      const url = `${apiBase}/comics/${queryString ? '?' + queryString : ''}`

      const response = await $fetch<any>(url, { credentials: 'include' })
      
      const list = response?.results || response || []
      comicsState.value.data = (Array.isArray(list) ? list : []).map(item => ({
        ...item,
        cover: normalizeCover(item.cover_image)
      }))
      
      comicsState.value.count = response?.count || 0
      comicsState.value.next = response?.next || null
      comicsState.value.previous = response?.previous || null
    } catch (error) {
      comicsState.value.error = error
      console.error('Error fetching comics:', error)
    } finally {
      comicsState.value.pending = false
    }
  }

  const useComicDetail = (id: string | number) => {
    return useFetch<any>(`${apiBase}/comics/${id}/`, {
      key: `comic-${id}`,
      credentials: 'include',
      transform: (data: any) => ({
        ...data,
        cover: normalizeCover(data.cover_image)
      })
    })
  }

  // NOVELS STATE with Pagination
  const novelsState = ref({
    data: [] as any[],
    pending: false,
    error: null as any,
    count: 0,
    next: null as string | null,
    previous: null as string | null
  })

  const fetchNovels = async (params: Record<string, string | number> = {}) => {
    novelsState.value.pending = true
    novelsState.value.error = null

    try {
      const queryString = new URLSearchParams(
        Object.entries(params).map(([k, v]) => [k, String(v)])
      ).toString()

      const url = `${apiBase}/novels/${queryString ? '?' + queryString : ''}`

      const response = await $fetch<any>(url, { credentials: 'include' })
      
      const list = response?.results || response || []
      novelsState.value.data = (Array.isArray(list) ? list : []).map(item => ({
        ...item,
        cover: normalizeCover(item.cover_image)
      }))
      
      novelsState.value.count = response?.count || 0
      novelsState.value.next = response?.next || null
      novelsState.value.previous = response?.previous || null
    } catch (error) {
      novelsState.value.error = error
      console.error('Error fetching novels:', error)
    } finally {
      novelsState.value.pending = false
    }
  }

  const useNovelDetail = (id: string | number) => {
    return useFetch<any>(`${apiBase}/novels/${id}/`, {
      key: `novel-${id}`,
      credentials: 'include',
      transform: (data: any) => ({
        ...data,
        cover: normalizeCover(data.cover_image)
      })
    })
  }

  // STATS
  const statsState = useFetch<StatsResponse>(`${apiBase}/stats/`, {
    key: 'stats',
    credentials: 'include'
  })

  // GENRES 
  const fetchGenres = async () => {
    try {
      const response = await $fetch<any[]>(`${apiBase}/genres/`, {
        credentials: 'include'
      })
      return Array.isArray(response) ? response : []
    } catch (error) {
      console.error('Error fetching genres:', error)
      return []
    }
  }

  // EXPORT
  return {
    // Comics
    comicsState,
    fetchComics,
    useComicDetail,

    // Novels
    novelsState,
    fetchNovels,
    useNovelDetail,

    // Stats
    statsState,

    // Meta
    fetchGenres
  }
}