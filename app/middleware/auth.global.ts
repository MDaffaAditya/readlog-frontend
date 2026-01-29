export default defineNuxtRouteMiddleware(async (to) => {
  const { user, fetchUser } = useAuth()

  // 1. Tetap fetchUser agar data user tersedia di halaman publik (untuk tombol Login/Profile)
  if (!user.value) {
    await fetchUser()
  }

  // 2. DAFTAR yg hanya bs dibuka lewat login
  const privateFolders = [
    '/profile',
  ]

  // Cek apakah rute terkini Terlarang untuk user anonim
  const isPrivateRoute = privateFolders.some(path => to.path.startsWith(path))

  // 3. Jika mencoba masuk ke area privat tapi belum login
  if (isPrivateRoute && !user.value) {
    return navigateTo('/login')
  }

  // 4. Jika sudah login tapi mau ke login/register, tendang ke home
  if (user.value && (to.path === '/login' || to.path === '/registration')) {
    return navigateTo('/')
  }
})