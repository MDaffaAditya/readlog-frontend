<script setup lang="ts">
import { ref, watch, computed } from 'vue'

// composables
const route = useRoute()
const { isAuthenticated, user } = useAuth()
const { useNovelDetail } = useApi()
const { reviewsByNovel, fetchReviews, createReview, updateReview, deleteReview } = useReview()
const { getRatingColor, getRatingBg, getRatingLabel } = useRating()
const { getStatusColor } = useStatus()
const { share } = useShare()
const { showScrollTop, scrollToTop } = useScrollTop()

// STATE
const novelId = route.params.id as string
const imageLoaded = ref(false)
const imageKey = ref(0)

const reviewForm = ref({ content: '', rating: 5 })
const editingReview = ref<number | null>(null)
const isSubmitting = ref(false)

const { open } = usePopup()
// DATA
const { data: novel, pending, error, refresh } = useNovelDetail(novelId)

// WATCHERS
watch(
  () => novel.value?.id,
  id => {
    if (id) fetchReviews(undefined, Number(id))
  },
  { immediate: true }
)

// COMPUTED
const reviews = computed(() => {
  const id = Number(novelId)
  return reviewsByNovel.value[id] || []
})

const reviewsCount = computed(() => reviews.value.length)

// ACTIONS
// const addToLibrary = () => {
//   if (!isAuthenticated.value) return navigateTo('/login')
//   alert('Add to library feature coming soon!')
// }

const shareNovel = () => novel.value && share(novel.value.title)

const submitReview = async () => {
  if (!reviewForm.value.content.trim())
    return open('Please write your review')

  if (reviewForm.value.rating < 1 || reviewForm.value.rating > 10)
    return open('Rating must be between 1-10')

  isSubmitting.value = true

  try {
    if (editingReview.value !== null) {
      await updateReview(
        editingReview.value,
        {
          content: reviewForm.value.content,
          rating: reviewForm.value.rating
        },
        undefined,
        Number(novelId)
      )
      await refresh()
      cancelEdit()
      open('Review updated!')
    } else {
      await createReview({
        novel: Number(novelId),
        ...reviewForm.value
      })
      await refresh()
      reviewForm.value = { content: '', rating: 5 }
      open('Review posted!')
    }
  } catch {
    open('Failed to submit review. Please try again.')
  } finally {
    isSubmitting.value = false
  }
}

