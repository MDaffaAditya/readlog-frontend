<script setup lang="ts">
const props = defineProps<{
  cover: string; title: string;
  libState: any; favState: any;
  isLibLoading: boolean; isFavLoading: boolean;
  totalChapters: number;
}>()

const emit = defineEmits(['update:lib', 'remove:lib', 'step:progress', 'toggle:fav', 'share'])
const isLibOpen = ref(false)
const imageLoaded = ref(false)

const onLibUpdate = (status: string) => {
  emit('update:lib', status)
  isLibOpen.value = false
}

const onLibRemove = () => {
  emit('remove:lib')
  isLibOpen.value = false
}
</script>

<template>
  <div class="lg:w-80 flex-shrink-0">
    <div class="relative mb-6">
      <div v-if="!imageLoaded" class="absolute inset-0 bg-slate-800/60 animate-pulse rounded-xl"></div>
      <NuxtImg :src="cover || 'https://placehold.co/400x600?text=No+Cover'" :alt="title" class="w-full rounded-xl shadow-2xl ring-2 ring-slate-700/50" @load="imageLoaded=true"/>
    </div>

    <div class="space-y-3">
      <div class="relative w-full">
        <div class="flex shadow-lg rounded-lg overflow-hidden ring-1 ring-white/10">
          <button @click="onLibUpdate(libState.status)" :disabled="isLibLoading" :class="libState.exists ? 'bg-green-600' : 'bg-blue-600'" class="flex-1 py-3 px-4 text-white font-bold flex items-center justify-center gap-2 hover:brightness-110 transition-all text-xs uppercase">
            <Icon :name="isLibLoading ? 'heroicons:arrow-path' : (libState.exists ? 'heroicons:check-badge' : 'heroicons:plus-circle')" :class="{'animate-spin': isLibLoading}" class="w-5 h-5"/>
            {{ libState.exists ? libState.status.replace(/_/g, ' ') : 'Add to List' }}
          </button>
          <button @click.stop="isLibOpen = !isLibOpen" class="px-3 bg-black/30 hover:bg-black/50 text-white border-l border-white/10 transition-colors">
            <Icon name="heroicons:chevron-down" class="w-4 h-4 transition-transform" :class="{'rotate-180': isLibOpen}"/>
          </button>
        </div>
        
        <div v-if="isLibOpen" class="absolute left-0 w-full mt-2 bg-slate-800 rounded-xl shadow-2xl border border-slate-700 overflow-hidden z-50">
          <button v-for="st in ['reading', 'completed', 'on_hold', 'dropped', 'plan_to_read']" :key="st" @click="onLibUpdate(st)" class="w-full px-4 py-3 text-left text-[11px] font-bold uppercase hover:bg-slate-700 transition-colors border-b border-slate-700/50 last:border-0" :class="libState.status === st ? 'text-green-400 bg-slate-900/40' : 'text-slate-300'">
            {{ st.replace(/_/g, ' ') }}
          </button>
          <button v-if="libState.exists" @click="onLibRemove" class="w-full px-4 py-3 text-left text-[11px] font-bold uppercase text-red-400 hover:bg-red-500/10 transition-colors border-t border-slate-700/50">
            <Icon name="heroicons:trash" class="w-4 h-4 mr-2 inline"/> Remove from Library
          </button>
        </div>
      </div>

      <div v-if="libState.exists" class="flex items-center justify-between bg-slate-800/40 p-3 rounded-lg border border-slate-700/50">
        <div class="flex flex-col">
          <span class="text-[9px] font-black text-slate-500 uppercase tracking-widest">Progress</span>
          <span class="text-xs font-bold text-white">{{ libState.progress }} / {{ totalChapters || '?' }}</span>
        </div>
        <div class="flex gap-1">
          <button @click="$emit('step:progress', -1)" class="w-7 h-7 bg-slate-700 hover:bg-slate-600 rounded flex items-center justify-center text-white transition-colors"><Icon name="heroicons:minus" class="w-3 h-3"/></button>
          <button @click="$emit('step:progress', 1)" class="w-7 h-7 bg-slate-700 hover:bg-slate-600 rounded flex items-center justify-center text-white transition-colors"><Icon name="heroicons:plus" class="w-3 h-3"/></button>
        </div>
      </div>

      <button @click="$emit('toggle:fav')" :disabled="isFavLoading" :class="favState.active ? 'bg-green-600 ring-green-500' : 'bg-slate-800 hover:bg-slate-700'" class="w-full py-3 text-white rounded-lg flex items-center justify-center gap-2 shadow-lg transition-all border border-transparent">
        <Icon :name="favState.active ? 'heroicons:heart-solid' : 'heroicons:heart'" class="w-5 h-5"/>
        {{ favState.active ? 'In Favorites' : 'Add to Favorite' }}
      </button>

      <button @click="$emit('share')" class="w-full py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-lg flex items-center justify-center gap-2 shadow-lg transition-colors">
        <Icon name="heroicons:share" class="w-5 h-5"/>Share
      </button>
    </div>
  </div>
</template>