<script setup lang="ts">
// --- COMPOSABLES ---
const { username } = useRoute().params
const { open } = usePopup()
const { updateLibraryEntry, removeFromLibrary } = useLibrary()
const { isProfileOwner, refreshStats } = inject('profileActions') as any
const { activeTab, mediaType, selectedGenre, searchQuery, libraryItems, isLoading, page, hasNext, loadLibrary } = useLibraryFilters(username as string, refreshStats)

// --- STATE ---
const isEditModalOpen = ref(false)
const isUpdating = ref(false)
const editingEntry = ref<any>(null)

// --- CONFIG ---
const GENRES = ['Action', 'Romance', 'Fantasy', 'Adventure', 'Drama', 'Horror']
const TABS = [
  { id: 'all', label: 'All', icon: 'ph:stack-bold' },
  { id: 'reading', label: 'Reading', icon: 'ph:book-open-bold' },
  { id: 'completed', label: 'Completed', icon: 'ph:check-circle-bold' },
  { id: 'on_hold', label: 'On Hold', icon: 'ph:pause-circle-bold' },
  { id: 'dropped', label: 'Dropped', icon: 'ph:x-circle-bold' },
  { id: 'plan_to_read', label: 'Plan', icon: 'ph:calendar-blank-bold' },
]

const STATUS_COLORS: Record<string, string> = { 
  reading: 'text-blue-400', 
  completed: 'text-green-400', 
  on_hold: 'text-yellow-400', 
  dropped: 'text-red-400' 
}

// --- UTILS ---
const getItemMeta = (item: any) => {
  const details = item.comic_detail || item.novel_detail
  return {
    title: details?.title || 'Untitled',
    cover: details?.cover_image || '',
    type: item.comic ? 'comics' : 'novels',
    id: item.comic || item.novel,
    total: details?.total_chapters || 0
  }
}

const formatDate = (date: string) => date ? new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short' }).format(new Date(date)) : ''

// --- ACTIONS ---
const updateProgress = async (item: any, delta: number) => {
  const meta = getItemMeta(item)
  const newProgress = Math.max(0, item.progress + delta)
  
  // Cek apakah melebihi total chapters
  if (meta.total > 0 && newProgress > meta.total) {
    open(`Cannot exceed ${meta.total} chapters`, 'error')
    return
  }

  try {
    await updateLibraryEntry(item.id, { progress: newProgress })
    item.progress = newProgress
    refreshStats?.()
  } catch (err: any) {
    const errorMsg = err?.data?.progress?.[0] || err?.data?.detail || 'Update failed'
    open(errorMsg, 'error')
  }
}

const openEdit = (item: any) => {
  editingEntry.value = JSON.parse(JSON.stringify(item))
  isEditModalOpen.value = true
}

const saveChanges = async () => {
  if (!editingEntry.value) return
  
  // Validasi sebelum update
  const meta = getItemMeta(editingEntry.value)
  if (meta.total > 0 && editingEntry.value.progress > meta.total) {
    open(`Cannot exceed ${meta.total} chapters`, 'error')
    return // Tidak menutup modal, biarkan user perbaiki input
  }
  
  isUpdating.value = true
  
  try {
    const payload = { status: editingEntry.value.status, progress: editingEntry.value.progress }
    await updateLibraryEntry(editingEntry.value.id, payload)
    
    const idx = libraryItems.value.findIndex(i => i.id === editingEntry.value.id)
    if (idx !== -1) {
      libraryItems.value[idx] = { 
        ...libraryItems.value[idx], 
        ...payload,
        status_display: TABS.find(t => t.id === payload.status)?.label || payload.status,
        updated_at: new Date().toISOString()
      }
    }
    
    isEditModalOpen.value = false // Tutup modal setelah berhasil
    open('Updated successfully', 'success')
    refreshStats?.()
  } catch (err: any) { 
    const errorMsg = err?.data?.progress?.[0] || err?.data?.detail || 'Failed to update'
    isEditModalOpen.value = false // Tutup modal sebelum tampilkan error
    open(errorMsg, 'error')
  } finally { 
    isUpdating.value = false 
  }
}

const removeEntry = (id: number) => {
  open('Remove from library?', 'confirm', async () => {
    if (await removeFromLibrary(id)) {
      libraryItems.value = libraryItems.value.filter(i => i.id !== id)
      refreshStats?.()
      open('Removed', 'success')
    }
  })
}


onMounted(loadLibrary)
</script>

