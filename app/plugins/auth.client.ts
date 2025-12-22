export default defineNuxtPlugin(async () => {
  const { fetchUser } = useAuth()

  // Auto fetch user
  if (process.client) {
    try {
      await fetchUser()
    } catch (error) {
      console.log('Not authenticated')
    }
  }
})