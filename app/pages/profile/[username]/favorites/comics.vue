<script setup lang="ts">
import draggable from 'vuedraggable'

interface FavoriteComic {
  id: number
  target_id: number
  target_detail?: {
    title: string
    cover_image: string
  }
  rank?: number
}

const { username } = useRoute().params
const { fetchFavorites, updateFavoritesOrder, removeFavorite } = useFavorite()

const { isProfileOwner, refreshStats } = inject('profileActions') as { 
  isProfileOwner: boolean, 
  refreshStats: () => Promise<void> 
}

const { open } = usePopup()

// --- STATE ---
const comicList = ref<FavoriteComic[]>([])
const currentPage = ref(1)
const hasNext = ref(false)
const isLoading = ref(false)

// --- FETCHING LOGIC ---
const loadComics = async (isInitial = false) => {
  if (isLoading.value) return
  isLoading.value = true
  
  try {
    if (isInitial) {
      currentPage.value = 1
    }
    
    const data = await fetchFavorites(username as string, 'comic', currentPage.value)
    
    if (isInitial) {
      comicList.value = data.results || []
    } else {
      const existingIds = new Set(comicList.value.map(item => item.id))
      const newItems = (data.results || []).filter((item: FavoriteComic) => !existingIds.has(item.id))
      
      comicList.value.push(...newItems)
    }
    
    hasNext.value = !!data.next
    
  } catch (err) {
    console.error('Error loading favorites:', err)
  } finally {
    isLoading.value = false
  }
}

onMounted(() => loadComics(true))

const handleLoadMore = () => {
  if (!hasNext.value || isLoading.value) return
  currentPage.value++
  loadComics()
}

// --- DRAGGABLE & DELETE ---
const handleReorder = async () => {
  if (!isProfileOwner) return
  const payload = comicList.value.map((item, index) => ({ id: item.id, rank: index + 1 }))
  try {
    await updateFavoritesOrder(payload)
    open('Rankings updated!', 'success')
  } catch {
    open('Failed to save order', 'error')
  }
}

const handleDelete = async (id: number) => {
  open('Remove from favorites?', 'confirm', async () => {
    try {
      await removeFavorite(id)
      
      comicList.value = comicList.value.filter(item => item.id !== id)
      
      if (refreshStats) {
        await refreshStats()
      }
      
      open('Removed from favorites', 'success')
    } catch {
      open('Failed to remove item', 'error')
    }
  })
}
</script>

<template>
  <div class="space-y-12">
    <div class="space-y-6">
      <NuxtLink 
        :to="`/profile/${username}/favorites`" 
        class="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-sm font-medium group"
      >
        <Icon name="heroicons:arrow-left" class="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        Back to Overview
      </NuxtLink>

      <div class="flex flex-col gap-2 border-b border-slate-800/60 pb-8">
        <h2 class="text-4xl font-bold text-white tracking-tight">
          Favorite <span class="text-green-500">Comics</span>
        </h2>
        <p class="text-slate-500 text-sm flex items-center gap-2">
          <Icon v-if="isProfileOwner" name="heroicons:hand-raised" class="text-green-500 w-4 h-4" /> 
          {{ isProfileOwner ? 'Drag posters to re-rank your collection' : `Full collection curated by ${username}` }}
        </p>
      </div>
    </div>

    <draggable 
      v-model="comicList" 
      item-key="id"
      @end="handleReorder"
      :disabled="!isProfileOwner"

      :scroll="true"
      :scroll-sensitivity="80"
      :scroll-speed="30"
      :delay="200"
      :delay-on-touch-only="true"

      class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-8"
      ghost-class="opacity-10"
      drag-class="scale-105"
    >
      <template #item="{ element, index }">
        <div class="group relative">
           <div class="absolute -top-2 -left-2 z-20 bg-slate-900 border border-slate-700 px-2 py-0.5 rounded text-[10px] font-bold text-green-400 shadow-xl">
             #{{ Number(index) + 1 }}
           </div>

           <div :class="isProfileOwner ? 'cursor-grab active:cursor-grabbing' : 'cursor-default'"
                class="relative aspect-[2/3] rounded-xl overflow-hidden bg-slate-800 border border-slate-700/50 shadow-lg group-hover:ring-2 group-hover:ring-green-500/50 transition-all duration-300">
             
             <NuxtImg 
               :src="element.target_detail?.cover_image || 'https://placehold.co/400x600?text=No+Cover'" 
               class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
               loading="lazy"
             />
             
             <button 
               v-if="isProfileOwner" 
               @click.stop="handleDelete(element.id)" 
               class="absolute top-2 right-2 p-2 bg-slate-900/90 backdrop-blur-md border border-slate-700 text-slate-400 hover:text-red-500 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
             >
               <Icon name="heroicons:trash" class="w-4 h-4" />
             </button>

             <div v-if="isProfileOwner" class="absolute inset-0 bg-slate-950/20 opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity flex items-center justify-center">
                <Icon name="heroicons:arrows-pointing-out" class="w-8 h-8 text-white/10" />
             </div>
           </div>

           <NuxtLink :to="`/comics/${element.target_id}`" class="mt-3 block text-sm font-semibold text-slate-400 group-hover:text-white transition-colors line-clamp-2 leading-snug">
             {{ element.target_detail?.title }}
           </NuxtLink>
        </div>
      </template>
    </draggable>

    <div v-if="hasNext" class="flex justify-center py-12">
      <button 
        @click="handleLoadMore" 
        :disabled="isLoading"
        class="group flex items-center gap-3 px-10 py-3 bg-slate-800/40 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl font-bold text-sm transition-all disabled:opacity-50"
      >
        <Icon v-if="isLoading" name="svg-spinners:ring-resize" class="w-5 h-5 text-green-500" />
        <Icon v-else name="heroicons:chevron-down" class="w-5 h-5 transition-transform group-hover:translate-y-1" />
        {{ isLoading ? 'Loading...' : 'Show More' }}
      </button>
    </div>

    <div v-if="!isLoading && !comicList.length" class="py-24 text-center bg-slate-900/40 rounded-3xl border border-slate-800/60">
       <Icon name="heroicons:circle-stack" class="w-12 h-12 text-slate-700 mx-auto mb-4" />
       <p class="text-slate-500 text-sm">Your favorite collection is empty</p>
       <NuxtLink to="/comics" class="mt-4 inline-block text-green-500 text-sm font-bold hover:text-green-400">
         Browse Comics →
       </NuxtLink>
    </div>
  </div>
</template>