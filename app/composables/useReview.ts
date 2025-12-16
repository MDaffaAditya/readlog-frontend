import { ref, computed } from 'vue'
import { useAuth } from '~/composables/useAuth'
import type { ReviewResponse } from '~/types/review'

export const useReview = () => {
  const { fetchWithAuth, user } = useAuth()
  const apiBase = useRuntimeConfig().public.apiBase

  // STATE
  const reviewsByComic = ref<Record<number, ReviewResponse[]>>({})
  const reviewsByNovel = ref<Record<number, ReviewResponse[]>>({})

  const normalizeReview = (review: ReviewResponse): ReviewResponse => ({
    ...review,
    created_at: review.created_at
  })

  // FETCH
  const fetchReviews = async (comicId?: number, novelId?: number) => {
    try {
      let url = `${apiBase}/reviews`

      if (comicId !== undefined) {
        url += `?comic=${comicId}`
        reviewsByComic.value[comicId] = []
      } else if (novelId !== undefined) {
        url += `?novel=${novelId}`
        reviewsByNovel.value[novelId] = []
      } else return

      const res: ReviewResponse[] = await fetchWithAuth(url)

      if (comicId !== undefined) {
        reviewsByComic.value[comicId] = res.map(normalizeReview)
      } else {
        reviewsByNovel.value[novelId!] = res.map(normalizeReview)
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
      const res: ReviewResponse = await fetchWithAuth(
        `${apiBase}/reviews/`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        }
      )

      if (data.comic !== undefined) {
        await fetchReviews(data.comic)
      } else if (data.novel !== undefined) {
        await fetchReviews(undefined, data.novel)
      }

      // Refresh semua data Nuxt untuk update rating di MediaCard
      refreshNuxtData()

      return res
    } catch (err: any) {
      console.error('Failed to create review:', err)
      alert(err?.message || 'Failed to create review')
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
      const res: ReviewResponse = await fetchWithAuth(
        `${apiBase}/reviews/${id}/`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        }
      )

      if (comicId !== undefined) {
        await fetchReviews(comicId)
      } else if (novelId !== undefined) {
        await fetchReviews(undefined, novelId)
      }

      // Refresh semua data Nuxt untuk update rating di MediaCard
      refreshNuxtData()

      return res
    } catch (err: any) {
      console.error('Failed to update review:', err)
      alert(err?.message || 'Failed to update review')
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

      if (comicId !== undefined) {
        await fetchReviews(comicId)
      } else if (novelId !== undefined) {
        await fetchReviews(undefined, novelId)
      }

      // Refresh semua data Nuxt untuk update rating di MediaCard
      refreshNuxtData()

      return true
    } catch (err: any) {
      console.error('Failed to delete review:', err)
      alert(err?.message || 'Failed to delete review')
      return false
    }
  }

  return {
    // state
    reviewsByComic,
    reviewsByNovel,

    // actions
    fetchReviews,
    createReview,
    updateReview,
    deleteReview,

    // auth
    user
  }
}