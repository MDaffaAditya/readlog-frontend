<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps<{
  reviews: any[]; 
  isAuthenticated: boolean; 
  user: any;
  isLoadingMore: boolean; 
  hasMoreReviews: boolean; 
  isSubmitting: boolean;
}>()

const emit = defineEmits(['submit', 'delete', 'loadMore'])
const { getRatingColor, getRatingBg } = useRating()

// --- STATE ---
const reviewForm = ref({ content: '', rating: 5 })
const editingReview = ref<number | null>(null)

// --- Read More Logic ---
const expandedReviews = ref<Set<number>>(new Set())
const isMobile = ref(false)

const CHAR_LIMIT_MOBILE = 200
const CHAR_LIMIT_DESKTOP = 400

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

// --- COMPUTED ---
// Mencari apakah user yang sedang login sudah pernah memberikan review
const userReview = computed(() => {
  if (!props.user || !props.reviews.length) return null
  return props.reviews.find(r => Number(r.user_id) === Number(props.user?.id))
})

const canCreateReview = computed(() => !userReview.value && !editingReview.value)

const isOwner = (uId: any) => {
  return props.user && Number(props.user.id) === Number(uId)
}

// --- METHODS ---
const handleSubmit = () => {
  emit('submit', { ...reviewForm.value, id: editingReview.value })
  // Reset form hanya jika ini adalah postingan baru (bukan edit)
  if (!editingReview.value) {
    reviewForm.value = { content: '', rating: 5 }
  }
  editingReview.value = null
}

const startEdit = (review: any) => {
  reviewForm.value = { content: review.content, rating: review.rating }
  editingReview.value = review.id
  // Scroll halus ke arah form review
  window.scrollTo({ top: 400, behavior: 'smooth' })
}

const cancelEdit = () => {
  editingReview.value = null
  reviewForm.value = { content: '', rating: 5 }
}
</script>