const startEdit = (review: any) => {
  reviewForm.value = {
    content: review.content,
    rating: review.rating
  }
  editingReview.value = review.id
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const cancelEdit = () => {
  reviewForm.value = { content: '', rating: 5 }
  editingReview.value = null
}

const removeReview = (id: number) => {
  open(
    'Are you sure you want to delete this review?',
    'confirm',
    async () => {
      const success = await deleteReview(id, undefined, Number(novelId))

      if (success) {
        await refresh()
        open('Review deleted', 'success')
      } else {
        open('Failed to delete review', 'error')
      }
    }
  )
}


const isOwner = (reviewUser: string) =>
  user.value?.username === reviewUser
</script>


<template>
<div class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 max-w-7xl mx-auto px-6 py-12">

  <!-- Loading / Error -->
  <div v-if="pending" class="animate-pulse flex flex-col md:flex-row gap-8">
    <div class="w-full md:w-80 h-96 bg-slate-800/60 rounded-xl shadow-lg"></div>
    <div class="flex-1 space-y-4"><div class="h-10 bg-slate-800/60 rounded-lg w-3/4"></div><div class="h-6 bg-slate-800/60 rounded-lg w-1/2"></div><div class="h-32 bg-slate-800/60 rounded-lg"></div></div>
  </div>
  <div v-else-if="error" class="text-center py-20 text-slate-400">
    <h2 class="text-3xl text-white font-bold mb-3">Novel Not Found</h2>
    <NuxtLink to="/novels" class="inline-flex gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg shadow-lg transition-colors duration-200">Back to Novels</NuxtLink>
  </div>

  <!-- Novel Content -->
  <div v-else-if="novel">
    <NuxtLink to="/novels" class="inline-flex items-center gap-2 text-slate-400 hover:text-green-400 mb-8 transition-colors duration-200">
      <Icon name="heroicons:arrow-left" class="w-5 h-5"/>Back to Novels
    </NuxtLink>
    <div class="flex flex-col lg:flex-row gap-8">
      <!-- Left: Cover & Actions -->
      <div class="lg:w-80 flex-shrink-0">
        <div class="relative mb-6 group">
          <div v-if="!imageLoaded" class="absolute inset-0 bg-slate-800/60 animate-pulse rounded-xl"></div>
          <NuxtImg v-if="novel.cover" :key="`novel-cover-${novelId}-${imageKey}`" :src="novel.cover" :alt="novel.title" width="400" height="600" format="webp" loading="lazy" class="w-full rounded-xl shadow-2xl ring-2 ring-slate-700/50" @load="imageLoaded=true" @error="imageLoaded=true"/>
          <img v-else src="https://placehold.co/400x600?text=No+Cover" :alt="novel.title" class="w-full rounded-xl shadow-2xl ring-2 ring-slate-700/50"/>
        </div>
        <div class="space-y-3">
          <!-- <button @click="addToLibrary" class="w-full py-3 bg-green-500 hover:bg-green-600 text-white rounded-lg flex items-center justify-center gap-2 shadow-lg transition-colors duration-200">
            <Icon name="heroicons:plus" class="w-5 h-5"/>Add to Library
          </button>
          <button class="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center justify-center gap-2 shadow-lg transition-colors duration-200">
            <Icon name="heroicons:heart" class="w-5 h-5"/>Add to Favorites
          </button> -->
          <button @click="shareNovel" class="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center justify-center gap-2 shadow-lg transition-colors duration-200">
            <Icon name="heroicons:share" class="w-5 h-5"/>Share
          </button>
        </div>
      </div>

      <!-- Right: Info -->
      <div class="flex-1 space-y-6">
        <div>
          <h1 class="text-5xl font-bold text-white mb-2 bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">{{ novel.title }}</h1>
          <p class="text-xl text-slate-400 mb-3">by {{ novel.author }}</p>
          <span class="px-3 py-1.5 bg-slate-800/80 text-slate-300 text-sm rounded-full capitalize border border-slate-700/50">{{ novel.novel_type }}</span>
        </div>

        <!-- Rating -->
        <div :class="getRatingBg(novel.average_rating)" class="p-6 rounded-xl border shadow-xl">
          <div class="flex justify-between items-center">
            <div class="flex items-center gap-4">
              <Icon name="heroicons:star-solid" class="w-10 h-10 text-yellow-400 drop-shadow-lg"/>
              <div>
                <span :class="getRatingColor(novel.average_rating)" class="text-5xl font-bold">{{ Number(novel.average_rating).toFixed(1) }}</span><span class="text-slate-400">/10</span>
                <div :class="getRatingColor(novel.average_rating)" class="text-sm font-medium uppercase tracking-wide">{{ getRatingLabel(novel.average_rating) }}</div>
              </div>
            </div>
            <div class="text-right">
              <div class="text-slate-400 text-sm">Based on</div>
              <div class="text-white text-2xl font-bold">{{ reviewsCount }} reviews</div>
            </div>
          </div>
        </div>

        <!-- Status / Year -->
        <div class="flex gap-3 flex-wrap">
          <span :class="getStatusColor(novel.status)" class="px-4 py-2 rounded-full text-sm font-medium border capitalize shadow-md">{{ novel.status }}</span>
          <span v-if="novel.release_year" class="px-4 py-2 bg-slate-800/80 text-slate-300 rounded-full text-sm flex items-center gap-2 border border-slate-700/50 shadow-md">
            <Icon name="heroicons:calendar" class="w-4 h-4"/>{{ novel.release_year }}
          </span>
        </div>

        <!-- Meta -->
        <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="bg-slate-800/50 p-5 rounded-xl border border-slate-700/50 text-center shadow-lg hover:bg-slate-800/70 transition-colors duration-200">
            <div class="text-slate-400 text-xs uppercase mb-2 tracking-wide">Chapters</div>
            <div class="text-white text-3xl font-bold">{{ novel.total_chapters || 'N/A' }}</div>
          </div>
          <div class="bg-slate-800/50 p-5 rounded-xl border border-slate-700/50 text-center shadow-lg hover:bg-slate-800/70 transition-colors duration-200">
            <div class="text-slate-400 text-xs uppercase mb-2 tracking-wide">Volumes</div>
            <div class="text-white text-3xl font-bold">{{ novel.total_volumes || 'N/A' }}</div>
          </div>
          <div class="bg-slate-800/50 p-5 rounded-xl border border-slate-700/50 text-center shadow-lg hover:bg-slate-800/70 transition-colors duration-200">
            <div class="text-slate-400 text-xs uppercase mb-2 tracking-wide">Score</div>
            <div :class="getRatingColor(novel.average_rating)" class="text-3xl font-bold">{{ Number(novel.average_rating).toFixed(1) }}</div>
          </div>
          <div class="bg-slate-800/50 p-5 rounded-xl border border-slate-700/50 text-center shadow-lg hover:bg-slate-800/70 transition-colors duration-200">
            <div class="text-slate-400 text-xs uppercase mb-2 tracking-wide">Reviews</div>
            <div class="text-white text-3xl font-bold">{{ reviewsCount }}</div>
          </div>
        </div>

        <!-- Genres -->
        <div>
          <h3 class="text-xs font-bold uppercase text-slate-400 mb-4 tracking-wider">Genres</h3>
          <div class="flex flex-wrap gap-2">
            <NuxtLink v-for="genre in novel.genres" :key="genre.id" :to="`/novels`" 
              class="px-4 py-2 bg-slate-800/80 hover:bg-green-500/20 hover:text-green-400 text-slate-300 rounded-lg text-sm border border-slate-700/50 transition-colors duration-200 shadow-md">
              {{ genre.name }}
            </NuxtLink>
            <span v-if="!novel.genres?.length" class="text-slate-500 text-sm italic">No genres specified</span>
          </div>
        </div>

        <!-- Synopsis -->
        <div>
          <h3 class="text-xs font-bold uppercase text-slate-400 mb-4 tracking-wider">Synopsis</h3>
          <div class="bg-slate-800/30 p-6 rounded-xl border border-slate-700/50 shadow-lg">
            <p v-if="novel.description" class="text-slate-300 whitespace-pre-line leading-relaxed">{{ novel.description }}</p>
            <p v-else class="text-slate-500 italic">No description available.</p>
          </div>
        </div>

        <div class="flex items-center gap-2 text-sm text-slate-500">
          <Icon name="heroicons:clock" class="w-4 h-4"/>
          <span>Last updated: {{ new Date(novel.updated_at).toLocaleDateString() }}</span>
        </div>
      </div>
    </div>

    <!-- Reviews Section -->
    <div class="mt-16 border-t border-slate-800/50 pt-12 space-y-8">
      <h2 class="text-3xl font-bold text-white flex items-center gap-3">
        <Icon name="heroicons:chat-bubble-left-right" class="w-8 h-8 text-green-500"/>
        Reviews ({{ reviewsCount }})
      </h2>

      <!-- Review Form / Sign-in -->
      <div v-if="isAuthenticated" class="review-form bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 shadow-xl">
        <h3 class="text-xl font-semibold text-white mb-4">{{ editingReview ? 'Edit Review' : 'Write a Review' }}</h3>
        <label class="block text-sm text-slate-300 mb-2 font-medium">Rating: <span class="text-green-400 text-lg">{{ reviewForm.rating }}</span>/10</label>
        <input v-model.number="reviewForm.rating" type="range" min="1" max="10" step="0.5" class="w-full h-2 bg-slate-700 rounded-lg accent-green-500 mb-4 cursor-pointer"/>
        <label class="block text-sm text-slate-300 mb-2 font-medium">Review</label>
        <textarea v-model="reviewForm.content" rows="4" placeholder="Share your thoughts about this novel..." 
          class="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-lg text-white mb-4 focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20 outline-none transition-colors duration-200"></textarea>
        <button @click="submitReview" :disabled="isSubmitting || reviewForm.content.length < 1" 
          class="px-6 py-2 bg-green-500 hover:bg-green-600 disabled:bg-slate-700 disabled:cursor-not-allowed text-white rounded-lg shadow-lg transition-colors duration-200">
          {{ editingReview ? 'Update Review' : 'Post Review' }}
        </button>
        <button v-if="editingReview" @click="cancelEdit" class="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg ml-2 shadow-lg transition-colors duration-200">Cancel</button>
      </div>
      <div v-else class="text-center bg-slate-800/50 p-8 rounded-xl border border-slate-700/50 shadow-xl">
        <Icon name="heroicons:lock-closed" class="w-12 h-12 text-slate-500 mx-auto mb-3"/>
        <p class="text-slate-400 mb-4">Sign in to write a review</p>
        <NuxtLink to="/login" class="px-6 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg inline-block shadow-lg transition-colors duration-200">Sign In</NuxtLink>
      </div>

      <!-- Reviews List -->
      <div v-if="reviews.length > 0" class="space-y-4">
        <div v-for="review in reviews" :key="review.id" class="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 shadow-lg hover:bg-slate-800/60 transition-colors duration-200">
          <div class="flex justify-between items-start mb-3">
            <div>
              <h4 class="text-white font-semibold flex items-center gap-2">
                <Icon name="heroicons:user-circle" class="w-5 h-5 text-slate-400"/>
                <NuxtLink 
                  :to="`/profile/${review.user}`"
                  class="hover:text-green-400 transition-colors"
                >
                  {{ review.user }}
                </NuxtLink>
                <span v-if="isOwner(review.user)" class="text-green-400 text-xs bg-green-400/10 px-2 py-0.5 rounded-full">You</span>
              </h4>
              <p class="text-slate-400 text-sm">{{ new Date(review.created_at).toLocaleDateString() }}</p>
            </div>
            <div :class="getRatingBg(review.rating)" class="px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-md">
              <Icon name="heroicons:star-solid" class="w-4 h-4 text-yellow-400"/>
              <span :class="getRatingColor(review.rating)" class="font-bold">{{ review.rating }}</span>
            </div>
          </div>
          <p class="text-slate-300 whitespace-pre-line leading-relaxed">{{ review.content }}</p>
          <div v-if="isOwner(review.user)" class="flex gap-3 mt-3 pt-3 border-t border-slate-700/30">
            <button @click="startEdit(review)" class="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors duration-200 flex items-center gap-1">
              <Icon name="heroicons:pencil-square" class="w-4 h-4"/>Edit
            </button>
            <button @click="removeReview(review.id)" class="text-red-400 hover:text-red-300 text-sm font-medium transition-colors duration-200 flex items-center gap-1">
              <Icon name="heroicons:trash" class="w-4 h-4"/>Delete
            </button>
          </div>
        </div>
      </div>
      <div v-else class="text-center text-slate-400 py-8 bg-slate-800/20 rounded-xl border border-slate-700/30">
        <Icon name="heroicons:chat-bubble-left-ellipsis" class="w-12 h-12 text-slate-600 mx-auto mb-2"/>
        <p>No reviews yet. Be the first to review!</p>
      </div>
    </div>
  </div>

  <!-- Scroll Top -->
  <button v-if="showScrollTop" @click="scrollToTop" class="fixed bottom-8 right-8 p-2 bg-green-500 hover:bg-green-600 text-white rounded-full shadow-2xl transition-colors duration-200">
    <Icon name="heroicons:arrow-up" class="w-6 h-6"/>
  </button>
</div>
</template>