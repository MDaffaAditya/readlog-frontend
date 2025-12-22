import { ref } from 'vue'
import { useAuth } from '~/composables/useAuth'
import { usePopup } from '~/composables/usePopup'
import type { ReviewResponse } from '~/types/review'

export const useReview = () => {
  const { fetchWithAuth, user } = useAuth()
  const { open: openPopup } = usePopup()
  const apiBase = useRuntimeConfig().public.apiBase

  // STATE
  const reviewsByComic = ref<Record<number, ReviewResponse[]>>({})
  const reviewsByNovel = ref<Record<number, ReviewResponse[]>>({})

  // FETCH
  const fetchReviews = async (comicId?: number, novelId?: number) => {
    if (comicId === undefined && novelId === undefined) return

    try {
      const params = comicId !== undefined 
        ? `?comic=${comicId}` 
        : `?novel=${novelId}`
      
      const response: any = await fetchWithAuth(`${apiBase}/reviews${params}`)
      
      // ✅ Handle pagination response
      const reviews = response?.results || response || []

      if (comicId !== undefined) {
        reviewsByComic.value[comicId] = reviews
      } else {
        reviewsByNovel.value[novelId!] = reviews
      }
    } catch (err) {
      console.error('Failed to fetch reviews:', err)
    }
  }

  // CREATE
  const createReview = async (data: {
    comic?: number
    novel?: number
    rating: number
    content: string
  }): Promise<ReviewResponse | null> => {
    try {
      const review: ReviewResponse = await fetchWithAuth(`${apiBase}/reviews/`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      await fetchReviews(data.comic, data.novel)
      refreshNuxtData()

      openPopup('Review created successfully!', 'success')
      return review
    } catch (err: any) {
      console.error('Failed to create review:', err)
      openPopup(err?.message || 'Failed to create review', 'error')
      return null
    }
  }

  // UPDATE
  const updateReview = async (
    id: number,
    data: { rating: number; content: string },
    comicId?: number,
    novelId?: number
  ): Promise<ReviewResponse | null> => {
    try {
      const review: ReviewResponse = await fetchWithAuth(`${apiBase}/reviews/${id}/`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      })

      await fetchReviews(comicId, novelId)
      refreshNuxtData()

      openPopup('Review updated successfully!', 'success')
      return review
    } catch (err: any) {
      console.error('Failed to update review:', err)
      openPopup(err?.message || 'Failed to update review', 'error')
      return null
    }
  }

  // DELETE
  const deleteReview = async (
    id: number,
    comicId?: number,
    novelId?: number
  ): Promise<boolean> => {
    try {
      await fetchWithAuth(`${apiBase}/reviews/${id}/`, {
        method: 'DELETE'
      })

      await fetchReviews(comicId, novelId)
      refreshNuxtData()

      openPopup('Review deleted successfully!', 'success')
      return true
    } catch (err: any) {
      console.error('Failed to delete review:', err)
      openPopup(err?.message || 'Failed to delete review', 'error')
      return false
    }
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