export default defineNuxtRouteMiddleware(async () => {
  const { user, fetchUser, isLoading } = useAuth()

  // Ambil data user jika belum ada
  if (!user.value && !isLoading.value) {
    await fetchUser()
  }

  // Redirect ke login jika belum login
  if (!user.value) {
    return navigateTo('/login')
  }
})