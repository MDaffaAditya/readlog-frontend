<script setup lang="ts">
const route = useRoute()
const { fetchProfile, profile, isLoading, error, stats, reviews } = useProfile()
const { user: currentUser } = useAuth()
const { updateReview, deleteReview } = useReview()
const { getRatingColor, getRatingBg} = useRating()

onMounted(() => {
  fetchProfile(route.params.username as string)
})

const isOwnProfile = computed(() => currentUser.value?.username === route.params.username)
const editingReview = ref<number | null>(null)
const editForm = ref({ content: '', rating: 5 })
const isSubmitting = ref(false)

const { open } = usePopup()

const formatDate = (date: string) => new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
const getMediaRoute = (review: any) => review.media.media_type === 'comic' ? `/comics/${review.media.id}` : `/novels/${review.media.id}`

const startEdit = (review: any) => { editingReview.value = review.id; editForm.value = { content: review.content, rating: review.rating } }
const cancelEdit = () => (editingReview.value = null, editForm.value = { content: '', rating: 5 })
const saveEdit = async (review: any) => {
  if (!editForm.value.content.trim()) return alert('Review content cannot be empty')
  isSubmitting.value = true
  try {
    const payload = { content: editForm.value.content, rating: editForm.value.rating }
    const comicId = review.media.media_type === 'comic' ? review.media.id : undefined
    const novelId = review.media.media_type === 'novel' ? review.media.id : undefined
    if (await updateReview(review.id, payload, comicId, novelId)) {
      await fetchProfile(route.params.username as string)
      cancelEdit()
      open('Review updated successfully!', 'success')
    }
  } catch { open('Failed to update review', 'error') }
  finally { isSubmitting.value = false }
}

const handleDelete = (review: any) => {
  open(
    'Are you sure you want to delete this review?',
    'confirm',
    async () => {
      const comicId =
        review.media.media_type === 'comic' ? review.media.id : undefined
      const novelId =
        review.media.media_type === 'novel' ? review.media.id : undefined

      if (await deleteReview(review.id, comicId, novelId)) {
        await fetchProfile(route.params.username as string)
        open('Review deleted successfully!', 'success')
      } else {
        open('Failed to delete review', 'error')
      }
    }
  )
}

</script>

