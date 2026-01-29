import { useRouter } from 'vue-router'

// 1. Tambahkan avatar di interface User agar TS tidak protes
interface User {
  id: number
  username: string
  email: string
  avatar?: string | null 
}

interface LoginResponse {
  success: boolean
  user: User
}

export const useAuth = () => {
  const config = useRuntimeConfig()
  const router = useRouter()
  const apiBase = config.public.apiBase // Helper

  const user = useState<User | null>('user', () => null)
  const isAuthenticated = computed(() => !!user.value)
  const isLoading = ref(false)

  // HELPER: Fungsi internal untuk mengambil avatar dari endpoint profile
  const getAvatarOnly = async (username: string) => {
    try {
      const profile = await $fetch<any>(`${apiBase}/profiles/${username}/`, {
        credentials: 'include'
      })
      return profile.avatar
    } catch {
      return null
    }
  }

  // REGISTER (Tetap sama)
  const register = async (username: string, email: string, password: string) => {
    return await $fetch(`${apiBase}/api/auth/registration/`, {
      method: 'POST',
      credentials: 'include',
      body: { username, email, password1: password, password2: password },
      onResponseError({ response }) {
        const data = response._data
        const message = data?.non_field_errors?.[0] || data?.username?.[0] || 'Registration failed'
        throw new Error(message)
      }
    })
  }

  // LOGIN (Ditambah fetch avatar setelah sukses)
  const login = async (username: string, password: string) => {
    const res: LoginResponse = await $fetch(`${apiBase}/auth/login/`, {
      method: 'POST',
      body: { username, password },
      credentials: 'include'
    })
    
    // Ambil avatar secara paralel agar user.value lengkap
    const avatar = await getAvatarOnly(res.user.username)
    user.value = { ...res.user, avatar }
    
    return res
  }

  // LOGOUT (Tetap sama)
  const logout = async () => {
    await $fetch(`${apiBase}/auth/logout/`, {
      method: 'POST',
      credentials: 'include'
    })
    user.value = null
    router.push('/')
  }

  // FETCH CURRENT USER (Ditambah fetch avatar)
  const fetchUser = async () => {
    if (process.server) {
      const headers = useRequestHeaders(['cookie'])
      if (!headers.cookie) return null 
    }

    isLoading.value = true
    try {
      const res = await $fetch<User>(`${apiBase}/auth/user/`, {
        method: 'GET',
        credentials: 'include',
        headers: useRequestHeaders(['cookie']) as any
      })
      
      // Ambil avatar agar Navbar punya gambar saat refresh halaman
      const avatar = await getAvatarOnly(res.username)
      user.value = { ...res, avatar }
      
      return user.value
    } catch (error) {
      user.value = null
      return null
    } finally {
      isLoading.value = false
    }
  }

  // FETCH WITH AUTH (Tetap sama)
  const fetchWithAuth = async <T = any>(url: string, options: any = {}): Promise<T> => {
    try {
      return await $fetch<T>(url, {
        ...options,
        credentials: 'include',
        onResponseError: ({ response }) => {
          if (response.status === 401) user.value = null
        }
      })
    } catch (error) {
      throw error
    }
  }

  return { 
    user, 
    isAuthenticated,
    isLoading,
    register, 
    login, 
    logout, 
    fetchUser,
    fetchWithAuth 
  }
}