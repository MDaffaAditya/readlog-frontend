// plugins/auth.client.ts
export default defineNuxtPlugin(async (nuxtApp) => {
  const { fetchUser, user } = useAuth()

  // Hanya jalankan fetchUser jika kita di browser dan user memang belum ada di state
  if (import.meta.client && !user.value) {
    try {
      await fetchUser()
    } catch (e) {
      console.warn("Auth plugin: User not authenticated")
    }
  }
})