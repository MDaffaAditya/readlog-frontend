<script setup lang="ts">
import { ref, watch } from 'vue'
import { useRouter, useRoute } from '#app'

const { user, isAuthenticated, logout } = useAuth()
const router = useRouter()
const route = useRoute()

// State untuk User Dropdown (Desktop)
const isUserDropdownOpen = ref(false)

// Mobile menu
const isMobileMenuOpen = ref(false)
const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

// Navbar search
const navbarSearch = ref('')
const selectedType = ref<'all' | 'comics' | 'novels'>('all')

const handleNavbarSearch = () => {
  if (!navbarSearch.value.trim()) return
  router.push({
    path: '/search',
    query: { q: navbarSearch.value, type: selectedType.value }
  })
  navbarSearch.value = ''
  isMobileMenuOpen.value = false
}

const handleLogout = async () => {
  await logout()
  isUserDropdownOpen.value = false
  router.push('/')
}

// Menutup dropdown saat klik di luar
watch(() => route.path, () => {
  isMobileMenuOpen.value = false
  isUserDropdownOpen.value = false
})
</script>

<template>
  <nav class="bg-slate-900 border-b border-slate-700 sticky top-0 z-50 shadow-xl">
    <div class="max-w-7xl mx-auto px-6">
      <div class="flex items-center justify-between h-16">

        <div class="flex items-center gap-8">
          <NuxtLink
            to="/"
            class="text-2xl font-bold tracking-tight text-white hover:text-green-400 transition-colors flex items-center gap-2"
          >
            <Icon name="heroicons:book-open" class="w-7 h-7" />
            ReadLog
          </NuxtLink>

          <div class="hidden md:flex items-center gap-1">
            <NuxtLink
              to="/comics"
              class="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
              active-class="text-white bg-white/5"
            >
              Comics
            </NuxtLink>
            <NuxtLink
              to="/novels"
              class="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
              active-class="text-white bg-white/5"
            >
              Novels
            </NuxtLink>
          </div>
        </div>

        <div class="flex items-center gap-4">

          <div class="hidden lg:flex items-center gap-2 relative">
            <div class="flex bg-slate-800 border border-slate-600 rounded-lg overflow-hidden focus-within:border-green-400 transition-colors">
              <select v-model="selectedType" class="bg-transparent text-slate-300 text-xs px-2 focus:outline-none border-r border-slate-600 cursor-pointer hover:bg-slate-700">
                <option value="all">All</option>
                <option value="comics">Comics</option>
                <option value="novels">Novels</option>
              </select>
              <div class="relative">
                <input
                  v-model="navbarSearch"
                  @keyup.enter="handleNavbarSearch"
                  type="text"
                  placeholder="Search..."
                  class="w-48 lg:w-64 px-10 py-2 text-sm bg-transparent text-white placeholder-slate-500 focus:outline-none"
                />
                <Icon
                  name="heroicons:magnifying-glass"
                  class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500"
                />
              </div>
            </div>
          </div>

          <ClientOnly>
            <div v-if="isAuthenticated" class="relative">
              <div class="hidden md:flex items-center gap-2">
                <button 
                  @click="isUserDropdownOpen = !isUserDropdownOpen"
                  class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-800 border border-slate-700 hover:border-slate-500 transition-all"
                >
                  <div class="w-7 h-7 rounded-full bg-green-500 flex items-center justify-center text-white font-bold text-xs uppercase overflow-hidden border border-slate-600">
                    <NuxtImg 
                      v-if="user?.avatar" 
                      :src="user.avatar" 
                      width="28" 
                      height="28" 
                      fit="cover"
                      class="w-full h-full object-cover" 
                      alt="Avatar" 
                    />
                    <span v-else>{{ user?.username?.charAt(0) }}</span>
                  </div>
                  <span class="text-sm font-medium text-slate-200">{{ user?.username }}</span>
                  <Icon name="heroicons:chevron-down" class="w-4 h-4 text-slate-400" />
                </button>

                <div v-if="isUserDropdownOpen" class="absolute right-0 top-full mt-2 w-48 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-2 z-[60]">
                  <NuxtLink :to="`/profile/${user?.username}`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
                    <Icon name="heroicons:user" class="w-4 h-4" /> Profile Overview
                  </NuxtLink>
                  <NuxtLink :to="`/profile/${user?.username}/library`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
                    <Icon name="heroicons:bookmark" class="w-4 h-4" /> My Library
                  </NuxtLink>
                  <NuxtLink :to="`/profile/${user?.username}/favorites`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
                    <Icon name="heroicons:heart" class="w-4 h-4" /> Favorites
                  </NuxtLink>
                  <NuxtLink :to="`/profile/${user?.username}/reviews`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
                    <Icon name="heroicons:chat-bubble-bottom-center-text" class="w-4 h-4" /> My Reviews
                  </NuxtLink>
                  <div class="border-t border-slate-700 my-1"></div>
                  <NuxtLink :to="`/profile/${user?.username}/settings`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-slate-700 hover:text-white transition-colors">
                    <Icon name="heroicons:cog-8-tooth" class="w-4 h-4" /> Settings
                  </NuxtLink>
                  <button @click="handleLogout" class="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-400 hover:bg-red-500/10 transition-colors">
                    <Icon name="heroicons:arrow-right-on-rectangle" class="w-4 h-4" /> Logout
                  </button>
                </div>
              </div>
            </div>

            <NuxtLink
              v-else
              to="/login"
              class="hidden md:flex items-center gap-2 px-5 py-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-500 rounded-lg transition-all shadow-lg shadow-green-900/20"
            >
              Sign In
            </NuxtLink>
          </ClientOnly>

          <button
            @click="toggleMobileMenu"
            class="md:hidden p-2 text-slate-400 hover:text-white transition-colors bg-slate-800 rounded-lg"
          >
            <Icon :name="isMobileMenuOpen ? 'heroicons:x-mark' : 'heroicons:bars-3-bottom-right'" class="w-6 h-6" />
          </button>
        </div>
      </div>

      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div v-if="isMobileMenuOpen" class="md:hidden border-t border-slate-700 py-4 space-y-2">
          
          <div class="px-2 pb-4">
            <div class="flex flex-col gap-2 bg-slate-800 p-2 rounded-lg">
              <select v-model="selectedType" class="bg-slate-700 text-white rounded px-2 py-1 text-sm focus:outline-none">
                <option value="all">All</option>
                <option value="comics">Comics</option>
                <option value="novels">Novels</option>
              </select>
              <div class="relative">
                <input
                  v-model="navbarSearch"
                  @keyup.enter="handleNavbarSearch"
                  type="text"
                  placeholder="Search..."
                  class="w-full px-10 py-2 text-sm bg-slate-900 border border-slate-700 rounded text-white focus:outline-none focus:border-green-500"
                />
                <Icon name="heroicons:magnifying-glass" class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              </div>
            </div>
          </div>

          <NuxtLink to="/comics" class="flex items-center gap-3 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors" active-class="text-white bg-white/5">
            <Icon name="heroicons:fire" class="w-5 h-5" /> Comics
          </NuxtLink>
          <NuxtLink to="/novels" class="flex items-center gap-3 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors" active-class="text-white bg-white/5">
            <Icon name="heroicons:book-open" class="w-5 h-5" /> Novels
          </NuxtLink>

          <ClientOnly>
            <div class="px-2 pt-4 border-t border-slate-800">
              <div v-if="isAuthenticated" class="space-y-1">
                <div class="flex items-center gap-3 px-4 py-2 mb-2 bg-slate-800/50 rounded-lg">
                   <div class="w-10 h-10 rounded-full bg-green-500 flex items-center justify-center text-white font-bold overflow-hidden border border-slate-600">
                    <NuxtImg 
                      v-if="user?.avatar" 
                      :src="user.avatar" 
                      width="40" 
                      height="40" 
                      fit="cover"
                      class="w-full h-full object-cover" 
                      alt="Avatar" 
                    />
                    <span v-else>{{ user?.username?.charAt(0).toUpperCase() }}</span>
                   </div>
                   <div>
                     <p class="text-xs text-slate-500 uppercase font-bold tracking-wider">Logged in as</p>
                     <p class="text-white font-medium">{{ user?.username }}</p>
                   </div>
                </div>
                <NuxtLink :to="`/profile/${user?.username}`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 rounded transition-colors">
                  <Icon name="heroicons:user" class="w-5 h-5" /> My Profile
                </NuxtLink>
                <NuxtLink :to="`/profile/${user?.username}/library`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 rounded transition-colors">
                  <Icon name="heroicons:bookmark" class="w-5 h-5" /> My Library
                </NuxtLink>
                <NuxtLink :to="`/profile/${user?.username}/favorites`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 rounded transition-colors">
                  <Icon name="heroicons:heart" class="w-5 h-5" /> Favorites
                </NuxtLink>
                <NuxtLink :to="`/profile/${user?.username}/settings`" class="flex items-center gap-3 px-4 py-2 text-sm text-slate-300 hover:bg-white/5 rounded transition-colors">
                  <Icon name="heroicons:cog-8-tooth" class="w-5 h-5" /> Settings
                </NuxtLink>
                <button @click="handleLogout" class="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-400 hover:bg-red-500/10 rounded-lg transition-colors">
                  <Icon name="heroicons:arrow-right-on-rectangle" class="w-5 h-5" /> Logout
                </button>
              </div>

              <NuxtLink v-else to="/login" class="flex items-center justify-center gap-2 w-full px-4 py-3 text-sm font-bold text-white bg-green-600 hover:bg-green-500 rounded-lg">
                Sign In
              </NuxtLink>
            </div>
          </ClientOnly>
        </div>
      </transition>
    </div>
  </nav>
</template>