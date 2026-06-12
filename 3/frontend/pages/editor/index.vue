<template>
  <div class="max-w-6xl mx-auto">
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold">
        {{ isEdit ? '✏️ 编辑文章' : '✍️ 写文章' }}
      </h1>
      <div class="flex gap-3">
        <button @click="saveDraft" :disabled="submitting" class="btn-secondary">
          {{ submitting ? '保存中...' : '💾 保存草稿' }}
        </button>
        <button @click="publishArticle" :disabled="submitting" class="btn-primary">
          {{ submitting ? '发布中...' : '🚀 发布' }}
        </button>
      </div>
    </div>

    <div class="card p-6 mb-6 space-y-4">
      <div>
        <label class="block text-sm font-medium mb-2">文章标题</label>
        <input v-model="form.title" type="text" class="input-field text-lg" placeholder="请输入文章标题..." maxlength="200" />
      </div>
      <div class="grid md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium mb-2">分类</label>
          <select v-model="form.category_id" class="input-field">
            <option :value="null">选择分类</option>
            <option v-for="cat in categories" :key="cat.id" :value="cat.id">{{ cat.name }}</option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium mb-2">标签（用逗号分隔）</label>
          <input v-model="tagsInput" type="text" class="input-field" placeholder="例如：Python, Django, 教程" />
        </div>
      </div>
      <div>
        <label class="block text-sm font-medium mb-2">摘要</label>
        <textarea v-model="form.summary" rows="2" class="input-field resize-none" placeholder="文章摘要（可选，不填则自动截取内容）" maxlength="500"></textarea>
      </div>
    </div>

    <MarkdownEditor v-model="form.content" />

    <div v-if="error" class="mt-4 p-4 bg-red-50 text-red-600 rounded-lg">
      {{ error }}
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const config = useRuntimeConfig()
const { isLoggedIn } = useAuth()

const isEdit = !!route.params.id
const articleId = route.params.id

if (!isLoggedIn.value) {
  navigateTo('/login')
}

const { data: categories } = await useApiLazy<any[]>('/categories/')

const form = reactive({
  title: '',
  content: '',
  summary: '',
  category_id: null as number | null,
  tags: [] as string[]
})

const tagsInput = ref('')
const submitting = ref(false)
const error = ref('')

watch(tagsInput, (val) => {
  form.tags = val.split(',').map(t => t.trim()).filter(t => t)
})

onMounted(async () => {
  if (isEdit && articleId) {
    try {
      const article: any = await $fetch(`${config.public.apiBase}/articles/${articleId}/`, {
        headers: { Authorization: `Bearer ${useCookie('access_token').value}` }
      })
      form.title = article.title
      form.content = article.content
      form.summary = article.summary
      form.category_id = article.category?.id || null
      form.tags = article.tags?.map((t: any) => t.name) || []
      tagsInput.value = form.tags.join(', ')
    } catch (e: any) {
      error.value = '加载文章失败'
    }
  }
})

const saveDraft = async () => {
  if (!form.title.trim()) {
    error.value = '请输入文章标题'
    return
  }
  if (!form.content.trim()) {
    error.value = '请输入文章内容'
    return
  }
  await submit('draft')
}

const publishArticle = async () => {
  if (!form.title.trim()) {
    error.value = '请输入文章标题'
    return
  }
  if (!form.content.trim()) {
    error.value = '请输入文章内容'
    return
  }
  await submit('published')
}

const submit = async (status: string) => {
  submitting.value = true
  error.value = ''
  try {
    const body = { ...form, status }
    const token = useCookie('access_token').value

    let response
    if (isEdit) {
      response = await $fetch(`${config.public.apiBase}/articles/${articleId}/`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
        body
      })
    } else {
      response = await $fetch(`${config.public.apiBase}/articles/`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body
      })
    }

    if (status === 'published') {
      alert(`文章${isEdit ? '更新' : '发布'}成功！`)
      navigateTo(`/article/${response.slug}`)
    } else {
      alert('草稿保存成功！')
      if (!isEdit) {
        navigateTo(`/editor/${response.id}`)
      }
    }
  } catch (e: any) {
    error.value = e.data?.detail || e.data?.title?.[0] || '操作失败，请重试'
  } finally {
    submitting.value = false
  }
}

useHead({ title: isEdit ? '编辑文章 - MyBlog' : '写文章 - MyBlog' })
</script>
