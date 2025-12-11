// composables/useAuth.ts
interface TokenResponse {
  access: string
  refresh: string
}

export const useAuth = () => {
  const config = useRuntimeConfig()

  //REGISTER
  const register = async (username: string, email: string, password: string) => {
    const res = await $fetch(`${config.public.apiBase}/register/`, {
      method: 'POST',
      body: { username, email, password }
    })
    return res
  }

  // LOGIN
  const login = async (username: string, password: string) => {
    const res: TokenResponse = await $fetch(`${config.public.apiBase}/token/`, {
      method: 'POST',
      body: { username, password }
    })

    // simpan token di localStorage
    localStorage.setItem('accessToken', res.access)
    localStorage.setItem('refreshToken', res.refresh)

    return res
  }

  return { register, login }
}