<template>
  <div class="max-w-7xl mx-auto px-4 py-6 space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-white">Library</h1>
        <p class="text-slate-400 text-sm mt-1">{{ isProfileOwner ? 'Your collection' : `${username}'s collection` }}</p>
      </div>
      <div class="relative w-full sm:w-80">
        <Icon name="ph:magnifying-glass" class="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" size="18" />
        <input v-model="searchQuery" placeholder="Search titles..." class="w-full bg-slate-900/50 border border-slate-800 rounded-lg py-2.5 pl-11 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-green-500/50 focus:bg-slate-900 outline-none transition-all" />
      </div>
    </div>

    <!-- Tabs -->
    <div class="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
      <button v-for="tab in TABS" :key="tab.id" @click="activeTab = tab.id" class="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all shrink-0" :class="activeTab === tab.id ? 'bg-green-500 text-white' : 'bg-slate-900/50 text-slate-400 hover:bg-slate-800'">
        <Icon :name="tab.icon" size="18" />
        {{ tab.label }}
      </button>
    </div>

    <!-- Filters -->
    <div class="flex flex-wrap gap-3 items-center justify-between bg-slate-900/30 p-4 rounded-lg border border-slate-800/50">
      <div class="flex gap-2">
        <button v-for="type in [{id:'all', label:'All'}, {id:'comic', label:'Comics'}, {id:'novel', label:'Novels'}]" :key="type.id" @click="mediaType = type.id" class="px-4 py-2 rounded-md text-xs font-bold uppercase tracking-wide transition-all" :class="mediaType === type.id ? 'bg-slate-800 text-white' : 'text-slate-500 hover:text-slate-300'">
          {{ type.label }}
        </button>
      </div>
      <select v-model="selectedGenre" class="bg-slate-900 border border-slate-800 text-slate-300 text-sm py-2 px-4 rounded-lg outline-none focus:border-green-500/50 cursor-pointer">
        <option value="">All Genres</option>
        <option v-for="g in GENRES" :key="g" :value="g">{{ g }}</option>
      </select>
    </div>

    <!-- Grid -->
    <div v-if="libraryItems.length" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
      <div v-for="item in libraryItems" :key="item.id" class="group relative bg-slate-900/50 border border-slate-800/50 rounded-xl p-4 hover:border-slate-700 hover:bg-slate-900 transition-all">
        <div class="flex gap-4">
          <NuxtLink :to="`/${getItemMeta(item).type}/${getItemMeta(item).id}`" class="w-24 h-32 shrink-0 rounded-md overflow-hidden bg-slate-800">
            <NuxtImg :src="getItemMeta(item).cover" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" loading="lazy" />
          </NuxtLink>

          <div class="flex-1 flex flex-col justify-between min-w-0">
            <div>
              <NuxtLink :to="`/${getItemMeta(item).type}/${getItemMeta(item).id}`" class="text-white font-semibold hover:text-green-400 transition-colors line-clamp-2 text-sm leading-tight">
                {{ getItemMeta(item).title }}
              </NuxtLink>
              <div class="flex items-center gap-2 mt-2">
                <span :class="STATUS_COLORS[item.status]" class="text-xs font-medium capitalize">{{ item.status_display }}</span>
                <span class="text-slate-600 text-xs">• {{ formatDate(item.updated_at) }}</span>
              </div>
            </div>

            <div class="space-y-2.5 mt-auto">
              <div class="flex justify-between text-xs">
                <span class="text-slate-500 uppercase font-medium">{{ getItemMeta(item).type }}</span>
                <span class="text-slate-300 font-semibold">{{ item.progress }} / {{ getItemMeta(item).total || '?' }}</span>
              </div>
              <div class="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div class="h-full bg-gradient-to-r from-green-500 to-green-400 rounded-full transition-all duration-500" :style="{ width: `${Math.min(100, (item.progress / (getItemMeta(item).total || 1)) * 100)}%` }"></div>
              </div>
              <div class="flex gap-2">
                <button @click="updateProgress(item, -1)" :disabled="item.progress === 0" class="flex-1 py-1.5 bg-slate-800 text-slate-400 rounded-md hover:bg-slate-700 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  <Icon name="ph:minus-bold" size="14" />
                </button>
                <button @click="updateProgress(item, 1)" :disabled="getItemMeta(item).total > 0 && item.progress >= getItemMeta(item).total" class="flex-1 py-1.5 bg-slate-800 text-slate-400 rounded-md hover:bg-slate-700 hover:text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                  <Icon name="ph:plus-bold" size="14" />
                </button>
                <button @click="openEdit(item)" class="px-3 py-1.5 bg-slate-800 text-slate-400 rounded-md hover:bg-green-600 hover:text-white transition-all">
                  <Icon name="ph:pencil-simple-bold" size="14" />
                </button>
              </div>
            </div>
          </div>
        </div>

        <button v-if="isProfileOwner" @click="removeEntry(item.id)" class="absolute top-3 right-3 p-1.5 rounded-md bg-slate-900/80 text-slate-500 hover:text-red-400 hover:bg-slate-800 opacity-0 group-hover:opacity-100 transition-all">
          <Icon name="ph:trash-bold" size="16" />
        </button>
      </div>
    </div>

    <!-- Loading -->
    <div v-if="isLoading && page === 1" class="py-24 text-center">
      <Icon name="ph:circle-notch-bold" size="40" class="animate-spin text-green-500 mx-auto" />
      <p class="text-slate-500 text-sm mt-4 font-medium">Loading your library...</p>
    </div>

    <!-- Empty State -->
    <div v-else-if="!libraryItems.length && !isLoading" class="py-32 text-center">
      <Icon name="ph:book-open-bold" size="64" class="text-slate-800 mx-auto mb-4" />
      <p class="text-slate-500 text-lg font-medium">No titles found</p>
      <p class="text-slate-600 text-sm mt-1">Start adding items to your library</p>
    </div>

    <!-- Load More -->
    <div v-if="hasNext" class="flex justify-center pt-4">
      <button 
        @click="page++; loadLibrary()" 
        :disabled="isLoading" 
        class="group flex items-center gap-3 px-10 py-3 bg-slate-800/40 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white rounded-xl font-bold text-sm transition-all disabled:opacity-50"
      >
        <Icon 
          v-if="isLoading" 
          name="svg-spinners:ring-resize" 
          class="w-5 h-5 text-green-500" 
        />
        <Icon 
          v-else 
          name="heroicons:chevron-down" 
          class="w-5 h-5 transition-transform group-hover:translate-y-1" 
        />
        {{ isLoading ? 'Loading...' : 'Show More' }}
      </button>
    </div>

    <!-- Edit Modal -->
    <Teleport to="body">
      <Transition enter-active-class="transition duration-200" enter-from-class="opacity-0" leave-active-class="transition duration-150" leave-to-class="opacity-0">
        <div v-if="isEditModalOpen" @click.self="isEditModalOpen = false" class="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div class="bg-slate-900 border border-slate-800 w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div class="flex items-center justify-between">
              <h3 class="text-xl font-bold text-white">Edit Entry</h3>
              <button @click="isEditModalOpen = false" class="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-all">
                <Icon name="ph:x-bold" size="20" />
              </button>
            </div>

            <div class="space-y-5">
              <div>
                <label class="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 block">Status</label>
                <div class="grid grid-cols-2 gap-2">
                  <button v-for="tab in TABS.filter(t => t.id !== 'all')" :key="tab.id" @click="editingEntry.status = tab.id" class="px-3 py-2.5 rounded-lg text-xs font-semibold transition-all" :class="editingEntry.status === tab.id ? 'bg-green-500 text-white' : 'bg-slate-950 border border-slate-800 text-slate-400 hover:border-slate-700'">
                    {{ tab.label }}
                  </button>
                </div>
              </div>

              <div>
                <div class="flex justify-between mb-3">
                  <label class="text-xs font-semibold text-slate-400 uppercase tracking-wider">Progress</label>
                  <span class="text-sm text-slate-300 font-semibold">{{ editingEntry.progress }} / {{ getItemMeta(editingEntry).total || '?' }}</span>
                </div>
                <div class="flex items-center gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800">
                  <button @click="editingEntry.progress = Math.max(0, editingEntry.progress - 1)" :disabled="editingEntry.progress === 0" class="w-11 h-11 flex items-center justify-center bg-slate-900 rounded-lg text-white hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                    <Icon name="ph:minus-bold" size="16" />
                  </button>
                  <input v-model.number="editingEntry.progress" type="number" min="0" :max="getItemMeta(editingEntry).total || undefined" class="flex-1 bg-transparent text-center font-bold text-lg text-white outline-none" />
                  <button @click="editingEntry.progress++" :disabled="getItemMeta(editingEntry).total > 0 && editingEntry.progress >= getItemMeta(editingEntry).total" class="w-11 h-11 flex items-center justify-center bg-slate-900 rounded-lg text-white hover:bg-slate-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed">
                    <Icon name="ph:plus-bold" size="16" />
                  </button>
                </div>
              </div>
            </div>

            <button @click="saveChanges" :disabled="isUpdating" class="w-full bg-green-500 hover:bg-green-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2">
              <Icon v-if="isUpdating" name="ph:circle-notch-bold" class="animate-spin" size="20" />
              {{ isUpdating ? 'Saving...' : 'Save Changes' }}
            </button>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>