<template>
<div class="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 text-gray-300 px-4 py-8 max-w-6xl mx-auto">

  <!-- Loading/Error -->
  <div v-if="isLoading" class="flex justify-center py-20"><Icon name="mdi:loading" class="text-4xl animate-spin text-slate-600"/></div>
  <div v-else-if="error" class="text-center py-20 text-red-400">{{ error }}</div>

  <!-- Profile -->
  <div v-else-if="profile">
    <!-- Header -->
    <div class="mb-10">
      <h1 class="text-4xl font-bold text-white mb-2">{{ profile.user.username }}</h1>
      <p class="text-slate-400">Member since {{ formatDate(profile.user.date_joined) }}</p>
    </div>

    <!-- Stats -->
    <div class="grid grid-cols-4 gap-4 mb-12">
      <div class="bg-slate-800/50 rounded-xl p-5 text-center border border-slate-700/50 shadow-lg">
        <div class="text-3xl font-bold text-white mb-2">{{ stats?.total_reviews || 0 }}</div>
        <div class="text-xs text-slate-400 uppercase tracking-wide">Reviews</div>
      </div>
      <div class="bg-slate-800/50 rounded-xl p-5 text-center border border-slate-700/50 shadow-lg">
        <div class="text-3xl font-bold text-green-400 mb-2">{{ stats?.average_rating_given?.toFixed(1) || '0.0' }}</div>
        <div class="text-xs text-slate-400 uppercase tracking-wide">Average</div>
      </div>
      <div class="bg-slate-800/50 rounded-xl p-5 text-center border border-slate-700/50 shadow-lg">
        <div class="text-3xl font-bold text-white mb-2">{{ stats?.comic_reviews || 0 }}</div>
        <div class="text-xs text-slate-400 uppercase tracking-wide">Comics</div>
      </div>
      <div class="bg-slate-800/50 rounded-xl p-5 text-center border border-slate-700/50 shadow-lg">
        <div class="text-3xl font-bold text-white mb-2">{{ stats?.novel_reviews || 0 }}</div>
        <div class="text-xs text-slate-400 uppercase tracking-wide">Novels</div>
      </div>
    </div>

    <!-- Reviews -->
    <div v-if="reviews.length === 0" class="text-center py-20 bg-slate-800/20 rounded-xl border border-slate-700/30">
      <Icon name="heroicons:chat-bubble-left-ellipsis" class="w-12 h-12 text-slate-600 mx-auto mb-2"/>
      <p class="text-slate-400">No reviews yet</p>
    </div>
    <div v-else class="space-y-4">
      <div v-for="review in reviews" :key="review.id" class="bg-slate-800/40 rounded-xl border border-slate-700/50 shadow-lg hover:bg-slate-800/60 transition-colors duration-200">

        <div class="flex gap-4 p-5">
          <!-- Cover -->
          <NuxtLink :to="getMediaRoute(review)" class="w-20 h-32 flex-shrink-0 rounded overflow-hidden shadow-lg">
            <NuxtImg v-if="review.media.cover_image" :src="review.media.cover_image" :alt="review.media.title" class="w-full h-full object-cover"/>
            <div v-else class="w-full h-full flex items-center justify-center bg-slate-800 text-slate-600"><Icon name="mdi:image-off" class="text-2xl"/></div>
          </NuxtLink>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div v-if="editingReview !== review.id">
              <div class="flex items-start justify-between gap-3 mb-3">
                <NuxtLink :to="getMediaRoute(review)" class="font-semibold text-lg text-white hover:text-green-400 transition-colors truncate">
                  {{ review.media.title }}
                </NuxtLink>
                <div :class="getRatingBg(review.rating)" class="px-3 py-1.5 rounded-xl flex items-center gap-1 shadow-md">
                  <Icon name="heroicons:star-solid" class="w-4 h-4 text-yellow-400"/>
                  <span :class="getRatingColor(review.rating)" class="font-bold">{{ review.rating }}</span>
                </div>
              </div>
              
              <p class="text-slate-300 text-sm leading-relaxed mb-3 whitespace-pre-line">{{ review.content }}</p>
              
              <div class="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-slate-700/30">
                <span>{{ formatDate(review.created_at) }}</span>
                <div v-if="isOwnProfile" class="flex gap-3">
                  <button @click="startEdit(review)" class="text-blue-400 hover:text-blue-300 transition-colors font-medium flex items-center gap-1">
                    <Icon name="heroicons:pencil-square" class="w-4 h-4"/>Edit
                  </button>
                  <button @click="handleDelete(review)" class="text-red-400 hover:text-red-300 transition-colors font-medium flex items-center gap-1">
                    <Icon name="heroicons:trash" class="w-4 h-4"/>Delete
                  </button>
                </div>
              </div>
            </div>

            <!-- Editing Mode -->
            <div v-else class="space-y-3">
              <div class="flex items-center justify-between mb-2">
                <span class="font-semibold text-white">{{ review.media.title }}</span>
                <button @click="cancelEdit" class="text-slate-400 hover:text-white text-sm transition-colors">Cancel</button>
              </div>
              
              <div class="flex items-center gap-3">
                <label class="text-sm text-slate-300 font-medium">Rating:</label>
                <input type="range" min="1" max="10" step="0.5" v-model.number="editForm.rating" class="flex-1 h-2 bg-slate-700 rounded-lg accent-green-500 cursor-pointer"/>
                <span class="text-green-400 font-bold text-sm w-8">{{ editForm.rating }}</span>
              </div>
              
              <textarea v-model="editForm.content" rows="3" placeholder="Write your review..." class="w-full px-4 py-3 bg-slate-900/50 border border-slate-700/50 rounded-lg text-white text-sm resize-none focus:border-green-500/50 focus:ring-2 focus:ring-green-500/20 outline-none transition-colors duration-200"></textarea>
              
              <button @click="saveEdit(review)" :disabled="isSubmitting" class="px-6 py-2 bg-green-500 hover:bg-green-600 disabled:bg-slate-700 disabled:cursor-not-allowed text-white font-medium text-sm rounded-lg shadow-lg transition-colors duration-200">
                {{ isSubmitting ? 'Saving...' : 'Update Review' }}
              </button>
            </div>

          </div>
        </div>
      </div>
    </div>
  </div>
</div>
</template>