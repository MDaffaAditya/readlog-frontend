// composables/useMediaInteractions.ts
export const useMediaInteractions = (
  mediaId: string, 
  mediaType: 'comic' | 'novel', // Parameter penentu
  user: any,
  isAuthenticated: any
) => {
  const config = useRuntimeConfig()
  const { fetchWithAuth } = useAuth()
  const { open } = usePopup()
  const { fetchFavorites, removeFavorite } = useFavorite()
  const { fetchLibrary, addToLibrary, updateLibraryEntry, removeFromLibrary } = useLibrary()

  // STATE
  const isFavLoading = ref(false)
  const isLibLoading = ref(false)
  const favState = ref({ active: false, id: null as number | null })
  const libState = ref({ exists: false, id: null as number | null, status: 'plan_to_read', progress: 0 })

  // HELPER: Membuat payload dinamis ({ comic: 1 } atau { novel: 1 })
  const getPayload = (extra = {}) => ({ [mediaType]: Number(mediaId), ...extra })

  // --- LOGIC FAVORITE ---
  const checkFavoriteStatus = async () => {
    if (!isAuthenticated.value || !user.value?.username) return
    try {
      const data = await fetchFavorites(user.value.username, mediaType)
      const found = data.results.find((f: any) => Number(f.target_id) === Number(mediaId))
      favState.value = found ? { active: true, id: found.id } : { active: false, id: null }
    } catch (e) { console.error(e) }
  }

  const toggleFavorite = async () => {
    if (!isAuthenticated.value) return open('Please login to add favorites', 'error')
    isFavLoading.value = true
    try {
      if (favState.value.active && favState.value.id) {
        await removeFavorite(favState.value.id)
        favState.value = { active: false, id: null }
        open('Removed from favorites', 'success')
      } else {
        const res = await fetchWithAuth(`${config.public.apiBase}/interactions/favorites/`, {
          method: 'POST',
          body: getPayload()
        })
        favState.value = { active: true, id: res.id }
        open('Added to favorites!', 'success')
      }
    } catch { open('Action failed', 'error') }
    finally { isFavLoading.value = false }
  }

  // --- LOGIC LIBRARY ---
  const checkLibStatus = async () => {
    if (!isAuthenticated.value || !user.value?.username) return
    try {
      const data = await fetchLibrary(user.value.username)
      // Cek field comic atau novel secara dinamis
      const found = data.results.find((i: any) => Number(i[mediaType]) === Number(mediaId))
      if (found) {
        libState.value = { exists: true, id: found.id, status: found.status, progress: found.progress }
      }
    } catch (e) { console.error(e) }
  }


    const handleLibUpdate = async (status: string) => {
    if (!isAuthenticated.value) return open('Please login', 'error')
    isLibLoading.value = true
    
    try {
        if (libState.value.exists && libState.value.id) {
        await updateLibraryEntry(libState.value.id, { status })
        libState.value.status = status
        } else {
        // Kita buat payload yang sesuai dengan interface addToLibrary secara eksplisit
        const payload = {
            status,
            ...(mediaType === 'comic' ? { comic: Number(mediaId) } : { novel: Number(mediaId) })
        }

        // Gunakan 'as any' atau casting manual jika TS masih cerewet, 
        // tapi cara di atas biasanya sudah cukup.
        const res = await addToLibrary(payload as { comic?: number, novel?: number, status: string })
        
        libState.value = { exists: true, id: res.id, status, progress: 0 }
        }
        open('Library updated', 'success')
    } catch (e) { 
        console.error(e)
        open('Action failed', 'error') 
    }
    finally { isLibLoading.value = false }
    }

  const handleRemoveFromLibrary = () => {
    if (!libState.value.id) return
    open('Remove this from your library?', 'confirm', async () => {
      isLibLoading.value = true
      try {
        const success = await removeFromLibrary(libState.value.id!)
        if (success) {
          libState.value = { exists: false, id: null, status: 'plan_to_read', progress: 0 }
          open('Removed from library', 'success')
        }
      } catch { open('Failed to remove', 'error') }
      finally { isLibLoading.value = false }
    })
  }

  const handleQuickStep = async (delta: number, maxChapters: number) => {
    const newVal = Math.max(0, libState.value.progress + delta)
    if (maxChapters && newVal > maxChapters) return
    try {
      await updateLibraryEntry(libState.value.id!, { progress: newVal })
      libState.value.progress = newVal
    } catch { open('Update failed', 'error') }
  }

  return {
    favState, isFavLoading, checkFavoriteStatus, toggleFavorite,
    libState, isLibLoading, checkLibStatus, handleLibUpdate, handleRemoveFromLibrary, handleQuickStep
  }
}