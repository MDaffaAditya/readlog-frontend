import { ref, computed } from 'vue'
import type { ProfileResponse, ProfileUser, ProfileStats, ProfileReview } from '~/types/profile'

export const useProfile = () => {
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  // STATE
  const profile = ref<ProfileResponse | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // HELPERS
  const normalizeCover = (cover: string | null): string | null => {
    if (!cover) return null
    return cover.startsWith('http') ? cover : `${apiBase}${cover}`
  }

  // COMPUTED
  const user = computed(() => profile.value?.user || null)
  const stats = computed(() => profile.value?.stats || null)
  
  // Normalize cover images
  const reviews = computed(() => {
    if (!profile.value?.reviews) return []
    
    return profile.value.reviews.map((review) => {
      if (!review.media) {
        return review
      }
      
      // Normalize cover_image KALAU ADA
      return {
        ...review,
        media: {
          ...review.media,
          cover_image: normalizeCover(review.media.cover_image)
        }
      }
    })
  })

  // ACTION
  const fetchProfile = async (username: string): Promise<ProfileResponse | null> => {
    if (!username) {
      error.value = 'Username is required'
      return null
    }

    isLoading.value = true
    error.value = null

    try {
      const res = await $fetch<ProfileResponse>(`${apiBase}/profile/${username}/`, {
        credentials: 'include'
      })

      profile.value = res
      return res
    } catch (err: any) {
      console.error('Failed to fetch profile:', err)
      error.value = err.data?.message || err.message || 'Failed to load profile'
      profile.value = null
      return null
    } finally {
      isLoading.value = false
    }
  }

  const clearProfile = () => {
    profile.value = null
    error.value = null
  }

  return {
    profile,
    isLoading,
    error,
    user,
    stats,
    reviews,
    fetchProfile,
    clearProfile
  }
}