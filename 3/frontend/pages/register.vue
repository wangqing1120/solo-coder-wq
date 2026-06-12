<template>
  <div class="max-w-md mx-auto">
    <div class="card p-8">
      <div class="text-center mb-8">
        <span class="text-5xl mb-4 block">✨</span>
        <h1 class="text-2xl font-bold mb-2">创建账号</h1>
        <p class="text-gray-500 text-sm">加入我们的博客社区</p>
      </div>

      <form @submit.prevent="handleRegister" class="space-y-5">
        <div>
          <label class="block text-sm font-medium mb-2">用户名</label>
          <input v-model="form.username" type="text" class="input-field" placeholder="请输入用户名" required minlength="3" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">邮箱</label>
          <input v-model="form.email" type="email" class="input-field" placeholder="请输入邮箱" required />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">密码</label>
          <input v-model="form.password" type="password" class="input-field" placeholder="至少6个字符" required minlength="6" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">确认密码</label>
          <input v-model="form.password2" type="password" class="input-field" placeholder="再次输入密码" required minlength="6" />
        </div>
        <div v-if="error" class="p-3 bg-red-50 text-red-600 rounded-lg text-sm space-y-1">
          <p v-if="typeof error === 'string'">{{ error }}</p>
          <p v-for="(msg, key) in error" :key="key">
            <span class="font-medium">{{ key }}:</span> {{ Array.isArray(msg) ? msg.join(', ') : msg }}
          </p>
        </div>
        <button type="submit" :disabled="loading" class="btn-primary w-full py-3">
          {{ loading ? '注册中...' : '注册' }}
        </button>
      </form>

      <div class="mt-6 text-center text-sm text-gray-500">
        已有账号？
        <NuxtLink to="/login" class="text-primary-600 hover:underline font-medium">立即登录</NuxtLink>
      </div>
    </div>
  </div>
</template>

<script setup>
const { register, isLoggedIn } = useAuth()

const form = reactive({
  username: '',
  email: '',
  password: '',
  password2: ''
})
const loading = ref(false)
const error = ref<any>('')

if (isLoggedIn.value) {
  navigateTo('/')
}

const handleRegister = async () => {
  loading.value = true
  error.value = ''
  const result = await register(form.username, form.email, form.password, form.password2)
  loading.value = false
  if (result.success) {
    alert('注册成功！请登录')
    navigateTo('/login')
  } else {
    error.value = result.error || '注册失败，请重试'
  }
}

useHead({ title: '注册 - MyBlog' })
</script>
