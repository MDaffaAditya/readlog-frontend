export const useLibrary = () => {
  const { fetchWithAuth } = useAuth()
  const config = useRuntimeConfig()
  const apiBase = config.public.apiBase

  const fetchLibrary = async (username: string, params: Record<string, any> = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(([_, v]) => v != null && v !== '')
    )
    
    const query = new URLSearchParams({ username, ...cleanParams }).toString()
    return await fetchWithAuth(`${apiBase}/library/?${query}`)
  }

  const fetchLibraryStats = async (username: string) => {
    return await fetchWithAuth(`${apiBase}/library/stats/?username=${username}`)
  }

  const addToLibrary = async (data: { comic?: number, novel?: number, status: string }) => {
    return await fetchWithAuth(`${apiBase}/library/`, {
      method: 'POST',
      body: data
    })
  }

  const updateLibraryEntry = async (id: number, data: { status?: string, progress?: number }) => {
    return await fetchWithAuth(`${apiBase}/library/${id}/`, {
      method: 'PATCH',
      body: data
    })
  }

  const removeFromLibrary = async (id: number) => {
    try {
      await fetchWithAuth(`${apiBase}/library/${id}/`, { method: 'DELETE' })
      return true
    } catch (e) {
      return false
    }
  }

  return {
    fetchLibrary,
    fetchLibraryStats,
    addToLibrary,
    updateLibraryEntry,
    removeFromLibrary
  }
}