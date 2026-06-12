<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h3 class="text-lg font-semibold">💬 评论 ({{ comments.length }})</h3>
    </div>

    <div v-if="isLoggedIn" class="card p-4">
      <textarea
        v-model="newComment"
        rows="3"
        class="input-field resize-none"
        placeholder="写下你的评论..."
      ></textarea>
      <div class="flex justify-end mt-2">
        <button @click="submitComment" :disabled="!newComment.trim() || submitting" class="btn-primary text-sm">
          {{ submitting ? '发送中...' : '发表评论' }}
        </button>
      </div>
    </div>
    <div v-else class="card p-6 text-center text-gray-500">
      <NuxtLink to="/login" class="text-primary-600 hover:underline font-medium">登录</NuxtLink> 后可以发表评论
    </div>

    <div class="space-y-4">
      <div v-for="comment in comments" :key="comment.id" class="card p-4">
        <div class="flex gap-3">
          <div class="flex-shrink-0">
            <div class="w-10 h-10 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium">
              {{ comment.author?.username?.charAt(0).toUpperCase() }}
            </div>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-center gap-2 mb-1">
              <span class="font-medium text-sm">{{ comment.author?.username }}</span>
              <span class="text-xs text-gray-400">{{ formatDate(comment.created_at) }}</span>
            </div>
            <p class="text-gray-700 text-sm whitespace-pre-wrap">{{ comment.content }}</p>
            <div class="flex items-center gap-4 mt-2 text-xs text-gray-400">
              <button @click="replyTo = comment.id" class="hover:text-primary-600">回复</button>
              <button
                v-if="isLoggedIn && (user?.id === comment.author?.id || isAdmin)"
                @click="deleteComment(comment.id)"
                class="hover:text-red-600"
              >
                删除
              </button>
            </div>

            <div v-if="replyTo === comment.id" class="mt-3">
              <textarea
                v-model="replyContent"
                rows="2"
                class="input-field text-sm resize-none"
                placeholder="回复评论..."
              ></textarea>
              <div class="flex gap-2 mt-2">
                <button @click="submitReply(comment.id)" :disabled="!replyContent.trim()" class="btn-primary text-xs py-1.5 px-3">
                  发送
                </button>
                <button @click="replyTo = null; replyContent = ''" class="btn-secondary text-xs py-1.5 px-3">
                  取消
                </button>
              </div>
            </div>

            <div v-if="comment.replies?.length" class="mt-4 space-y-4 pl-4 border-l-2 border-gray-100">
              <div v-for="reply in comment.replies" :key="reply.id" class="flex gap-3">
                <div class="flex-shrink-0">
                  <div class="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white text-xs font-medium">
                    {{ reply.author?.username?.charAt(0).toUpperCase() }}
                  </div>
                </div>
                <div class="flex-1 min-w-0">
                  <div class="flex items-center gap-2 mb-1">
                    <span class="font-medium text-xs">{{ reply.author?.username }}</span>
                    <span class="text-xs text-gray-400">{{ formatDate(reply.created_at) }}</span>
                  </div>
                  <p class="text-gray-700 text-sm whitespace-pre-wrap">{{ reply.content }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps<{
  articleId: number
  comments: any[]
}>()

const emit = defineEmits<{
  (e: 'refresh'): void
}>()

const config = useRuntimeConfig()
const { user, isLoggedIn } = useAuth()
const isAdmin = computed(() => user.value?.is_staff)

const newComment = ref('')
const replyContent = ref('')
const replyTo = ref<number | null>(null)
const submitting = ref(false)

const accessToken = useCookie('access_token')

const formatDate = (dateStr: string) => {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

const submitComment = async () => {
  if (!newComment.value.trim()) return
  submitting.value = true
  try {
    await $fetch(`${config.public.apiBase}/comments/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken.value}` },
      body: {
        article: props.articleId,
        content: newComment.value.trim()
      }
    })
    newComment.value = ''
    emit('refresh')
  } catch (e: any) {
    alert(e.data?.detail || '评论失败')
  } finally {
    submitting.value = false
  }
}

const submitReply = async (parentId: number) => {
  if (!replyContent.value.trim()) return
  try {
    await $fetch(`${config.public.apiBase}/comments/`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken.value}` },
      body: {
        article: props.articleId,
        content: replyContent.value.trim(),
        parent: parentId
      }
    })
    replyContent.value = ''
    replyTo.value = null
    emit('refresh')
  } catch (e: any) {
    alert(e.data?.detail || '回复失败')
  }
}

const deleteComment = async (commentId: number) => {
  if (!confirm('确定删除这条评论？')) return
  try {
    await $fetch(`${config.public.apiBase}/comments/${commentId}/`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${accessToken.value}` }
    })
    emit('refresh')
  } catch (e: any) {
    alert(e.data?.detail || '删除失败')
  }
}
</script>
