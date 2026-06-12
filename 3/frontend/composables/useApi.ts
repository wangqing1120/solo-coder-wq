import type { UseFetchOptions } from 'nuxt/app'

export const useApi = <T>(
  url: string,
  options: UseFetchOptions<T> = {}
) => {
  const config = useRuntimeConfig()
  const token = useCookie('access_token')

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  }

  if (token.value) {
    headers['Authorization'] = `Bearer ${token.value}`
  }

  return useFetch<T>(url, {
    baseURL: config.public.apiBase,
    ...options,
    headers,
    onResponseError: ({ response }) => {
      if (response.status === 401) {
        const token = useCookie('access_token')
        const user = useState('user')
        token.value = null
        user.value = null
        navigateTo('/login')
      }
    }
  })
}

export const useApiLazy = <T>(
  url: string,
  options: UseFetchOptions<T> = {}
) => {
  return useApi<T>(url, { ...options, lazy: true })
}
