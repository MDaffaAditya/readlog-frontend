<script setup lang="ts">
const currentYear = new Date().getFullYear()
</script>

<template>
  <footer class="bg-slate-900 border-t border-slate-700 mt-auto">
    <div class="max-w-7xl mx-auto px-6 py-8">
      
      <!-- Main Content -->
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-6">
        
        <!-- Left: Brand & Tagline -->
        <div>
          <NuxtLink
            to="/"
            class="text-2xl font-bold tracking-tight text-white hover:text-green-400 transition-colors flex items-center gap-2"
          >
            <Icon name="heroicons:book-open" class="w-7 h-7" />
            ReadLog
          </NuxtLink>
          <p class="text-slate-500 text-sm">
            Track, review, and discover your next read.
          </p>
        </div>

        <!-- Center: Navigation -->
        <nav class="flex flex-wrap gap-x-6 gap-y-2 text-sm">
          <NuxtLink 
            to="/comics" 
            class="text-slate-400 hover:text-white transition-colors"
          >
            Comics
          </NuxtLink>
          <NuxtLink 
            to="/novels" 
            class="text-slate-400 hover:text-white transition-colors"
          >
            Novels
          </NuxtLink>
        </nav>

        <!-- Right: Social Links -->
        <div class="flex gap-3">
          <a 
            href="https://x.com/craft_renzo?t=q4vci8RsJ1t2fY0Mdues1A&s=09" 
            aria-label="Twitter"
            class="text-slate-500 hover:text-white transition-colors"
          >
            <Icon name="mdi:twitter" class="w-5 h-5"/>
          </a>
          <a 
            href="https://www.instagram.com/mr_yifeng?igsh=dDNjcHd3a3p1MWpz" 
            aria-label="Instagram"
            class="text-slate-500 hover:text-white transition-colors"
          >
            <Icon name="mdi:instagram" class="w-5 h-5"/>
          </a>
          <a 
            href="https://github.com/MDaffaAditya" 
            aria-label="GitHub"
            class="text-slate-500 hover:text-white transition-colors"
          >
            <Icon name="mdi:github" class="w-5 h-5"/>
          </a>
        </div>
      </div>

      <!-- Bottom Bar -->
      <div class="border-t border-slate-700 pt-6 flex flex-col md:flex-row justify-between items-center gap-3 text-sm text-slate-500">
        <p>© {{ currentYear }} ReadLog • All rights reserved</p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
footer nav a {
  position: relative;
}

footer nav a::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 1px;
  background: white;
  transition: width 0.2s ease;
}

footer nav a:hover::after {
  width: 100%;
}
</style>