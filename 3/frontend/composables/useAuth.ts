export const useAuth = () => {
  const user = useState<any>('user', () => null)
  const accessToken = useCookie('access_token')
  const refreshToken = useCookie('refresh_token')
  const config = useRuntimeConfig()

  const isLoggedIn = computed(() => !!accessToken.value)

  const login = async (username: string, password: string) => {
    try {
      const response: any = await $fetch(`${config.public.apiBase}/auth/login/`, {
        method: 'POST',
        body: { username, password }
      })
      accessToken.value = response.access
      refreshToken.value = response.refresh
      await fetchUser()
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.data?.detail || '登录失败' }
    }
  }

  const register = async (username: string, email: string, password: string, password2: string) => {
    try {
      await $fetch(`${config.public.apiBase}/auth/register/`, {
        method: 'POST',
        body: { username, email, password, password2 }
      })
      return { success: true }
    } catch (error: any) {
      return { success: false, error: error.data || '注册失败' }
    }
  }

  const fetchUser = async () => {
    if (!accessToken.value) return
    try {
      const response: any = await $fetch(`${config.public.apiBase}/users/me/`, {
        headers: { Authorization: `Bearer ${accessToken.value}` }
      })
      user.value = response
    } catch {
      logout()
    }
  }

  const logout = () => {
    accessToken.value = null
    refreshToken.value = null
    user.value = null
    navigateTo('/')
  }

  return {
    user,
    isLoggedIn,
    login,
    register,
    fetchUser,
    logout
  }
}
