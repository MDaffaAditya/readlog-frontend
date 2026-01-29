<script setup lang="ts">
const route = useRoute()
const username = route.params.username as string

const { getProfileOverview } = useProfile()
const { fetchLibraryStats } = useLibrary()
const { getRatingColor, getRatingBg } = useRating()
const { isProfileOwner } = inject('profileActions') as { isProfileOwner: boolean }

const { data: overview } = await useAsyncData(`overview-${username}`, () => getProfileOverview(username))
const { data: libStats } = await useAsyncData(`lib-stats-${username}`, () => fetchLibraryStats(username))

const normalizeCover = (path: string | undefined) => path || 'https://placehold.co/400x600?text=No+Cover'

const favoriteSections = computed(() => [
  { 
    title: 'Favorite Comics', 
    data: overview.value?.favoriteComics?.results || [],
    accent: 'text-green-500',
    badge: 'text-green-400 border-green-500/30',
    ring: 'group-hover:ring-green-500/40',
    icon: 'heroicons:book-open',
    type: 'comic'
  },
  { 
    title: 'Favorite Novels', 
    data: overview.value?.favoriteNovels?.results || [],
    accent: 'text-blue-500',
    badge: 'text-blue-400 border-blue-500/30',
    ring: 'group-hover:ring-blue-500/40',
    icon: 'heroicons:document-text',
    type: 'novel'
  }
])

// Batasi recent library dan reviews menjadi 5 item
const recentLibrary = computed(() => overview.value?.recentLibrary?.results?.slice(0, 5) || [])
const recentReviews = computed(() => overview.value?.recentReviews?.results?.slice(0, 5) || [])
</script>

