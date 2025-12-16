// composables/useAuth.ts
import { useRouter } from 'vue-router'
import type { ReviewResponse } from '~/types/review'

interface User {
  id: number
  username: string
  email: string
}

interface LoginResponse {
  success: boolean
  user: User
}

export const useAuth = () => {
  const config = useRuntimeConfig()
  const router = useRouter()

  const user = useState<User | null>('user', () => null)
  const isAuthenticated = computed(() => !!user.value)
  const isLoading = ref(false)

  // REGISTER
  const register = async (username: string, email: string, password: string) => {
    return await $fetch(`${config.public.apiBase}/register/`, {
      method: 'POST',
      body: { username, email, password }
    })
  }

  // LOGIN
  const login = async (username: string, password: string) => {
    const res: LoginResponse = await $fetch(`${config.public.apiBase}/auth/login/`, {
      method: 'POST',
      body: { username, password },
      credentials: 'include'
    })

    user.value = res.user
    return res
  }

  // LOGOUT
  const logout = async () => {
    await $fetch(`${config.public.apiBase}/auth/logout/`, {
      method: 'POST',
      credentials: 'include'
    })
    user.value = null
    router.push('/')
  }

  // FETCH CURRENT USER
  const fetchUser = async () => {
    isLoading.value = true
    try {
      const res = await $fetch<User>(`${config.public.apiBase}/auth/me/`, {
        credentials: 'include'
      })
      
      user.value = res
      return res
    } catch (error) {
      user.value = null
      return null
    } finally {
      isLoading.value = false
    }
  }

  // FETCH WITH AUTH (untuk API calls yang butuh authentication)
  const fetchWithAuth = async <T = any>(url: string, options: any = {}): Promise<T> => {
    try {
      return await $fetch<T>(url, {
        ...options,
        credentials: 'include', // Auto kirim cookies
        onResponseError: ({ response }: { response: any }) => {
          if (response.status === 401) {
            // Token expired atau invalid
            user.value = null
            router.push('/login')
          }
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