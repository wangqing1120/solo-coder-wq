<template>
  <aside class="space-y-6">
    <div class="card p-5">
      <h3 class="font-semibold mb-4 flex items-center gap-2">
        <span>🔥</span> 热门文章
      </h3>
      <ul class="space-y-3">
        <li v-for="(article, index) in hotArticles" :key="article.id">
          <NuxtLink :to="`/article/${article.slug}`" class="flex gap-3 group">
            <span class="flex-shrink-0 w-6 h-6 rounded flex items-center justify-center text-xs font-bold" :class="index < 3 ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-600'">
              {{ index + 1 }}
            </span>
            <span class="text-sm text-gray-700 group-hover:text-primary-600 transition line-clamp-2">
              {{ article.title }}
            </span>
          </NuxtLink>
        </li>
        <li v-if="!hotArticles.length" class="text-sm text-gray-400 text-center py-4">
          暂无热门文章
        </li>
      </ul>
    </div>

    <div class="card p-5">
      <h3 class="font-semibold mb-4 flex items-center gap-2">
        <span>📁</span> 分类
      </h3>
      <ul class="space-y-2">
        <li v-for="cat in categories" :key="cat.id">
          <NuxtLink :to="`/categories/${cat.slug}`" class="flex items-center justify-between text-sm py-1 px-2 rounded hover:bg-gray-50 group">
            <span class="text-gray-700 group-hover:text-primary-600 transition">{{ cat.name }}</span>
            <span class="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{{ cat.articles_count || 0 }}</span>
          </NuxtLink>
        </li>
        <li v-if="!categories.length" class="text-sm text-gray-400 text-center py-4">
          暂无分类
        </li>
      </ul>
    </div>

    <div class="card p-5">
      <h3 class="font-semibold mb-4 flex items-center gap-2">
        <span>🏷️</span> 标签
      </h3>
      <div class="flex flex-wrap gap-2">
        <NuxtLink
          v-for="tag in tags"
          :key="tag.id"
          :to="`/tags/${tag.slug}`"
          class="px-3 py-1 text-xs bg-gray-100 text-gray-600 rounded-full hover:bg-primary-50 hover:text-primary-600 transition"
        >
          #{{ tag.name }} <span class="text-gray-400 ml-1">({{ tag.articles_count || 0 }})</span>
        </NuxtLink>
        <div v-if="!tags.length" class="text-sm text-gray-400 text-center py-4 w-full">
          暂无标签
        </div>
      </div>
    </div>
  </aside>
</template>

<script setup>
const { data: hotArticles } = await useApiLazy<any[]>('/articles/hot/')
const { data: categories } = await useApiLazy<any[]>('/categories/')
const { data: tags } = await useApiLazy<any[]>('/tags/')
</script>
