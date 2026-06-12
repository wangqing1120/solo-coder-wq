<template>
  <div>
    <section class="mb-10 text-center py-12 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl text-white">
      <h1 class="text-4xl font-bold mb-4">📝 MyBlog</h1>
      <p class="text-lg opacity-90 mb-6">分享知识，记录成长，探索技术世界</p>
      <form @submit.prevent="handleSearch" class="max-w-xl mx-auto">
        <div class="flex gap-2">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="搜索文章标题或内容..."
            class="flex-1 px-5 py-3 rounded-xl text-gray-900 focus:outline-none focus:ring-4 focus:ring-white/30"
          />
          <button class="px-6 py-3 bg-white text-primary-600 font-semibold rounded-xl hover:bg-gray-100 transition">
            🔍 搜索
          </button>
        </div>
      </form>
    </section>

    <div class="grid lg:grid-cols-3 gap-8">
      <div class="lg:col-span-2 space-y-6">
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-bold">
            <template v-if="route.query.q">
              🔍 搜索结果: "{{ route.query.q }}"
              <span class="text-sm font-normal text-gray-500 ml-2">共 {{ totalPages * 10 >= count ? count : totalPages * 10 }} 篇</span>
            </template>
            <template v-else>最新文章</template>
          </h2>
          <div class="flex items-center gap-2 text-sm">
            <button @click="changeOrdering('-created_at')" :class="['px-3 py-1.5 rounded-lg', ordering === '-created_at' ? 'bg-primary-100 text-primary-600' : 'text-gray-600 hover:bg-gray-100']">
              最新
            </button>
            <button @click="changeOrdering('-views_count')" :class="['px-3 py-1.5 rounded-lg', ordering === '-views_count' ? 'bg-primary-100 text-primary-600' : 'text-gray-600 hover:bg-gray-100']">
              热门
            </button>
          </div>
        </div>

        <div class="space-y-4">
          <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
          <div v-if="!loading && articles.length === 0" class="card p-12 text-center text-gray-500">
            <span class="text-5xl mb-4 block">📭</span>
            <p v-if="route.query.q">没有找到相关文章</p>
            <p v-else>暂无文章</p>
          </div>
          <div v-if="loading" class="space-y-4">
            <div v-for="i in 3" :key="i" class="card p-6 animate-pulse">
              <div class="flex gap-5">
                <div class="w-40 h-28 bg-gray-200 rounded-lg"></div>
                <div class="flex-1 space-y-3">
                  <div class="h-6 bg-gray-200 rounded w-3/4"></div>
                  <div class="h-4 bg-gray-100 rounded w-full"></div>
                  <div class="h-4 bg-gray-100 rounded w-5/6"></div>
                  <div class="flex gap-3 pt-2">
                    <div class="h-4 bg-gray-100 rounded w-20"></div>
                    <div class="h-4 bg-gray-100 rounded w-20"></div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-if="totalPages > 1" class="flex justify-center gap-2 pt-4">
          <button @click="goToPage(currentPage - 1)" :disabled="currentPage <= 1" class="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition">
            上一页
          </button>
          <span class="px-4 py-2 text-gray-600">
            {{ currentPage }} / {{ totalPages }}
          </span>
          <button @click="goToPage(currentPage + 1)" :disabled="currentPage >= totalPages" class="px-4 py-2 rounded-lg border border-gray-200 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 transition">
            下一页
          </button>
        </div>
      </div>

      <Sidebar />
    </div>
  </div>
</template>

<script setup>
const route = useRoute()
const config = useRuntimeConfig()

const searchQuery = ref(route.query.q as string || '')
const ordering = ref(route.query.ordering as string || '-created_at')
const currentPage = ref(Number(route.query.page) || 1)
const totalPages = ref(0)
const count = ref(0)
const loading = ref(true)

const articles = ref<any[]>([])

const fetchArticles = async () => {
  loading.value = true
  try {
    const params = new URLSearchParams()
    params.append('page', String(currentPage.value))
    params.append('ordering', ordering.value)
    if (searchQuery.value) {
      params.append('search', searchQuery.value)
    }

    const res: any = await $fetch(`${config.public.apiBase}/articles/?${params.toString()}`)
    articles.value = res.results || []
    count.value = res.count || 0
    totalPages.value = Math.ceil((res.count || 0) / 10)
  } catch (e) {
    articles.value = []
  } finally {
    loading.value = false
  }
}

watchEffect(() => {
  const q = route.query.q as string || ''
  const p = Number(route.query.page) || 1
  const o = route.query.ordering as string || '-created_at'
  searchQuery.value = q
  currentPage.value = p
  ordering.value = o
  fetchArticles()
})

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    navigateTo({ path: '/search', query: { q: searchQuery.value.trim(), page: 1, ordering: ordering.value } })
  }
}

const changeOrdering = (o: string) => {
  ordering.value = o
  const query: any = { ordering: o, page: 1 }
  if (searchQuery.value) query.q = searchQuery.value
  navigateTo({ query })
}

const goToPage = (p: number) => {
  const query: any = { ...route.query, page: p }
  navigateTo({ query })
}

useHead(() => ({
  title: searchQuery.value ? `搜索: ${searchQuery.value} - MyBlog` : 'MyBlog - 技术博客平台',
  meta: [
    { name: 'description', content: searchQuery.value ? `关于 ${searchQuery.value} 的搜索结果` : '分享知识，记录成长，探索技术世界的技术博客平台' }
  ]
}))
</script>
