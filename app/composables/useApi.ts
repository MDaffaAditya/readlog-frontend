import { useRuntimeConfig } from 'nuxt/app'
import type { StatsResponse } from '~/types/stats'

export const useApi = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  const normalizeCover = (cover: string | null) => {
    if (!cover) return null
    return cover.startsWith('http')
      ? cover
      : `${apiBase}${cover}`
  }

  // COMICS
  // 📚 Comic List
  const comicsState = useFetch(`${apiBase}/comics/`, {
    key: 'comics-list',
    credentials: 'include',
    transform: (data: any[]) =>
      (Array.isArray(data) ? data : []).map(item => ({
        ...item,
        cover: normalizeCover(item.cover_image)
      }))
  })

  // 📘 Comic Detail
  const useComicDetail = (id: string | number) => {
    return useFetch(`${apiBase}/comics/${id}/`, {
      key: `comic-${id}`,
      credentials: 'include',
      transform: (data: any) => ({
        ...data,
        cover: normalizeCover(data.cover_image)
      })
    })
  }

  // NOVELS
  // 📚 Novel List
  const novelsState = useFetch(`${apiBase}/novels/`, {
    key: 'novels-list',
    credentials: 'include',
    transform: (data: any[]) =>
      (Array.isArray(data) ? data : []).map(item => ({
        ...item,
        cover: normalizeCover(item.cover_image)
      }))
  })

  // 📕 Novel Detail
  const useNovelDetail = (id: string | number) => {
    return useFetch(`${apiBase}/novels/${id}/`, {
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

  return {
    // list
    comicsState,
    novelsState,

    // detail
    useComicDetail,
    useNovelDetail,

    // stats
    statsState
  }
}
