<template>
  <div class="max-w-2xl mx-auto">
    <h1 class="text-2xl font-bold mb-6 flex items-center gap-2">
      <span>⚙️</span> 个人设置
    </h1>

    <div class="card p-6 space-y-6">
      <div class="flex items-center gap-4 pb-6 border-b border-gray-100">
        <div class="w-20 h-20 bg-primary-500 rounded-full flex items-center justify-center text-white text-3xl font-bold">
          {{ user?.username?.charAt(0).toUpperCase() || 'U' }}
        </div>
        <div>
          <h2 class="text-xl font-semibold">{{ user?.username }}</h2>
          <p class="text-gray-500 text-sm">{{ user?.email }}</p>
          <p class="text-gray-400 text-xs mt-1">注册于 {{ user?.date_joined ? formatDate(user.date_joined) : '' }}</p>
        </div>
      </div>

      <form @submit.prevent="updateProfile" class="space-y-5">
        <div>
          <label class="block text-sm font-medium mb-2">个人简介</label>
          <textarea
            v-model="form.bio"
            rows="3"
            class="input-field resize-none"
            placeholder="介绍一下你自己..."
            maxlength="500"
          ></textarea>
          <p class="text-xs text-gray-400 mt-1">{{ form.bio?.length || 0 }}/500</p>
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">个人网站</label>
          <input
            v-model="form.website"
            type="url"
            class="input-field"
            placeholder="https://..."
          />
        </div>
        <div v-if="message" :class="['p-3 rounded-lg text-sm', messageType === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600']">
          {{ message }}
        </div>
        <button type="submit" :disabled="loading" class="btn-primary w-full">
          {{ loading ? '保存中...' : '保存修改' }}
        </button>
      </form>
    </div>

    <div class="card p-6 mt-6">
      <h3 class="font-semibold mb-4 flex items-center gap-2">
        <span>🔒</span> 修改密码
      </h3>
      <form @submit.prevent="changePassword" class="space-y-4">
        <div>
          <label class="block text-sm font-medium mb-2">当前密码</label>
          <input v-model="passwordForm.old" type="password" class="input-field" placeholder="请输入当前密码" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">新密码</label>
          <input v-model="passwordForm.password" type="password" class="input-field" placeholder="至少6个字符" minlength="6" />
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">确认新密码</label>
          <input v-model="passwordForm.password2" type="password" class="input-field" placeholder="再次输入新密码" minlength="6" />
        </div>
        <div v-if="pwdMessage" :class="['p-3 rounded-lg text-sm', pwdMessageType === 'success' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600']">
          {{ pwdMessage }}
        </div>
        <button type="submit" :disabled="pwdLoading" class="btn-primary">
          {{ pwdLoading ? '修改中...' : '修改密码' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
const config = useRuntimeConfig()
const { user, isLoggedIn, fetchUser } = useAuth()

if (!isLoggedIn.value) {
  navigateTo('/login')
}

const form = reactive({
  bio: '',
  website: '',
})

const passwordForm = reactive({
  old: '',
  password: '',
  password2: '',
})

const loading = ref(false)
const pwdLoading = ref(false)
const message = ref('')
const messageType = ref<'success' | 'error'>('success')
const pwdMessage = ref('')
const pwdMessageType = ref<'success' | 'error'>('success')

const accessToken = useCookie('access_token')

onMounted(async () => {
  await fetchUser()
  if (user.value) {
    form.bio = user.value.bio || ''
    form.website = user.value.website || ''
  }
})

const updateProfile = async () => {
  loading.value = true
  message.value = ''
  try {
    const res: any = await $fetch(`${config.public.apiBase}/users/me/`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken.value}` },
      body: { bio: form.bio, website: form.website }
    })
    messageType.value = 'success'
    message.value = '保存成功！'
    await fetchUser()
  } catch (e: any) {
    messageType.value = 'error'
    message.value = e.data?.detail || '保存失败'
  } finally {
    loading.value = false
  }
}

const changePassword = async () => {
  if (!passwordForm.password || passwordForm.password.length < 6) {
    pwdMessageType.value = 'error'
    pwdMessage.value = '新密码至少6个字符'
    return
  }
  if (passwordForm.password !== passwordForm.password2) {
    pwdMessageType.value = 'error'
    pwdMessage.value = '两次密码不一致'
    return
  }
  pwdLoading.value = true
  pwdMessage.value = ''
  try {
    await $fetch(`${config.public.apiBase}/auth/password/change/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken.value}` },
      body: { old_password: passwordForm.old, new_password: passwordForm.password }
    })
    pwdMessageType.value = 'success'
    pwdMessage.value = '密码修改成功！'
    passwordForm.old = ''
    passwordForm.password = ''
    passwordForm.password2 = ''
  } catch (e: any) {
    pwdMessageType.value = 'error'
    pwdMessage.value = e.data?.detail || '修改失败'
  } finally {
    pwdLoading.value = false
  }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

useHead({ title: '个人设置 - MyBlog' })
</script>
