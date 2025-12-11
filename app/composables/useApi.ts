import { useRuntimeConfig } from 'nuxt/app'
import type { StatsResponse } from '~/types/stats'

export const useApi = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  // Untuk page index - shared data dengan caching
  const comicsState = useFetch(`${apiBase}/comics/`, {
    key: 'comics-list',
    transform: (data: any) => {
      return (Array.isArray(data) ? data : []).map(item => ({
        ...item,
        cover: item.cover_image ? `${apiBase}${item.cover_image}` : null
      }))
    }
  })

  const novelsState = useFetch(`${apiBase}/novels/`, {
    key: 'novels-list',
    transform: (data: any) => {
      return (Array.isArray(data) ? data : []).map(item => ({
        ...item,
        cover: item.cover_image ? `${apiBase}${item.cover_image}` : null
      }))
    }
  })

  const statsState = useFetch<StatsResponse>(`${apiBase}/stats/`)


  return { 
    // Return state objects untuk page index
    comicsState,
    novelsState,
    statsState
  }
}