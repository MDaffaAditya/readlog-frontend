export const useFavorite = () => {
  const { fetchWithAuth } = useAuth()
  const config = useRuntimeConfig()

  const fetchFavorites = async (
    username: string, 
    type: 'comic' | 'novel', 
    page: number = 1
  ) => {
    const url = `${config.public.apiBase}/interactions/favorites/?username=${username}&type=${type}&page=${page}`
    
    return await fetchWithAuth(url)
  }

  const updateFavoritesOrder = async (items: { id: number; rank: number }[]) => {
    const url = `${config.public.apiBase}/interactions/favorites/reorder/`
    
    return await fetchWithAuth(url, {
      method: 'POST',
      body: { favorites: items }
    })
  }

  const removeFavorite = async (id: number) => {
    return await fetchWithAuth(`${config.public.apiBase}/interactions/favorites/${id}/`, {
      method: 'DELETE'
    })
  }

  return {
    fetchFavorites,
    updateFavoritesOrder,
    removeFavorite
  }
}