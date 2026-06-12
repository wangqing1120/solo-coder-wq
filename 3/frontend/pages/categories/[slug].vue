<template>
  <div class="grid lg:grid-cols-3 gap-8">
    <div class="lg:col-span-2 space-y-6">
      <h1 class="text-2xl font-bold flex items-center gap-2">
        <span>📁</span> {{ category ? category.name : '全部分类' }}
      </h1>
      <p v-if="category?.description" class="text-gray-600">{{ category.description }}</p>

      <div class="space-y-4">
        <ArticleCard v-for="article in articles" :key="article.id" :article="article" />
        <div v-if="!loading && articles.length === 0" class="card p-12 text-center text-gray-500">
          <span class="text-5xl mb-4 block">📭</span>
          <p>该分类下暂无文章</p>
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
    <Sidebar />
  </div>
</template>

<script setup>
const route = useRoute()
const config = useRuntimeConfig()
const slug = route.params.slug as string

const category = ref<any>(null)
const articles = ref<any[]>([])
const currentPage = ref(Number(route.query.page) || 1)
const totalPages = ref(0)
const loading = ref(true)

const fetchData = async () => {
  loading.value = true
  try {
    const [catData, articlesData] = await Promise.all([
      $fetch(`${config.public.apiBase}/categories/${slug}/`),
      $fetch(`${config.public.apiBase}/articles/?category=${slug}&page=${currentPage.value}`)
    ])
    category.value = catData
    articles.value = (articlesData as any).results || []
    totalPages.value = Math.ceil(((articlesData as any).count || 0) / 10)
  } catch (e) {
    category.value = null
    articles.value = []
  } finally {
    loading.value = false
  }
}

watchEffect(() => {
  currentPage.value = Number(route.query.page) || 1
  fetchData()
})

useHead(() => ({
  title: category.value ? `${category.value.name} - 分类 - MyBlog` : '分类 - MyBlog'
}))
</script>
