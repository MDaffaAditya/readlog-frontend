<script setup lang="ts">
const { user: currentUser } = useAuth()
const { deleteReview, updateReview } = useReview()
const { username } = useRoute().params
const { fetchWithAuth } = useAuth()
const { getRatingColor, getRatingBg } = useRating()
const config = useRuntimeConfig()
const { open } = usePopup()

const currentPage = ref(1)

// Fetch Data
const { data: reviews, pending, refresh } = await useAsyncData(
  `user-reviews-${username}-${currentPage.value}`, 
  () => fetchWithAuth(`${config.public.apiBase}/profiles/${username}/reviews/?page=${currentPage.value}`),
  { watch: [currentPage] } 
)

const totalPages = computed(() => Math.ceil(((reviews.value as any)?.count || 0) / 20))

// Visible pages computation (same as comics page)
const visiblePages = computed(() => {
  const pages = []
  const start = Math.max(1, currentPage.value - 2)
  const end = Math.min(totalPages.value, currentPage.value + 2)
  for (let i = start; i <= end; i++) pages.push(i)
  return pages
})

const goToPage = (page: number) => {
  if (page >= 1 && page <= totalPages.value) {
    currentPage.value = page
  }
}

watch(currentPage, () => {
  const element = document.getElementById('reviews-section')
  if (element) {
    element.scrollIntoView({ behavior: 'smooth' })
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
})

// Edit
const isEditing = ref<number | null>(null)
const editForm = ref({ rating: 5, content: '' })

const startEdit = (review: any) => {
  editForm.value = { rating: review.rating, content: review.content }
  isEditing.value = review.id
}

const handleUpdate = async (review: any) => {
  try {
    await updateReview(review.id, editForm.value, review.comic, review.novel)
    isEditing.value = null
    await refresh()
    open('Review updated!', 'success')
  } catch {
    open('Failed to update review', 'error')
  }
}

const handleDelete = async (review: any) => {
  open('Delete this review?', 'confirm', async () => {
    const success = await deleteReview(review.id, review.comic, review.novel)
    if (success) { await refresh(); open('Deleted', 'success') }
  })
}

const getMedia = (r: any) => {
  const detail = r.comic_detail || r.novel_detail
  if (!detail) return null
  return {
    ...detail,
    type: r.comic ? 'comics' : 'novels',
    id: r.comic || r.novel
  }
}

// Read More Logic
const expandedReviews = ref<Set<number>>(new Set())
const isMobile = ref(false)

const CHAR_LIMIT_MOBILE = 150
const CHAR_LIMIT_DESKTOP = 300

const toggleExpand = (reviewId: number) => {
  if (expandedReviews.value.has(reviewId)) {
    expandedReviews.value.delete(reviewId)
  } else {
    expandedReviews.value.add(reviewId)
  }
}

const shouldShowReadMore = (content: string) => {
  const limit = isMobile.value ? CHAR_LIMIT_MOBILE : CHAR_LIMIT_DESKTOP
  return content.length > limit
}

const getDisplayContent = (content: string, reviewId: number) => {
  const limit = isMobile.value ? CHAR_LIMIT_MOBILE : CHAR_LIMIT_DESKTOP
  const isExpanded = expandedReviews.value.has(reviewId)
  
  if (!shouldShowReadMore(content) || isExpanded) {
    return content
  }
  
  return content.substring(0, limit) + '...'
}

const checkMobile = () => {
  isMobile.value = window.innerWidth < 768
}

onMounted(() => {
  checkMobile()
  window.addEventListener('resize', checkMobile)
})

onUnmounted(() => {
  window.removeEventListener('resize', checkMobile)
})
</script>

<template>
  <div id="reviews-section" class="space-y-8">
    <div class="flex justify-between items-end border-b border-slate-800 pb-4">
      <div>
        <h2 class="text-2xl font-bold text-white">Reviews</h2>
        <p class="text-slate-500 text-sm mt-1">Total {{ (reviews as any)?.count || 0 }} contributions</p>
      </div>
    </div>

    <div v-if="(reviews as any)?.results?.length" class="space-y-4">
      <div v-for="review in (reviews as any).results" :key="review.id" 
        class="bg-slate-800/30 border border-slate-700/50 rounded-2xl p-4 md:p-5 hover:bg-slate-800/50 transition-all">
        
        <div class="flex gap-4 md:gap-5">
          <NuxtLink v-if="getMedia(review)" :to="`/${getMedia(review).type}/${getMedia(review).id}`" class="w-16 h-24 md:w-20 md:h-28 flex-shrink-0 overflow-hidden rounded-lg shadow-lg">
            <NuxtImg :src="getMedia(review).cover || getMedia(review).cover_image" class="w-full h-full object-cover" />
          </NuxtLink>

          <div class="flex-1 min-w-0">
            <div class="flex justify-between items-start mb-3">
              <div class="min-w-0 pr-2">
                <NuxtLink :to="`/${getMedia(review).type}/${getMedia(review).id}`" class="text-white font-bold hover:text-green-500 transition-colors line-clamp-1 text-sm md:text-base">
                  {{ getMedia(review).title }}
                </NuxtLink>
                <span class="text-[10px] text-slate-500 uppercase font-black tracking-tighter block md:inline">{{ getMedia(review).type }} • {{ new Date(review.created_at).toLocaleDateString() }}</span>
              </div>
              <div :class="getRatingBg(review.rating)" class="px-2 py-1 md:px-3 rounded-lg flex items-center gap-1 shadow-md shrink-0">
                <Icon name="ph:star-fill" class="text-yellow-500" size="12" />
                <span :class="getRatingColor(review.rating)" class="font-black text-xs md:text-sm">{{ review.rating }}</span>
              </div>
            </div>

            <div v-if="isEditing === review.id" class="space-y-4 bg-slate-900/80 p-4 rounded-xl border border-slate-700 shadow-inner">
                <div class="flex items-center justify-between">
                    <label class="text-[10px] font-black uppercase text-slate-500 tracking-widest">
                      Adjust Rating
                    </label>
                    <div :class="getRatingBg(editForm.rating)" class="px-2 py-0.5 rounded text-xs font-black">
                      <span :class="getRatingColor(editForm.rating)">{{ editForm.rating }}</span>
                      <span class="text-slate-500/50">/10</span>
                    </div>
                </div>

                <input 
                    v-model.number="editForm.rating" 
                    type="range" 
                    min="1" 
                    max="10" 
                    step="0.5" 
                    class="w-full h-2 md:h-1.5 bg-slate-700 rounded-lg accent-green-500 cursor-pointer" 
                />

                <textarea 
                    v-model="editForm.content" 
                    class="w-full bg-slate-950 border border-slate-800 rounded-lg p-3 text-sm text-slate-300 focus:border-green-500 outline-none transition-colors" 
                    rows="4"
                    placeholder="Update your thoughts..."
                ></textarea>

                <div class="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-2">
                    <button @click="isEditing = null" class="w-full sm:w-auto text-xs font-bold text-slate-500 hover:text-white px-3 py-3 sm:py-1 transition-colors border border-slate-800 sm:border-none rounded-lg sm:rounded-none">
                      Cancel
                    </button>
                    <button @click="handleUpdate(review)" class="w-full sm:w-auto text-xs font-bold bg-green-500 hover:bg-green-400 text-slate-950 px-5 py-3 sm:py-1.5 rounded-lg md:rounded-md shadow-lg transition-colors">
                      Save Changes
                    </button>
                </div>
            </div>

            <div v-else>
              <div class="text-slate-300 text-sm leading-relaxed italic">
                <p>"{{ getDisplayContent(review.content, review.id) }}"</p>
                <button 
                  v-if="shouldShowReadMore(review.content)"
                  @click="toggleExpand(review.id)"
                  class="text-green-400 hover:text-green-300 text-xs font-bold mt-2 transition-colors"
                >
                  {{ expandedReviews.has(review.id) ? 'Show Less' : 'Read More' }}
                  <Icon :name="expandedReviews.has(review.id) ? 'heroicons:chevron-up' : 'heroicons:chevron-down'" class="w-3 h-3"/>
                </button>
              </div>
              
              <div v-if="currentUser?.id === review.user_id" class="flex gap-6 md:gap-4 mt-4 pt-3 border-t border-slate-700/30">
                <button @click="startEdit(review)" class="text-blue-400 hover:text-blue-300 text-xs font-bold flex items-center gap-1.5 py-1">
                  <Icon name="ph:pencil-simple-bold" /> Edit
                </button>
                <button @click="handleDelete(review)" class="text-red-400 hover:text-red-300 text-xs font-bold flex items-center gap-1.5 py-1">
                  <Icon name="heroicons:trash" /> Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Updated Pagination (matching comics page design) -->
      <div v-if="totalPages > 1" class="mt-8 flex flex-col items-center gap-4">
        <div class="flex items-center gap-2">
          <button
            @click="goToPage(currentPage - 1)"
            :disabled="currentPage === 1"
            class="px-3 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          >
            <Icon name="heroicons:chevron-left" class="w-4 h-4" />
            Previous
          </button>

          <div class="flex gap-1">
            <button
              v-if="currentPage > 3"
              @click="goToPage(1)"
              class="w-10 h-10 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 transition-colors"
            >
              1
            </button>
            
            <span v-if="currentPage > 4" class="w-10 h-10 flex items-center justify-center text-slate-500">...</span>

            <button
              v-for="page in visiblePages"
              :key="page"
              @click="goToPage(page)"
              class="w-10 h-10 text-sm rounded transition-colors"
              :class="page === currentPage 
                ? 'bg-green-500 text-white font-medium' 
                : 'bg-slate-800 border border-slate-600 text-white hover:bg-slate-700'"
            >
              {{ page }}
            </button>

            <span v-if="currentPage < totalPages - 3" class="w-10 h-10 flex items-center justify-center text-slate-500">...</span>

            <button
              v-if="currentPage < totalPages - 2"
              @click="goToPage(totalPages)"
              class="w-10 h-10 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 transition-colors"
            >
              {{ totalPages }}
            </button>
          </div>

          <button
            @click="goToPage(currentPage + 1)"
            :disabled="currentPage === totalPages"
            class="px-3 py-2 text-sm bg-slate-800 border border-slate-600 rounded text-white hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center gap-1"
          >
            Next
            <Icon name="heroicons:chevron-right" class="w-4 h-4" />
          </button>
        </div>

        <div class="text-center text-sm text-slate-400">
          Page {{ currentPage }} of {{ totalPages }} • Showing {{ ((currentPage - 1) * 20) + 1 }}-{{ Math.min(currentPage * 20, (reviews as any)?.count || 0) }} of {{ (reviews as any)?.count || 0 }} reviews
        </div>
      </div>
    </div>

    <div v-else-if="!pending" class="text-center py-20 bg-slate-900/20 border border-slate-700/20 rounded-3xl">
      <Icon name="ph:chat-centered-dots" size="40" class="text-slate-700 mb-3" />
      <p class="text-slate-500 text-xs font-bold uppercase tracking-widest">No reviews yet</p>
    </div>
  </div>
</template>