<template>
  <div v-if="article" class="grid lg:grid-cols-3 gap-8">
    <article class="lg:col-span-2">
      <header class="mb-8">
        <div class="flex items-center gap-2 mb-4 flex-wrap">
          <NuxtLink
            v-if="article.category"
            :to="`/categories/${article.category.slug}`"
            class="px-3 py-1 bg-primary-50 text-primary-600 rounded-full text-sm"
          >
            {{ article.category.name }}
          </NuxtLink>
          <span
            v-for="tag in article.tags"
            :key="tag.id"
            class="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs"
          >
            #{{ tag.name }}
          </span>
        </div>
        <h1 class="text-3xl md:text-4xl font-bold mb-4">{{ article.title }}</h1>
        <div class="flex items-center gap-4 text-sm text-gray-500 flex-wrap">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white text-xs font-medium">
              {{ article.author?.username?.charAt(0).toUpperCase() }}
            </div>
            <span class="font-medium text-gray-700">{{ article.author?.username }}</span>
          </div>
          <span>📅 {{ formatDate(article.published_at || article.created_at) }}</span>
          <span>👁️ {{ article.views_count }} 阅读</span>
        </div>
        <div class="flex items-center gap-4 mt-6 pt-6 border-t border-gray-100">
          <button
            @click="toggleLike"
            :class="['flex items-center gap-2 px-5 py-2.5 rounded-full transition', isLiked ? 'bg-red-50 text-red-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200']"
          >
            <span>{{ isLiked ? '❤️' : '🤍' }}</span>
            <span class="font-medium">{{ article.likes_count }} 点赞</span>
          </button>
          <div class="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gray-100 text-gray-700">
            <span>💬</span>
            <span class="font-medium">{{ article.comments_count }} 评论</span>
          </div>
          <div class="flex items-center gap-2 px-5 py-2.5 rounded-full bg-gray-100 text-gray-700">
            <span>👁️</span>
            <span class="font-medium">{{ article.views_count }}</span>
          </div>
        </div>
      </header>

      <div v-if="article.cover_image" class="mb-8 rounded-xl overflow-hidden">
        <img :src="article.cover_image" :alt="article.title" class="w-full" />
      </div>

      <div
        class="prose-content card p-6 md:p-10"
        v-html="article.content_html || renderMarkdown(article.content)"
      ></div>

      <div class="mt-12">
        <CommentSection :article-id="article.id" :comments="comments" @refresh="fetchComments" />
      </div>
    </article>

    <Sidebar />
  </div>
  <div v-else-if="!pending && !article" class="card p-12 text-center">
    <span class="text-6xl mb-4 block">😢</span>
    <h2 class="text-2xl font-bold mb-2">文章不存在</h2>
    <p class="text-gray-500 mb-4">这篇文章可能已被删除或不存在。</p>
    <NuxtLink to="/" class="btn-primary">返回首页</NuxtLink>
  </div>
</template>

<script setup>
import { Marked } from 'marked'
import hljs from 'highlight.js'

const route = useRoute()
const config = useRuntimeConfig()
const slug = route.params.slug as string

const markedInstance = new Marked({
  breaks: true,
  gfm: true,
})

markedInstance.use({
  renderer: {
    code({ text, lang }: { text: string; lang?: string }) {
      const language = lang && hljs.getLanguage(lang) ? lang : 'plaintext'
      const highlighted = hljs.highlight(text, { language }).value
      return `<pre><code class="hljs language-${language}">${highlighted}</code></pre>`
    }
  }
})

const { data: article, pending, refresh } = await useAsyncData(
  `article-${slug}`,
  () => $fetch(`${config.public.apiBase}/articles/${slug}/`).catch(() => null),
  { server: true }
)

const comments = ref<any[]>([])
const isLiked = ref(false)

const { isLoggedIn, user } = useAuth()
const accessToken = useCookie('access_token')

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' })
}

const renderMarkdown = (content: string) => {
  return markedInstance.parse(content || '') as string
}

const fetchComments = async () => {
  if (!article.value) return
  try {
    const res: any = await $fetch(`${config.public.apiBase}/comments/?article=${article.value.id}`)
    comments.value = res.results || res || []
  } catch (e) {
    comments.value = []
  }
}

const toggleLike = async () => {
  if (!isLoggedIn.value) {
    alert('请先登录')
    navigateTo('/login')
    return
  }
  if (!article.value) return
  try {
    const res: any = await $fetch(`${config.public.apiBase}/articles/${article.value.id}/like/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken.value}` }
    })
    isLiked.value = res.liked
    article.value.likes_count = res.likes_count
  } catch (e: any) {
    alert(e.data?.detail || '操作失败')
  }
}

watchEffect(() => {
  if (article.value) {
    isLiked.value = article.value.is_liked || false
    fetchComments()
  }
})

useHead(() => ({
  title: article.value ? `${article.value.title} - MyBlog` : '文章不存在 - MyBlog',
  meta: [
    { name: 'description', content: article.value?.summary || article.value?.content?.substring(0, 200) || '技术博客文章' },
    { property: 'og:title', content: article.value?.title },
    { property: 'og:description', content: article.value?.summary?.substring(0, 100) },
    { property: 'og:type', content: 'article' },
  ]
}))
</script>
