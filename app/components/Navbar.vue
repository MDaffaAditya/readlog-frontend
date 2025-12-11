<script setup lang="ts">
import { ref } from 'vue'

const isMobileMenuOpen = ref(false)

const toggleMobileMenu = () => {
  isMobileMenuOpen.value = !isMobileMenuOpen.value
}

// Menutup menu mobile saat navigasi
const route = useRoute()
watch(() => route.path, () => {
  isMobileMenuOpen.value = false
})
</script>

<template>
  <nav class="bg-slate-900 border-b border-slate-700 sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-6">
      <div class="flex items-center justify-between h-16">
        
        <!-- Left: Logo & Main Nav -->
        <div class="flex items-center gap-8">
          <!-- Logo -->
          <NuxtLink 
            to="/" 
            class="text-2xl font-bold tracking-tight text-white hover:text-green-400 transition-colors flex items-center gap-2"
          >
            <Icon name="heroicons:book-open" class="w-7 h-7" />
            ReadLog
          </NuxtLink>

          <!-- Main Navigation - Desktop -->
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
            <NuxtLink 
              to="/lists" 
              class="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
              active-class="text-white bg-white/5"
            >
              Lists
            </NuxtLink>
            <NuxtLink 
              to="/reviews" 
              class="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
              active-class="text-white bg-white/5"
            >
              Reviews
            </NuxtLink>
          </div>
        </div>

        <!-- Right: Search & User -->
        <div class="flex items-center gap-4">
          <!-- Search Bar - Desktop -->
          <div class="hidden md:block relative">
            <input 
              type="text" 
              placeholder="Search..." 
              class="w-64 px-4 py-2 pl-10 text-sm bg-slate-800 border border-slate-600 rounded text-white placeholder-slate-500 focus:outline-none focus:border-green-400 focus:bg-slate-700 transition-colors"
            />
            <Icon 
              name="heroicons:magnifying-glass" 
              class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" 
            />
          </div>

          <!-- Sign In Button -->
          <NuxtLink 
            to="/login" 
            class="hidden md:flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-400 rounded transition-colors"
          >
            <Icon name="heroicons:user-circle" class="w-5 h-5" />
            Sign In
          </NuxtLink>

          <!-- Mobile Menu Button -->
          <button 
            @click="toggleMobileMenu"
            class="md:hidden p-2 text-slate-400 hover:text-white transition-colors"
            aria-label="Toggle mobile menu"
          >
            <Icon 
              v-if="!isMobileMenuOpen" 
              name="heroicons:bars-3" 
              class="w-6 h-6" 
            />
            <Icon 
              v-else 
              name="heroicons:x-mark" 
              class="w-6 h-6" 
            />
          </button>
        </div>

      </div>

      <!-- Mobile Menu -->
      <transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <div 
          v-if="isMobileMenuOpen" 
          class="md:hidden border-t border-slate-700 py-4 space-y-2"
        >
          <!-- Search - Mobile -->
          <div class="px-2 mb-3">
            <div class="relative">
              <input 
                type="text" 
                placeholder="Search..." 
                class="w-full px-4 py-2 pl-10 text-sm bg-slate-800 border border-slate-600 rounded text-white placeholder-slate-500 focus:outline-none focus:border-green-400"
              />
              <Icon 
                name="heroicons:magnifying-glass" 
                class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" 
              />
            </div>
          </div>

          <!-- Navigation Links - Mobile -->
          <NuxtLink 
            to="/comics" 
            class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
            active-class="text-white bg-white/5"
          >
            <Icon name="heroicons:book-open" class="w-4 h-4" />
            Comics
          </NuxtLink>
          <NuxtLink 
            to="/novels" 
            class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
            active-class="text-white bg-white/5"
          >
            <Icon name="heroicons:book-open" class="w-4 h-4" />
            Novels
          </NuxtLink>
          <NuxtLink 
            to="/lists" 
            class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
            active-class="text-white bg-white/5"
          >
            <Icon name="heroicons:list-bullet" class="w-4 h-4" />
            Lists
          </NuxtLink>
          <NuxtLink 
            to="/reviews" 
            class="flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-400 hover:text-white hover:bg-white/5 rounded transition-colors"
            active-class="text-white bg-white/5"
          >
            <Icon name="heroicons:star" class="w-4 h-4" />
            Reviews
          </NuxtLink>

          <!-- Sign In - Mobile -->
          <div class="px-2 pt-2">
            <NuxtLink 
              to="/login" 
              class="flex items-center justify-center gap-2 w-full px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-400 rounded transition-colors"
            >
              <Icon name="heroicons:user-circle" class="w-5 h-5" />
              Sign In
            </NuxtLink>
          </div>
        </div>
      </transition>

    </div>
  </nav>
</template>