<script setup lang="ts">
const route = useRoute()
const username = route.params.username as string

const { getProfile, getProfileStats } = useProfile()
const { user: currentUser } = useAuth()

// agar bisa direfresh dari settings.vue menggunakan refreshNuxtData
const { data: profile, error: profileError } = await useAsyncData(
  `profile-${username}`,
  () => getProfile(username)
)

if (profileError.value?.statusCode === 404) {
  throw createError({ statusCode: 404, statusMessage: 'User not found' })
}

// Stats jg menggunakan key yang konsisten
const { data: stats, refresh: refreshStats, error: statsError } = await useAsyncData(
  `stats-${username}`,
  () => getProfileStats(username)
)

// Auth Logic
const isProfileOwner = computed(() => currentUser.value?.username === username)

// Provide untuk digunakan di child pages (Overview, Library, dll)
provide('profileActions', { 
  isProfileOwner: isProfileOwner.value,
  refreshStats
})

// Update Social Links Logic
const socialLinks = computed(() => [
  { id: 'twitter', icon: 'ri:twitter-x-fill', url: profile.value?.twitter_url, label: profile.value?.twitter_username },
  { id: 'instagram', icon: 'simple-icons:instagram', url: profile.value?.instagram_url, label: profile.value?.instagram_username },
  { id: 'website', icon: 'heroicons:globe-alt', url: profile.value?.website_url, label: profile.value?.website_url?.replace(/^https?:\/\//, '') },
].filter(link => link.url || link.label))
</script>


<template>
  <div class="min-h-screen bg-slate-950 text-slate-300 pb-20 overflow-x-hidden">
    
    <header class="bg-slate-900 border-b border-slate-800/60 pt-12 pb-8 shadow-inner">
      <div class="max-w-6xl mx-auto px-4 sm:px-6">
        <div class="flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-10">
          
          <NuxtImg 
            :src="profile?.avatar || '/default-avatar.png'" 
            class="w-24 h-24 md:w-32 md:h-32 rounded-2xl object-cover border border-slate-700 shadow-2xl bg-slate-800 flex-shrink-0" 
          />
          
          <div class="flex-1 text-center md:text-left min-w-0">
            <h1 class="text-3xl md:text-4xl font-black text-white tracking-tight truncate">{{ username }}</h1>
            <p class="text-slate-500 text-sm mt-3 max-w-2xl mx-auto md:mx-0 leading-relaxed line-clamp-2">
              {{ profile?.bio || 'No bio yet.' }}
            </p>

            <div v-if="socialLinks.length" class="flex flex-wrap justify-center md:justify-start gap-4 mt-4">
              <a v-for="link in socialLinks" :key="link.id" :href="link.url" target="_blank" 
                 class="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 hover:text-white transition-colors bg-slate-800/50 px-2 py-1 rounded-md border border-slate-700/50">
                <Icon :name="link.icon" class="w-3.5 h-3.5" />
                <span class="max-w-[120px] truncate">{{ link.label }}</span>
              </a>
            </div>

            <div class="flex gap-8 justify-center md:justify-start items-center mt-8">
              <div class="group">
                <span class="block text-2xl font-black text-white group-hover:text-green-500 transition-colors">{{ stats?.library?.total || 0 }}</span>
                <span class="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-black">Library</span>
              </div>
              <div class="group">
                <span class="block text-2xl font-black text-white group-hover:text-green-500 transition-colors">{{ stats?.favorites?.total || 0 }}</span>
                <span class="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-black">Favorites</span>
              </div>
              <div class="group">
                <span class="block text-2xl font-black text-white group-hover:text-green-500 transition-colors">{{ stats?.reviews?.total || 0 }}</span>
                <span class="text-[10px] uppercase tracking-[0.2em] text-slate-500 font-black">Reviews</span>
              </div>
              
              <NuxtLink v-if="isProfileOwner" :to="`/profile/${username}/settings`" 
                class="ml-auto hidden md:flex items-center gap-2 px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all">
                <Icon name="heroicons:cog-8-tooth" class="w-4 h-4" />
                Settings
              </NuxtLink>
            </div>

            <NuxtLink v-if="isProfileOwner" :to="`/profile/${username}/settings`" 
              class="md:hidden mt-6 w-full py-3.5 bg-slate-800 border border-slate-700 rounded-xl text-[10px] font-black text-white uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 transition-transform">
              <Icon name="heroicons:pencil-square" class="w-4 h-4" />
              Edit Profile
            </NuxtLink>
          </div>
        </div>
      </div>
    </header>

    <nav class="bg-slate-900/80 backdrop-blur-xl border-b border-slate-800/60 sticky top-0 z-40 overflow-x-auto no-scrollbar">
      <div class="max-w-6xl mx-auto px-4 sm:px-6 flex gap-8 whitespace-nowrap">
        <NuxtLink 
          v-for="tab in [{n:'Overview', p:''}, {n:'Library', p:'/library'}, {n:'Favorites', p:'/favorites'}, {n:'Reviews', p:'/reviews'}]" 
          :key="tab.n"
          :to="`/profile/${username}${tab.p}`"
          class="py-4 text-[11px] font-black uppercase tracking-[0.2em] border-b-2 transition-all"
          :class="route.path === `/profile/${username}${tab.p}` ? 'border-green-500 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'"
        >
          {{ tab.n }}
        </NuxtLink>
      </div>
    </nav>

    <main class="max-w-6xl mx-auto px-4 sm:px-6 mt-10">
      <NuxtPage />
    </main>
  </div>
</template>