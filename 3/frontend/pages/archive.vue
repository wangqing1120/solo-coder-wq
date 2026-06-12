<template>
  <div class="grid lg:grid-cols-3 gap-8">
    <div class="lg:col-span-2 space-y-6">
      <h1 class="text-2xl font-bold flex items-center gap-2">
        <span>📅</span> 文章归档
      </h1>

      <div class="space-y-8">
        <div v-for="item in archives" :key="`${item.year}-${item.month}`" class="card p-6">
          <h2 class="text-lg font-semibold mb-4 flex items-center gap-2 text-primary-600">
            <span>📆</span>
            {{ item.year }}年{{ item.month }}月
            <span class="text-sm font-normal text-gray-400">({{ item.count }} 篇)</span>
          </h2>
          <ul class="space-y-2">
            <li v-for="article in item.articles" :key="article.id" class="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
              <span class="text-sm text-gray-400 w-24 flex-shrink-0">
                {{ formatDate(article.created_at) }}
              </span>
              <NuxtLink :to="`/article/${article.slug}`" class="text-gray-700 hover:text-primary-600 transition truncate">
                {{ article.title }}
              </NuxtLink>
            </li>
          </ul>
        </div>
        <div v-if="archives.length === 0 && !loading" class="card p-12 text-center text-gray-500">
          <span class="text-5xl mb-4 block">📭</span>
          <p>暂无归档</p>
        </div>
      </div>
    </div>
    <Sidebar />
  </div>
</template>

<script setup>
const config = useRuntimeConfig()

const archives = ref<any[]>([])
const loading = ref(true)

const fetchData = async () => {
  try {
    const data: any = await $fetch(`${config.public.apiBase}/archive/`)
    archives.value = data
  } catch (e) {
    archives.value = []
  } finally {
    loading.value = false
  }
}

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return `${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

onMounted(fetchData)

useHead({ title: '归档 - MyBlog' })
</script>
