<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import SidebarAction from '~/components/media/SidebarAction.vue'
import InfoSection from '~/components/media/InfoSection.vue'
import ReviewSection from '~/components/media/ReviewSection.vue'

// --- COMPOSABLES ---
const route = useRoute()
const { isAuthenticated, user } = useAuth()
const { useNovelDetail } = useApi() // Menggunakan endpoint khusus novel
const { reviewsByNovel, fetchReviews, createReview, updateReview, deleteReview } = useReview()
const { share } = useShare()
const { showScrollTop, scrollToTop } = useScrollTop()
const { open } = usePopup()

// --- STATE ---
const novelId = route.params.id as string
const isSubmitting = ref(false)

// --- MEDIA INTERACTIONS (FAVORITE & LIBRARY) ---
// Parameter kedua adalah 'novel' untuk membedakan target simpan di database
const { 
  favState, isFavLoading, checkFavoriteStatus, toggleFavorite,
  libState, isLibLoading, checkLibStatus, handleLibUpdate, handleRemoveFromLibrary, handleQuickStep 
} = useMediaInteractions(novelId, 'novel', user, isAuthenticated)

// --- DATA FETCHING ---
const { data: novel, pending, error, refresh } = useNovelDetail(novelId)

// --- SEO META ---
useSeoMeta({
  title: () => novel.value?.title || 'Novel Detail',
  description: () => novel.value?.synopsis?.substring(0, 160) || 'Read novel details, reviews, and add to your library',
  ogTitle: () => novel.value?.title,
  ogDescription: () => novel.value?.synopsis?.substring(0, 160),
  ogImage: () => novel.value?.cover,
  ogType: 'book',
  twitterCard: 'summary_large_image',
  twitterTitle: () => novel.value?.title,
  twitterDescription: () => novel.value?.synopsis?.substring(0, 160),
  twitterImage: () => novel.value?.cover,
})

// --- REVIEW LOGIC ---
const reviewPage = ref(1)
const reviewLimit = ref(20)
const isLoadingMore = ref(false)
const hasMoreReviews = ref(false)
const reviews = computed(() => reviewsByNovel.value[Number(novelId)] || [])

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
    // Parameter: (comicId: null, novelId: Number, page, limit, isMore)
    const result = await fetchReviews(null, Number(novelId), page, reviewLimit.value, isMore)
    
    if (!result || result.length < reviewLimit.value) {
      hasMoreReviews.value = false
    } else {
      hasMoreReviews.value = true
    }

    if (isMore) reviewPage.value = page
  } catch (e: any) {
    // Tangani 404 sebagai "data habis" agar tidak muncul popup error mengganggu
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
      // Update review (ID, data, comicId: null, novelId: Number)
      await updateReview(formData.id, { content: formData.content, rating: formData.rating }, undefined, Number(novelId))
    } else {
      // Create review (payload novel)
      await createReview({ novel: Number(novelId), content: formData.content, rating: formData.rating })
    }
    await refresh()
    await loadReviews(false)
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
      // Delete (id, comicId: null, novelId: Number)
      const success = await deleteReview(id, undefined, Number(novelId))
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
watch(() => novel.value?.id, (id) => {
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

    <div v-else-if="error || !novel" class="text-center py-20">
      <Icon name="heroicons:exclamation-triangle" class="w-16 h-16 text-slate-700 mx-auto mb-4"/>
      <h2 class="text-3xl text-white font-bold mb-3">Novel Not Found</h2>
      <p class="mb-8 text-slate-400">The novel you are looking for might have been moved or removed.</p>
      <NuxtLink to="/novels" class="px-8 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg font-bold transition-all inline-block">
        Back to Novels
      </NuxtLink>
    </div>

    <div v-else>
      <NuxtLink to="/novels" class="inline-flex items-center gap-2 text-slate-400 hover:text-green-400 mb-8 transition-colors group">
        <Icon name="heroicons:arrow-left" class="w-5 h-5 group-hover:-translate-x-1 transition-transform"/>
        Back to Novels
      </NuxtLink>

      <div class="flex flex-col lg:flex-row gap-10">
        <SidebarAction
          :cover="novel.cover"
          :title="novel.title"
          :lib-state="libState"
          :fav-state="favState"
          :is-lib-loading="isLibLoading"
          :is-fav-loading="isFavLoading"
          :total-chapters="novel.total_chapters"
          @update:lib="handleLibUpdate"
          @remove:lib="handleRemoveFromLibrary"
          @step:progress="(d) => handleQuickStep(d, novel.total_chapters)"
          @toggle:fav="toggleFavorite"
          @share="share(novel.title)"
        />

        <InfoSection 
          :data="novel" 
          :review-count="reviews.length"
          list-route="/novels"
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
        class="fixed bottom-8 right-8 p-4 bg-green-500 text-white rounded-full shadow-2xl hover:scale-110 active:scale-95 transition-all z-50 shadow-green-500/20"
      >
        <Icon name="heroicons:arrow-up-20-solid" class="w-6 h-6"/>
      </button>
    </Transition>
  </div>
</template>