<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import SidebarAction from '~/components/media/SidebarAction.vue'
import InfoSection from '~/components/media/InfoSection.vue'
import ReviewSection from '~/components/media/ReviewSection.vue'

// --- COMPOSABLES ---
const route = useRoute()
const { isAuthenticated, user } = useAuth()
const { useComicDetail } = useApi()
const { reviewsByComic, fetchReviews, createReview, updateReview, deleteReview } = useReview()
const { share } = useShare()
const { showScrollTop, scrollToTop } = useScrollTop()
const { open } = usePopup()

// --- STATE ---
const comicId = route.params.id as string
const isSubmitting = ref(false)

// --- MEDIA INTERACTIONS (FAVORITE & LIBRARY) ---
const { 
  favState, isFavLoading, checkFavoriteStatus, toggleFavorite,
  libState, isLibLoading, checkLibStatus, handleLibUpdate, handleRemoveFromLibrary, handleQuickStep 
} = useMediaInteractions(comicId, 'comic', user, isAuthenticated)

// --- DATA FETCHING ---
const { data: comic, pending, error, refresh } = useComicDetail(comicId)

// --- SEO META ---
useSeoMeta({
  title: () => comic.value?.title || 'Comic Detail',
  description: () => comic.value?.synopsis?.substring(0, 160) || 'Read comic details, reviews, and add to your library',
  ogTitle: () => comic.value?.title,
  ogDescription: () => comic.value?.synopsis?.substring(0, 160),
  ogImage: () => comic.value?.cover,
  ogType: 'book',
  twitterCard: 'summary_large_image',
  twitterTitle: () => comic.value?.title,
  twitterDescription: () => comic.value?.synopsis?.substring(0, 160),
  twitterImage: () => comic.value?.cover,
})

// --- REVIEW LOGIC ---
const reviewPage = ref(1)
const reviewLimit = ref(20)
const isLoadingMore = ref(false)
const hasMoreReviews = ref(false) 
const reviews = computed(() => reviewsByComic.value[Number(comicId)] || [])

const loadReviews = async (isMore = false) => {
  if (isMore && (isLoadingMore.value || !hasMoreReviews.value)) return
  
  if (isMore) {
    isLoadingMore.value = true
  } else {
    reviewPage.value = 1
    hasMoreReviews.value = true 
  }

  try {
    const page = isMore ? reviewPage.value + 1 : 1
    const result = await fetchReviews(Number(comicId), null, page, reviewLimit.value, isMore)
    
    if (!result || result.length < reviewLimit.value) {
      hasMoreReviews.value = false
    } else {
      hasMoreReviews.value = true
    }

    if (isMore) reviewPage.value = page
  } catch (e: any) {

    if (e.statusCode === 404 || e.response?.status === 404) {
      hasMoreReviews.value = false
    } else {
      console.error('Fetch Reviews Error:', e)
      open('Failed to load reviews', 'error')
    }
  } finally {
    isLoadingMore.value = false
  }
}

const submitReview = async (formData: any) => {
  if (!formData.content.trim()) return open('Please write your review')
  isSubmitting.value = true
  try {
    if (formData.id) {
      await updateReview(formData.id, { content: formData.content, rating: formData.rating }, Number(comicId))
    } else {
      await createReview({ comic: Number(comicId), content: formData.content, rating: formData.rating })
    }
    await refresh()
    await loadReviews(false) // Refresh list review ke halaman 1
    open('Review saved!', 'success')
  } catch (e) {
    open('Failed to submit review', 'error')
  } finally {
    isSubmitting.value = false
  }
}

const removeReview = (id: number) => {
  open('Are you sure you want to delete this review?', 'confirm', async () => {
    try {
      const success = await deleteReview(id, Number(comicId), undefined)
      if (success) {
        await refresh()
        await loadReviews(false)
        open('Review deleted', 'success')
      }
    } catch (e) {
      open('Failed to delete review', 'error')
    }
  })
}

// --- WATCHERS ---
watch(() => comic.value?.id, (id) => {
  if (id) { 
    loadReviews(false)
    checkFavoriteStatus()
    checkLibStatus()
  }
}, { immediate: true })
</script>

<template>
  <div class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 max-w-7xl mx-auto px-6 py-12 text-slate-200">
    
    <div v-if="pending" class="animate-pulse flex flex-col md:flex-row gap-8">
      <div class="w-full md:w-80 h-[450px] bg-slate-800/60 rounded-xl"></div>
      <div class="flex-1 space-y-6">
        <div class="h-12 bg-slate-800/60 rounded-lg w-3/4"></div>
        <div class="h-4 bg-slate-800/60 rounded-lg w-1/4"></div>
        <div class="h-40 bg-slate-800/60 rounded-lg w-full"></div>
      </div>
    </div>

    <div v-else-if="error || !comic" class="text-center py-20">
      <Icon name="heroicons:exclamation-triangle" class="w-16 h-16 text-slate-700 mx-auto mb-4"/>
      <h2 class="text-3xl text-white font-bold mb-3">Comic Not Found</h2>
      <p class="mb-8 text-slate-400">The comic you are looking for might have been removed or is temporarily unavailable.</p>
      <NuxtLink to="/comics" class="px-8 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold transition-all inline-block shadow-lg shadow-green-500/20">
        Back to Gallery
      </NuxtLink>
    </div>

    <div v-else>
      <NuxtLink to="/comics" class="inline-flex items-center gap-2 text-slate-400 hover:text-green-400 mb-8 transition-colors group">
        <Icon name="heroicons:arrow-left" class="w-5 h-5 group-hover:-translate-x-1 transition-transform"/>
        Back to Comics
      </NuxtLink>

      <div class="flex flex-col lg:flex-row gap-10">
        <SidebarAction
          :cover="comic.cover"
          :title="comic.title"
          :lib-state="libState"
          :fav-state="favState"
          :is-lib-loading="isLibLoading"
          :is-fav-loading="isFavLoading"
          :total-chapters="comic.total_chapters"
          @update:lib="handleLibUpdate"
          @remove:lib="handleRemoveFromLibrary"
          @step:progress="(d) => handleQuickStep(d, comic.total_chapters)"
          @toggle:fav="toggleFavorite"
          @share="share(comic.title)"
        />

        <InfoSection 
          :data="comic" 
          :review-count="reviews.length"
          list-route="/comics"
        />
      </div>

      <ReviewSection
        :reviews="reviews"
        :user="user"
        :is-authenticated="isAuthenticated"
        :is-loading-more="isLoadingMore"
        :has-more-reviews="hasMoreReviews"
        :is-submitting="isSubmitting"
        @submit="submitReview"
        @delete="removeReview"
        @load-more="loadReviews(true)"
      />
    </div>

    <Transition name="fade">
      <button 
        v-if="showScrollTop" 
        @click="scrollToTop" 
        class="fixed bottom-8 right-8 p-4 bg-green-500 text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all z-50 group"
      >
        <Icon name="heroicons:arrow-up-20-solid" class="w-6 h-6"/>
        <span class="absolute right-full mr-3 bg-slate-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">Scroll Top</span>
      </button>
    </Transition>
  </div>
</template>