export default defineNuxtPlugin(async () => {
  const { fetchUser } = useAuth()
  
  try {
    await fetchUser()
  } catch (error) {
    // Ignore - user belum login
  }
})