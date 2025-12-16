export default defineNuxtRouteMiddleware(async (to, from) => {
  const { isAuthenticated, fetchUser } = useAuth()
  
  // Coba fetch user kalau belum ada
  if (!isAuthenticated.value) {
    await fetchUser()
  }
  
  // Kalau masih belum authenticated, kembali ke login
  if (!isAuthenticated.value) {
    return navigateTo('/login')
  }
})