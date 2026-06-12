<template>
  <article class="card p-6 hover:shadow-md transition-shadow">
    <div class="flex gap-5">
      <div v-if="article.cover_image" class="flex-shrink-0 w-40 h-28 rounded-lg overflow-hidden bg-gray-100">
        <img :src="article.cover_image" :alt="article.title" class="w-full h-full object-cover" />
      </div>
      <div class="flex-1 min-w-0">
        <h2 class="text-xl font-bold mb-2 group">
          <NuxtLink :to="`/article/${article.slug}`" class="text-gray-900 hover:text-primary-600 transition group-hover:text-primary-600">
            {{ article.title }}
          </NuxtLink>
        </h2>
        <p class="text-gray-600 text-sm mb-3 line-clamp-2">{{ article.summary || article.content.substring(0, 150) }}</p>
        <div class="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
          <span class="flex items-center gap-1">
            <span class="w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center text-white text-[10px] font-medium">
              {{ article.author?.username?.charAt(0).toUpperCase() }}
            </span>
            {{ article.author?.username }}
          </span>
          <span>📅 {{ formatDate(article.created_at || article.published_at) }}</span>
          <span v-if="article.category" class="px-2 py-0.5 bg-primary-50 text-primary-600 rounded">
            {{ article.category.name }}
          </span>
          <span>👁️ {{ article.views_count }}</span>
          <span>❤️ {{ article.likes_count }}</span>
          <span>💬 {{ article.comments_count }}</span>
        </div>
        <div v-if="article.tags?.length" class="flex gap-2 mt-3 flex-wrap">
          <NuxtLink
            v-for="tag in article.tags"
            :key="tag.id"
            :to="`/tags/${tag.slug}`"
            class="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded hover:bg-gray-200 transition"
          >
            #{{ tag.name }}
          </NuxtLink>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup>
interface Article {
  id: number
  title: string
  slug: string
  summary?: string
  content: string
  cover_image?: string
  author?: { username: string; avatar?: string }
  category?: { id: number; name: string; slug: string }
  tags?: Array<{ id: number; name: string; slug: string }>
  views_count: number
  likes_count: number
  comments_count: number
  created_at?: string
  published_at?: string
}

defineProps<{
  article: Article
}>()

const formatDate = (dateStr?: string) => {
  if (!dateStr) return ''
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN')
}
</script>