<template>
  <div class="mt-16 border-t border-slate-800/50 pt-12 space-y-8">
    <h2 class="text-3xl font-bold text-white flex items-center gap-3">
      <Icon name="heroicons:chat-bubble-left-right" class="w-8 h-8 text-green-500"/> 
      Reviews ({{ reviews.length }})
    </h2>

    <div v-if="isAuthenticated">
      <div v-if="canCreateReview || editingReview" class="bg-slate-800/50 p-6 rounded-xl border border-slate-700/50 shadow-xl transition-all">
        <h3 class="text-xl font-semibold text-white mb-4">
          {{ editingReview ? 'Edit Your Review' : 'Write a Review' }}
        </h3>
        
        <div class="flex items-center gap-4 mb-4">
          <label class="text-sm text-slate-300 font-medium">
            Rating: <span class="text-green-400 text-lg">{{ reviewForm.rating }}</span>/10
          </label>
          <input 
            v-model.number="reviewForm.rating" 
            type="range" min="1" max="10" step="0.5" 
            class="flex-1 h-2 bg-slate-700 rounded-lg accent-green-500 cursor-pointer"
          />
        </div>

        <textarea 
          v-model="reviewForm.content" 
          rows="4" 
          class="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-lg text-white mb-4 focus:border-green-500/50 outline-none transition-all" 
          placeholder="What do you think about this title?..."
        ></textarea>

        <div class="flex gap-3">
          <button 
            @click="handleSubmit" 
            :disabled="isSubmitting || !reviewForm.content.trim()" 
            :class="editingReview ? 'bg-blue-500 hover:bg-blue-600' : 'bg-green-500 hover:bg-green-600'" 
            class="px-6 py-2 text-white rounded-lg shadow-lg transition-colors disabled:bg-slate-700 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <Icon v-if="isSubmitting" name="heroicons:arrow-path" class="w-4 h-4 animate-spin"/>
            {{ editingReview ? 'Update' : 'Post' }} Review
          </button>
          
          <button 
            v-if="editingReview" 
            @click="cancelEdit" 
            class="px-6 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>

      <div v-else-if="userReview" class="bg-blue-500/10 p-4 rounded-xl border border-blue-500/20 text-blue-300 text-sm flex items-center gap-2">
        <Icon name="heroicons:information-circle" class="w-5 h-5"/>
        You have already reviewed this. You can edit or delete your existing review below.
      </div>
    </div>

    <div v-if="reviews.length" class="space-y-4">
      <div v-for="review in reviews" :key="review.id" class="bg-slate-800/40 p-5 rounded-xl border border-slate-700/50 shadow-lg group hover:border-slate-600/50 transition-colors">
        <div class="flex justify-between items-start mb-3">
          <div class="flex items-center gap-3">
            <div class="w-12 h-12 rounded-full overflow-hidden bg-slate-700 border border-slate-600 flex-shrink-0">
              <img v-if="review.user_avatar" :src="review.user_avatar" :alt="review.username" class="w-full h-full object-cover"/>
              <div v-else class="w-full h-full flex items-center justify-center text-slate-400 font-bold bg-slate-800 uppercase text-lg">
                {{ review.username ? review.username[0] : '?' }}
              </div>
            </div>
            
            <div>
              <h4 class="text-white font-semibold flex items-center gap-2">
                <NuxtLink :to="`/profile/${review.username}`" class="hover:text-green-400 transition-colors">
                  {{ review.username }}
                </NuxtLink>
                <span v-if="isOwner(review.user_id)" class="text-[10px] bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full uppercase tracking-wider font-bold">You</span>
              </h4>
              <p class="text-slate-500 text-xs">{{ new Date(review.created_at).toLocaleDateString() }}</p>
            </div>
          </div>

          <div :class="getRatingBg(review.rating)" class="px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-md h-fit border border-white/5">
            <Icon name="heroicons:star-solid" class="w-4 h-4 text-yellow-400"/>
            <span :class="getRatingColor(review.rating)" class="font-bold">{{ review.rating }}</span>
          </div>
        </div>

        <div class="md:pl-[60px]">
          <p class="text-slate-300 whitespace-pre-line leading-relaxed text-sm md:text-base">
            {{ getDisplayContent(review.content, review.id) }}
          </p>
          
          <button 
            v-if="shouldShowReadMore(review.content)"
            @click="toggleExpand(review.id)"
            class="text-green-400 hover:text-green-300 text-xs font-bold mt-2 transition-colors flex items-center gap-1"
          >
            {{ expandedReviews.has(review.id) ? 'Show Less' : 'Read More' }}
            <Icon :name="expandedReviews.has(review.id) ? 'heroicons:chevron-up' : 'heroicons:chevron-down'" class="w-3 h-3"/>
          </button>
        </div>

        <div v-if="isOwner(review.user_id)" class="flex gap-6 mt-4 pt-4 border-t border-slate-700/30 md:pl-[60px]">
          <button @click="startEdit(review)" class="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1.5 transition-colors">
            <Icon name="heroicons:pencil-square" class="w-4 h-4"/>Edit
          </button>
          <button @click="$emit('delete', review.id)" class="text-red-400 hover:text-red-300 text-sm font-medium flex items-center gap-1.5 transition-colors">
            <Icon name="heroicons:trash" class="w-4 h-4"/>Delete
          </button>
        </div>
      </div>

      <div v-if="hasMoreReviews && reviews.length >= 20" class="flex justify-center pt-6">
        <button 
          @click="$emit('loadMore')" 
          :disabled="isLoadingMore" 
          class="px-8 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-medium flex items-center gap-2 border border-slate-700/50 shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Icon :name="isLoadingMore ? 'heroicons:arrow-path' : 'heroicons:chevron-down'" class="w-5 h-5" :class="{'animate-spin': isLoadingMore}"/>
          {{ isLoadingMore ? 'Loading...' : 'Load More Reviews' }}
        </button>
      </div>

      <div v-else-if="reviews.length > 0 && !hasMoreReviews" class="text-center py-6 text-slate-500 text-sm italic">
        <Icon name="heroicons:check-circle" class="w-5 h-5 inline mr-1 text-slate-600"/> 
        You've reached the end of reviews.
      </div>
    </div>

    <div v-else class="text-center text-slate-400 py-16 bg-slate-800/20 rounded-xl border border-dashed border-slate-700/50">
      <Icon name="heroicons:chat-bubble-left-ellipsis" class="w-12 h-12 text-slate-600 mx-auto mb-3"/>
      <p class="text-lg font-medium text-slate-500">No reviews yet.</p>
      <p class="text-sm">Be the first to share your thoughts!</p>
    </div>
  </div>
</template>