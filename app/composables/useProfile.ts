export const useProfile = () => {
  const { fetchWithAuth, user: currentUser } = useAuth()
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  // Helper untuk cek kepemilikan profil (Tetap Ada)
  const isOwner = (profileUsername: string) => {
    return currentUser.value?.username === profileUsername
  }

  // FETCH PROFILE HEADER
  const getProfile = async (username: string) => {
    return await fetchWithAuth(`${apiBase}/profiles/${username}/`)
  }

  // FETCH STATS 
  const getProfileStats = async (username: string) => {
    return await fetchWithAuth(`${apiBase}/profiles/${username}/stats/`)
  }

  // FETCH OVERVIEW DATA (Limit 5 & ditambahkan ordering agar akurat)
  const getProfileOverview = async (username: string) => {
    const [favComics, favNovels, reviews, library] = await Promise.all([
      fetchWithAuth(`${apiBase}/profiles/${username}/favorites/?type=comic&limit=5`),
      fetchWithAuth(`${apiBase}/profiles/${username}/favorites/?type=novel&limit=5`),
      fetchWithAuth(`${apiBase}/profiles/${username}/reviews/?limit=5`),
      fetchWithAuth(`${apiBase}/profiles/${username}/library/?limit=5&ordering=-updated_at`)
    ])

    return {
      favoriteComics: favComics,
      favoriteNovels: favNovels,
      recentReviews: reviews,
      recentLibrary: library
    }
  }

  // 5. UPDATE PROFILE (Bio, Social Links)
  const updateProfile = async (username: string, data: any) => {
    return await fetchWithAuth(`${apiBase}/profiles/${username}/`, {
      method: 'PATCH',
      body: data
    })
  }

  // UPLOAD AVATAR
  const uploadAvatar = async (username: string, file: File) => {
    const formData = new FormData()
    formData.append('avatar', file)

    return await fetchWithAuth(`${apiBase}/profiles/${username}/upload_avatar/`, {
      method: 'POST',
      body: formData
    })
  }

  // DELETE/RESET AVATAR 
  const deleteAvatar = async (username: string) => {
    return await fetchWithAuth(`${apiBase}/profiles/${username}/`, {
      method: 'PATCH',
      body: { avatar: null }
    })
  }

  return {
    isOwner,
    getProfile,
    getProfileStats,
    getProfileOverview,
    updateProfile,
    uploadAvatar,
    deleteAvatar
  }
}