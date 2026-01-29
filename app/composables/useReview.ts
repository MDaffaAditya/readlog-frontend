import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import type { ReviewResponse } from '~/types/review'

export const useReview = () => {
  const { fetchWithAuth, user } = useAuth()
  const apiBase = useRuntimeConfig().public.apiBase

  // STATE
  const reviewsByComic = ref<Record<number, ReviewResponse[]>>({})
  const reviewsByNovel = ref<Record<number, ReviewResponse[]>>({})

  /**
   * FETCH REVIEWS
   * @param isLoadMore - Jika true, data baru akan ditambahkan ke data lama (append)
   */
  const fetchReviews = async (
    comicId?: number | null, 
    novelId?: number | null, 
    page: number = 1, 
    limit: number = 5,
    isLoadMore: boolean = false
  ) => {
    if (!comicId && !novelId) return

    // Bangun query params untuk pagination
    const mediaParam = comicId ? `comic=${comicId}` : `novel=${novelId}`
    const paginationParams = `&page=${page}&limit=${limit}`
    const url = `${apiBase}/reviews/?${mediaParam}${paginationParams}`

    try {
      const response: any = await fetchWithAuth(url)
      const newReviews = response?.results || response || []

      if (comicId) {
        const id = Number(comicId)
        // Jika isLoadMore true, gabungkan array lama dengan array baru
        if (isLoadMore && reviewsByComic.value[id]) {
          reviewsByComic.value[id] = [...reviewsByComic.value[id], ...newReviews]
        } else {
          reviewsByComic.value[id] = newReviews
        }
      } else if (novelId) {
        const id = Number(novelId)
        if (isLoadMore && reviewsByNovel.value[id]) {
          reviewsByNovel.value[id] = [...reviewsByNovel.value[id], ...newReviews]
        } else {
          reviewsByNovel.value[id] = newReviews
        }
      }
      
      return newReviews // Mengembalikan hasil untuk pengecekan hasMore di UI
    } catch (err) {
      console.error('Fetch Reviews Error:', err)
      return []
    }
  }

  // CREATE
  const createReview = async (data: {
    comic?: number
    novel?: number
    rating: number
    content: string
  }): Promise<ReviewResponse> => {
    const review: ReviewResponse = await fetchWithAuth(
      `${apiBase}/reviews/`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      }
    )

    // Reset ke page 1 saat posting review baru agar review terbaru muncul di atas
    await fetchReviews(data.comic, data.novel, 1, 5, false)
    return review
  }

  // UPDATE & DELETE tetap sama, namun memanggil fetchReviews dengan parameter default (reset)
  const updateReview = async (id: number, data: { rating: number; content: string }, comicId?: number | null, novelId?: number | null) => {
    const review = await fetchWithAuth(`${apiBase}/reviews/${id}/`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    })
    if (comicId || novelId) await fetchReviews(comicId, novelId, 1, 5, false)
    return review
  }

  const deleteReview = async (id: number, comicId?: number | null, novelId?: number | null) => {
    await fetchWithAuth(`${apiBase}/reviews/${id}/`, { method: 'DELETE' })
    if (comicId || novelId) await fetchReviews(comicId, novelId, 1, 5, false)
    return true
  }

  return {
    reviewsByComic,
    reviewsByNovel,
    fetchReviews,
    createReview,
    updateReview,
    deleteReview,
    user
  }
}