<template>
  <div class="max-w-md mx-auto">
    <div class="card p-8">
      <div class="text-center mb-8">
        <span class="text-5xl mb-4 block">🔐</span>
        <h1 class="text-2xl font-bold mb-2">欢迎回来</h1>
        <p class="text-gray-500 text-sm">登录您的账号继续</p>
      </div>

      <form @submit.prevent="handleLogin" class="space-y-5">
        <div>
          <label class="block text-sm font-medium mb-2">用户名</label>
          <input v-model="form.username" type="text" class="input-field" placeholder="请输入用户名" required />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">密码</label>
          <input v-model="form.password" type="password" class="input-field" placeholder="请输入密码" required minlength="6" />
        </div>
        <div v-if="error" class="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
          {{ error }}
        </div>
        <button type="submit" :disabled="loading" class="btn-primary w-full py-3">
          {{ loading ? '登录中...' : '登录' }}
        </button>
      </form>

      <div class="mt-6 text-center text-sm text-gray-500">
        还没有账号？
        <NuxtLink to="/register" class="text-primary-600 hover:underline font-medium">立即注册</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
const { login, isLoggedIn } = useAuth()

const form = reactive({
  username: '',
  password: ''
})
const loading = ref(false)
const error = ref('')

if (isLoggedIn.value) {
  navigateTo('/')
}

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  const result = await login(form.username, form.password)
  loading.value = false
  if (result.success) {
    navigateTo('/')
  } else {
    error.value = result.error || '登录失败，请重试'
  }
}

useHead({ title: '登录 - MyBlog' })
</script>
