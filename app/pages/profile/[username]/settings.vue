<script setup lang="ts">
const route = useRoute()
const username = route.params.username as string
const config = useRuntimeConfig()
const { open } = usePopup()
const { user: currentUser } = useAuth()
const { updateProfile, uploadAvatar, deleteAvatar, isOwner } = useProfile()

// --- 1. STATE ---
const isReady = ref(false)
const isSaving = ref(false)
const profileData = ref({ 
  bio: '', 
  twitter_username: '', 
  instagram_username: '', 
  website_url: '' 
})
const avatarFile = ref<File | null>(null)
const avatarPreview = ref<string | null>(null)

// --- 2. DATA FETCHING (Local Settings) ---
const { data: profile, refresh } = await useAsyncData(`edit-profile-${username}`, () => 
  fetch(`${config.public.apiBase}/profiles/${username}/`).then(res => res.json())
)

// --- 3. HELPER: REFRESH GLOBAL DATA ---
// Fungsi ini memberitahu Nuxt untuk memvalidasi ulang data di halaman profil utama
const refreshGlobalProfileData = async () => {
  await refreshNuxtData(`profile-${username}`)
}

onMounted(() => {
  if (!isOwner(username)) return navigateTo(`/profile/${username}`)
  isReady.value = true
})

// Sinkronisasi data API ke Form Ref
watchEffect(() => {
  if (profile.value) {
    profileData.value = {
      bio: profile.value.bio || '',
      twitter_username: profile.value.twitter_username || '',
      instagram_username: profile.value.instagram_username || '',
      website_url: profile.value.website_url || ''
    }
  }
})

// --- 4. HANDLERS ---
const onFileChange = (e: Event) => {
  const target = e.target as HTMLInputElement
  if (target.files?.[0]) {
    avatarFile.value = target.files[0]
    avatarPreview.value = URL.createObjectURL(target.files[0])
  }
}

const handleUploadAvatar = async () => {
  if (!avatarFile.value) return
  isSaving.value = true
  try {
    await uploadAvatar(username, avatarFile.value)
    // 1. Refresh data lokal di halaman ini
    await refresh()
    // 2. Refresh data di header profil (Parent)
    await refreshGlobalProfileData()
    
    avatarFile.value = null
    avatarPreview.value = null
    open('Avatar updated successfully!', 'success')
  } catch (err) {
    open('Failed to upload avatar', 'error')
  } finally {
    isSaving.value = false
  }
}

const handleRemoveAvatar = () => {
  open('Remove profile picture?', 'confirm', async () => {
    isSaving.value = true
    try {
      await deleteAvatar(username)
      await refresh()
      await refreshGlobalProfileData()
      open('Avatar removed', 'success')
    } catch (err) {
      open('Failed to remove avatar', 'error')
    } finally {
      isSaving.value = false
    }
  })
}