<template>
  <div v-if="overview" class="flex flex-col lg:grid lg:grid-cols-12 gap-6 lg:gap-8">
    
    <!-- Sidebar -->
    <div class="lg:col-span-4 space-y-6 order-1 lg:order-2">
      
      <!-- Stats Card -->
      <div v-if="libStats" class="bg-slate-900/50 backdrop-blur-sm border border-slate-800/80 rounded-2xl p-5 md:p-6 relative overflow-hidden">
        <div class="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-green-500/10 to-transparent rounded-full blur-3xl"></div>
        
        <div class="relative space-y-6">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 md:w-10 md:h-10 rounded-xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center shadow-lg shadow-green-500/25">
              <Icon name="ph:chart-pie-slice-fill" size="18" class="text-white md:w-5 md:h-5" />
            </div>
            <div>
              <h3 class="text-sm font-bold text-white">Library Statistics</h3>
              <p class="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Overview</p>
            </div>
          </div>

          <div>
            <div class="flex justify-between items-baseline mb-3">
              <span class="text-xs font-semibold text-slate-400 uppercase tracking-wide">Avg. Completion</span>
              <span class="text-xl md:text-2xl font-black text-green-500">{{ libStats.avg_completion }}%</span>
            </div>
            <div class="relative w-full h-2 bg-slate-800/80 rounded-full overflow-hidden">
              <div class="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full shadow-lg shadow-green-500/50 transition-all duration-1000" :style="{ width: `${libStats.avg_completion}%` }"></div>
            </div>
          </div>

          <div class="pt-5 border-t border-slate-800/60 flex justify-between items-center">
            <span class="text-xs text-slate-400 font-semibold uppercase tracking-wide">Total Titles</span>
            <div class="flex items-baseline gap-1">
              <span class="text-2xl md:text-3xl font-black text-white">{{ libStats.total }}</span>
              <span class="text-xs text-slate-500 font-bold">titles</span>
            </div>
          </div>

          <NuxtLink :to="`/profile/${username}/library`" class="group flex items-center justify-center gap-2 w-full py-3 bg-slate-800/50 hover:bg-green-500 text-slate-300 hover:text-white rounded-lg transition-all duration-300 text-sm font-semibold">
            <Icon name="ph:book-open-bold" class="w-4 h-4 transition-transform group-hover:scale-110" />
            View Full Library
            <Icon name="heroicons:arrow-right" class="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </NuxtLink>
        </div>
      </div>

      <!-- Recent Activity -->
      <section class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-xs font-bold uppercase tracking-wider text-slate-400">Recent Activity</h2>
          <div class="h-px flex-1 ml-4 bg-gradient-to-r from-slate-800 to-transparent"></div>
        </div>
        
        <div class="space-y-3">
          <div v-for="item in recentLibrary" :key="item.id" class="group relative flex items-center gap-3 p-3 bg-slate-900/30 rounded-xl border border-slate-800/60 hover:border-green-500/30 hover:bg-slate-900/50 transition-all duration-300">
            <div class="absolute inset-0 bg-gradient-to-r from-green-500/0 to-green-500/5 opacity-0 group-hover:opacity-100 transition-opacity rounded-xl"></div>
            <NuxtImg :src="normalizeCover(item.comic_detail?.cover_image || item.novel_detail?.cover_image)" class="relative w-12 h-16 rounded-lg object-cover border border-slate-700 group-hover:border-green-500/40 transition-colors shadow-lg" />
            <div class="relative min-w-0 flex-1">
              <p class="text-xs font-bold text-white truncate group-hover:text-green-400 transition-colors">{{ item.comic_detail?.title || item.novel_detail?.title }}</p>
              <div class="flex items-center gap-2 mt-1.5">
                <span class="text-[10px] font-bold text-green-500">Ch. {{ item.progress }}</span>
                <span class="w-1 h-1 bg-slate-700 rounded-full"></span>
                <span class="text-[10px] text-slate-500 uppercase font-semibold tracking-wide truncate">{{ item.status_display }}</span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>

    <!-- Main Content -->
    <div class="lg:col-span-8 space-y-10 md:space-y-12 order-2 lg:order-1">
      
      <!-- Favorites -->
      <section v-for="sec in favoriteSections" :key="sec.title" class="space-y-5">
        <div class="flex items-center justify-between">
          <h2 class="text-xs md:text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Icon :name="sec.icon" :class="sec.accent" class="w-4 h-4"/>
            {{ sec.title }}
          </h2>
          <NuxtLink :to="`/profile/${username}/favorites`" class="group flex items-center gap-1.5 text-[10px] md:text-xs font-semibold text-white hover:text-green-400 transition-colors">
            View All
            <Icon name="heroicons:arrow-right" class="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </NuxtLink>
        </div>

        <div class="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 md:gap-4">
          <div v-for="i in 5" :key="i" class="relative group">
            <div v-if="sec.data[i-1]" :class="sec.badge" class="absolute -top-2 -left-2 z-20 bg-slate-950/95 backdrop-blur-md border px-2 py-1 rounded-lg text-[10px] font-black shadow-xl">#{{ i }}</div>
            <div class="aspect-[2/3] rounded-xl overflow-hidden bg-slate-900/50 border border-slate-800/80 transition-all duration-500 group-hover:ring-4 group-hover:border-transparent shadow-lg group-hover:shadow-2xl" :class="sec.ring">
              <template v-if="sec.data[i-1]">
                <NuxtLink :to="`/${sec.data[i-1].target_type}s/${sec.data[i-1].target_id}`" class="block w-full h-full relative">
                  <NuxtImg :src="normalizeCover(sec.data[i-1].target_detail?.cover_image)" class="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div class="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/50 to-transparent opacity-60 group-hover:opacity-90 transition-opacity duration-300"></div>
                  <div class="absolute bottom-0 left-0 right-0 p-2 md:p-3 translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
                    <p class="text-[10px] md:text-xs text-white font-bold line-clamp-2 leading-tight drop-shadow-lg">{{ sec.data[i-1].target_detail?.title }}</p>
                  </div>
                </NuxtLink>
              </template>
              <div v-else class="w-full h-full flex items-center justify-center text-slate-800/30 font-black text-2xl md:text-3xl select-none border-2 border-dashed border-slate-800/50">{{ i }}</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Reviews -->
      <section class="space-y-5">
        <div class="flex items-center justify-between">
          <h2 class="text-xs md:text-sm font-bold uppercase tracking-wider text-slate-400">Recent Reviews</h2>
          <NuxtLink :to="`/profile/${username}/reviews`" class="group flex items-center gap-1.5 text-[10px] md:text-xs font-semibold text-white hover:text-green-400 transition-colors">
            View All
            <Icon name="heroicons:arrow-right" class="w-3 h-3 transition-transform group-hover:translate-x-1" />
          </NuxtLink>
        </div>

        <div class="space-y-4">
          <div v-for="review in recentReviews" :key="review.id" class="group bg-slate-900/30 border border-slate-800/60 rounded-xl p-4 hover:bg-slate-900/50 hover:border-green-500/30 transition-all duration-300">
            <div class="flex gap-3 md:gap-4">
              <NuxtLink :to="`/${review.comic ? 'comics' : 'novels'}/${review.comic || review.novel}`" class="shrink-0">
                <NuxtImg :src="normalizeCover(review.comic_detail?.cover_image || review.novel_detail?.cover_image)" class="w-14 h-20 md:w-20 md:h-28 rounded-lg object-cover border border-slate-800 group-hover:border-green-500/40 transition-all shadow-lg" />
              </NuxtLink>
              
              <div class="min-w-0 flex-1 flex flex-col justify-between">
                <div>
                  <div class="flex justify-between items-start gap-2 md:gap-3 mb-2">
                    <div class="min-w-0 flex-1">
                      <NuxtLink :to="`/${review.comic ? 'comics' : 'novels'}/${review.comic || review.novel}`" class="font-bold text-white text-xs md:text-base hover:text-green-400 transition-colors line-clamp-1">
                        {{ review.comic_detail?.title || review.novel_detail?.title || 'Untitled' }}
                      </NuxtLink>
                      <div class="flex items-center gap-2 mt-1">
                        <span class="text-[10px] font-bold uppercase text-slate-500 tracking-wider">{{ review.comic ? 'Comic' : 'Novel' }}</span>
                        <span class="w-1 h-1 bg-slate-700 rounded-full"></span>
                        <span class="text-[10px] text-slate-500 font-semibold">{{ new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) }}</span>
                      </div>
                    </div>
                    <div :class="[getRatingBg(review.rating), 'px-2.5 md:px-3 py-1 md:py-1.5 rounded-lg flex items-center gap-1 md:gap-1.5 border border-white/10 shadow-lg shrink-0']">
                      <Icon name="ph:star-fill" class="text-yellow-400 w-3 h-3 md:w-3.5 md:h-3.5" /> 
                      <span :class="[getRatingColor(review.rating), 'text-[10px] md:text-xs font-black']">{{ review.rating }}</span>
                    </div>
                  </div>
                  <p class="text-slate-400 text-[11px] md:text-sm mt-2 md:mt-3 line-clamp-2 md:line-clamp-3 leading-relaxed italic">"{{ review.content }}"</p>
                </div>
                <div v-if="review.likes_count > 0" class="mt-2 md:mt-3 flex items-center gap-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                  <Icon name="heroicons:heart-solid" class="w-3 h-3 text-rose-500/70" />
                  {{ review.likes_count }} {{ review.likes_count === 1 ? 'Like' : 'Likes' }}
                </div>
              </div>
            </div>
          </div>

          <div v-if="!recentReviews.length" class="py-12 md:py-16 text-center bg-slate-900/20 rounded-xl border border-dashed border-slate-800/60">
            <Icon name="heroicons:pencil-square" class="w-8 h-8 md:w-10 md:h-10 text-slate-700 mx-auto mb-3" />
            <p class="text-slate-500 text-xs font-semibold uppercase tracking-wider">No reviews yet</p>
          </div>
        </div>
      </section>
    </div>
  </div>

  <div v-else class="py-24 md:py-32 flex flex-col items-center justify-center gap-4">
    <Icon name="svg-spinners:ring-resize" class="text-green-500 w-8 h-8 md:w-10 md:h-10" />
    <p class="text-slate-500 uppercase tracking-wider text-xs font-bold">Loading Profile...</p>
  </div>
</template>