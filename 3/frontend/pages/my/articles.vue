<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold flex items-center gap-2">
        <span>📝</span> 我的文章
      </h1>
      <NuxtLink to="/editor" class="btn-primary text-sm">
        ✏️ 写文章
      </NuxtLink>
    </div>

    <div class="flex gap-2 mb-4">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="currentTab = tab.key"
        :class="['px-4 py-2 rounded-lg text-sm font-medium transition', currentTab === tab.key ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']"
      >
        {{ tab.label }}
      </button>
    </div>

    <div class="space-y-4">
      <div v-for="article in articles" :key="article.id" class="card p-5">
        <div class="flex items-start justify-between gap-4">
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-2">
              <span
                :class="['px-2 py-0.5 text-xs rounded-full',
                  article.status === 'published' ? 'bg-green-100 text-green-700' :
                  article.status === 'draft' ? 'bg-gray-100 text-gray-600' :
                  article.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                ]"
              >
                {{ statusText[article.status] || article.status }}
              </span>
            </div>
            <h3 class="font-semibold text-lg mb-1">
              <NuxtLink
                v-if="article.status === 'published'"
                :to="`/article/${article.slug}`"
                class="hover:text-primary-600 transition"
              >
                {{ article.title }}
              </NuxtLink>
              <span v-else>{{ article.title }}</span>
            </h3>
            <p class="text-sm text-gray-500 line-clamp-1 mb-2">{{ article.summary || article.content.substring(0, 100) }}</p>
            <div class="flex items-center gap-4 text-xs text-gray-400">
              <span>📅 {{ formatDate(article.created_at) }}</span>
              <span>👁️ {{ article.views_count }}</span>
              <span>❤️ {{ article.likes_count }}</span>
              <span>💬 {{ article.comments_count }}</span>
            </div>
          </div>
          <div class="flex flex-col gap-2">
            <NuxtLink :to="`/editor/${article.id}`" class="btn-secondary text-xs px-3 py-1.5">
              ✏️ 编辑
            </NuxtLink>
            <button @click="deleteArticle(article.id)" class="text-red-500 text-xs hover:underline">
              🗑️ 删除
            </button>
          </div>
        </div>
      </div>

      <div v-if="!loading && articles.length === 0" class="card p-12 text-center text-gray-500">
        <span class="text-5xl mb-4 block">📭</span>
        <p>暂无文章</p>
        <NuxtLink to="/editor" class="btn-primary inline-block mt-4">开始写第一篇</NuxtLink>
      </div>
    </div>

    <div v-if="totalPages > 1" class="flex justify-center gap-2 pt-4">
      <button @click="goToPage(currentPage - 1)" :disabled="currentPage <= 1" class="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition">
        上一页
      </button>
      <span class="px-4 py-2 text-gray-600">{{ currentPage }} / {{ totalPages }}</span>
      <button @click="goToPage(currentPage + 1)" :disabled="currentPage >= totalPages" class="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition">
        下一页
      </button>
    </div>
  </div>
</template>

<script setup>
const config = useRuntimeConfig()
const { isLoggedIn } = useAuth()

if (!isLoggedIn.value) {
  navigateTo('/login')
}

const tabs = [
  { key: 'all', label: '全部' },
  { key: 'published', label: '已发布' },
  { key: 'draft', label: '草稿' },
  { key: 'pending', label: '待审核' },
]

const statusText: Record<string, string> = {
  'draft': '草稿',
  'pending': '待审核',
  'published': '已发布',
  'rejected': '已拒绝'
}

const currentTab = ref('all')
const currentPage = ref(1)
const totalPages = ref(0)
const articles = ref<any[]>([])
const loading = ref(true)

const accessToken = useCookie('access_token')

const fetchArticles = async () => {
  loading.value = true
  try {
    let url = `${config.public.apiBase}/articles/?status=my&page=${currentPage.value}`
    if (currentTab.value !== 'all') {
      url = `${config.public.apiBase}/articles/?status=my&page=${currentPage.value}`
    }
    const res: any = await $fetch(url, {
      headers: { Authorization: `Bearer ${accessToken.value}` }
    })
    let results = res.results || []
    if (currentTab.value !== 'all') {
      results = results.filter((a: any) => a.status === currentTab.value)
    }
    articles.value = results
    totalPages.value = Math.ceil((res.count || 0) / 10)
  } catch (e) {
    articles.value = []
  } finally {
    loading.value = false
  }
}

const deleteArticle = async (id: number) => {
  if (!confirm('确定删除这篇文章？')) return
  try {
    await $fetch(`${config.public.apiBase}/articles/${id}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken.value}` }
    })
    articles.value = articles.value.filter(a => a.id !== id)
    alert('删除成功')
  } catch (e: any) {
    alert(e.data?.detail || '删除失败')
  }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}

const goToPage = (p: number) => {
  currentPage.value = p
}

watch(currentTab, () => {
  currentPage.value = 1
  fetchArticles()
})

onMounted(fetchArticles)

useHead({ title: '我的文章 - MyBlog' })
</script>
