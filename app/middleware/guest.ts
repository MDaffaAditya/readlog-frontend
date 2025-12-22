export default defineNuxtRouteMiddleware(async (to, from) => {
  const { user, fetchUser, isLoading } = useAuth()

  // Ambil data user jika belum ada
  if (!user.value && !isLoading.value) {
    await fetchUser()
  }

  // Jika sudah login, arahkan ke home
  if (user.value) {
    return navigateTo('/')
  }
})
