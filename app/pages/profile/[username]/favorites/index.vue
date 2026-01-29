<script setup lang="ts">
type FavType = 'comic' | 'novel'

const { username } = useRoute().params
const { fetchFavorites } = useFavorite()
const { isProfileOwner } = inject('profileActions') as { isProfileOwner: boolean }

// DATA FETCHING
const { data: comics, pending: cPending } = await useAsyncData(`fav-c-top-${username}`, () => 
  fetchFavorites(username as string, 'comic')
)
const { data: novels, pending: nPending } = await useAsyncData(`fav-n-top-${username}`, () => 
  fetchFavorites(username as string, 'novel')
)

// MAPPING
const sections = computed(() => [
  { 
    title: 'Favorite Comics', 
    list: comics.value?.results?.slice(0, 6) || [], 
    type: 'comic' as FavType, 
    icon: 'heroicons:book-open',
    link: `/profile/${username}/favorites/comics`,
    accent: 'text-green-500',
    ring: 'group-hover:ring-green-500/50',
    badge: 'text-green-400'
  },
  { 
    title: 'Favorite Novels', 
    list: novels.value?.results?.slice(0, 6) || [], 
    type: 'novel' as FavType, 
    icon: 'heroicons:document-text',
    link: `/profile/${username}/favorites/novels`,
    accent: 'text-blue-500',
    ring: 'group-hover:ring-blue-500/50',
    badge: 'text-blue-400'
  }
])
</script>

<template>
  <div class="space-y-16">
    <div v-if="cPending || nPending" class="animate-pulse space-y-12">
      <div v-for="i in 2" :key="i" class="h-64 bg-slate-800/40 rounded-xl"></div>
    </div>

    <section v-else v-for="section in sections" :key="section.type">
      
      <div class="flex justify-between items-end border-b border-slate-800/60 pb-4 mb-8">
        <div>
          <h2 class="text-3xl font-bold text-white flex items-center gap-3">
            <Icon :name="section.icon" :class="section.accent" class="w-8 h-8"/>
            {{ section.title }}
          </h2>
          <p class="text-slate-500 text-sm mt-1">Top picks curated by {{ username }}</p>
        </div>
        
        <NuxtLink v-if="section.list.length" :to="section.link" 
          class="group flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors">
          View All
          <Icon name="heroicons:arrow-right" class="w-4 h-4 transition-transform group-hover:translate-x-1" />
        </NuxtLink>
      </div>

      <div v-if="section.list.length" class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-6">
        <div v-for="(element, index) in section.list" :key="element.id" class="group">
          
          <div class="relative mb-3">
            <div :class="section.badge" class="absolute -top-2 -left-2 z-20 bg-slate-900/95 backdrop-blur-md border border-slate-700/50 px-2 py-0.5 rounded text-[10px] font-black shadow-2xl">
              #{{ Number(index) + 1 }}
            </div>

            <NuxtLink :to="`/${section.type}s/${element.target_id}`"
              class="block aspect-[2/3] rounded-xl overflow-hidden bg-slate-800 border border-slate-700/50 shadow-lg transition-all group-hover:ring-2"
              :class="section.ring">
              <NuxtImg 
                :src="element.target_detail?.cover_image || 'https://placehold.co/400x600?text=No+Cover'" 
                class="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" 
                loading="lazy"
              />
            </NuxtLink>
          </div>

          <NuxtLink :to="`/${section.type}s/${element.target_id}`" 
            class="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors line-clamp-2 leading-snug">
            {{ element.target_detail?.title }}
          </NuxtLink>
        </div>
      </div>

      <div v-else class="py-16 text-center bg-slate-800/10 rounded-xl border border-slate-700/20">
        <Icon :name="section.icon" class="w-12 h-12 text-slate-700 mx-auto mb-3"/>
        <p class="text-slate-500 text-sm">No {{ section.type }}s added to favorites yet.</p>
        <NuxtLink v-if="isProfileOwner" :to="`/${section.type}s`" 
          :class="section.accent" class="mt-4 inline-block text-sm font-bold opacity-80 hover:opacity-100">
          Browse {{ section.type }}s →
        </NuxtLink>
      </div>
    </section>
  </div>
</template>