const handleSaveProfile = async () => {
  isSaving.value = true
  try {
    await updateProfile(username, profileData.value)
    // Refresh data global agar bio dan social link di header berubah
    await refreshGlobalProfileData()
    open('Settings saved successfully!', 'success')
  } catch (err) {
    open('Failed to save settings', 'error')
  } finally {
    isSaving.value = false
  }
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 max-w-7xl mx-auto px-6 py-12">
    <div v-if="!isReady" class="flex justify-center py-20">
      <div class="animate-spin rounded-full h-10 w-10 border-t-2 border-slate-200"></div>
    </div>

    <div v-else class="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div class="space-y-2">
        <NuxtLink :to="`/profile/${username}`" class="inline-flex items-center gap-2 text-slate-500 hover:text-white transition-colors text-sm font-medium">
          <Icon name="heroicons:arrow-left" class="w-4 h-4"/>Back to Profile
        </NuxtLink>
        <h1 class="text-3xl font-bold text-white tracking-tight">Account Settings</h1>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        <aside class="lg:col-span-4 xl:col-span-3 space-y-6">
          <div class="bg-slate-900/40 border border-slate-800/60 p-6 rounded-2xl shadow-xl">
            <h3 class="text-[10px] font-bold uppercase text-slate-500 tracking-[0.2em] mb-4 flex items-center gap-2">
              <Icon name="heroicons:camera" class="w-3.5 h-3.5 text-white"/> Profile Photo
            </h3>
            
            <div class="relative group w-40 h-40 mx-auto bg-slate-950 rounded-2xl overflow-hidden ring-1 ring-slate-800 shadow-inner">
              <NuxtImg 
                :src="avatarPreview || profile?.avatar || 'https://placehold.co/400x400?text=User'" 
                class="w-full h-full object-cover transition-transform group-hover:scale-105" 
              />
              <label class="absolute inset-0 flex items-center justify-center bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer backdrop-blur-[2px]">
                <span class="text-[10px] font-bold text-white uppercase tracking-widest">Change</span>
                <input type="file" class="hidden" @change="onFileChange" accept="image/*" />
              </label>
            </div>
            
            <div class="mt-6 space-y-3 text-center">
              <button v-if="avatarFile" @click="handleUploadAvatar" :disabled="isSaving" class="w-full py-2.5 bg-white text-slate-950 text-xs rounded-lg font-bold hover:bg-slate-200 transition-all shadow-lg active:scale-95 disabled:opacity-50">
                {{ isSaving ? 'Saving...' : 'Upload Photo' }}
              </button>
              <button v-if="profile?.avatar && !avatarFile" @click="handleRemoveAvatar" :disabled="isSaving" class="text-[10px] font-bold text-red-500/60 hover:text-red-500 uppercase tracking-tight transition-colors disabled:opacity-30">
                Remove Photo
              </button>
            </div>
          </div>
        </aside>

        <main class="lg:col-span-8 xl:col-span-9 space-y-8">
          <div class="bg-slate-900/20 border border-slate-800/40 p-6 md:p-10 rounded-2xl shadow-xl space-y-8">
            
            <div class="space-y-3">
              <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <Icon name="heroicons:user-circle" class="w-4 h-4 text-white"/> Biography
              </label>
              <textarea v-model="profileData.bio" rows="4" class="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-white focus:border-slate-400 outline-none transition-all placeholder:text-slate-800" placeholder="Tell the community about yourself..."></textarea>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div class="space-y-3">
                <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Icon name="ri:twitter-x-fill" class="w-3.5 h-3.5 text-white"/> X / Twitter
                </label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold text-sm">@</span>
                  <input v-model="profileData.twitter_username" type="text" class="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:border-slate-400 outline-none transition-all" />
                </div>
              </div>

              <div class="space-y-3">
                <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                  <Icon name="ri:instagram-fill" class="w-4 h-4 text-white"/> Instagram
                </label>
                <div class="relative">
                  <span class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 font-bold text-sm">@</span>
                  <input v-model="profileData.instagram_username" type="text" class="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:border-slate-400 outline-none transition-all" />
                </div>
              </div>
            </div>

            <div class="space-y-3">
              <label class="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                <Icon name="heroicons:globe-alt" class="w-4 h-4 text-white"/> Personal Website
              </label>
              <div class="relative">
                <Icon name="heroicons:link" class="absolute left-4 top-1/2 -translate-y-1/2 text-slate-600 w-4 h-4"/>
                <input v-model="profileData.website_url" type="url" placeholder="https://yourlink.com" class="w-full bg-slate-950 border border-slate-800 rounded-xl pl-10 pr-4 py-3 text-sm text-white focus:border-slate-400 outline-none transition-all" />
              </div>
            </div>

            <div class="pt-6 border-t border-slate-800/50 flex justify-end">
              <button @click="handleSaveProfile" :disabled="isSaving" class="w-full md:w-auto px-10 py-3.5 bg-slate-100 hover:bg-white text-slate-950 rounded-xl text-xs font-black uppercase tracking-[0.2em] transition-all active:scale-95 disabled:opacity-50 shadow-lg shadow-white/5">
                {{ isSaving ? 'Processing...' : 'Save Settings' }}
              </button>
            </div>
          </div>
          
          <div class="text-center">
            <p class="text-[10px] text-slate-600 uppercase tracking-widest font-medium">Your public profile will be updated immediately.</p>
          </div>
        </main>
      </div>
    </div>
  </div>
</template>