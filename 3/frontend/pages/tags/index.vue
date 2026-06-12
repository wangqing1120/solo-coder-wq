<template>
  <div class="grid lg:grid-cols-3 gap-8">
    <div class="lg:col-span-2 space-y-6">
      <h1 class="text-2xl font-bold flex items-center gap-2">
        <span>🏷️</span> 全部标签
      </h1>
      <div class="card p-6">
        <div class="flex flex-wrap gap-3">
          <NuxtLink
            v-for="tag in tags"
            :key="tag.id"
            :to="`/tags/${tag.slug}`"
            class="px-4 py-2 bg-gray-50 hover:bg-primary-50 text-gray-700 hover:text-primary-600 rounded-full transition border border-gray-100 hover:border-primary-200"
          >
            #{{ tag.name }}
            <span class="text-gray-400 ml-1 text-sm">({{ tag.articles_count || 0 }})</span>
          </NuxtLink>
        </div>
        <div v-if="tags.length === 0" class="text-center text-gray-500 py-8">
          暂无标签
        </div>
      </div>
    </div>
    <Sidebar />
  </div>
</template>

<script setup>
const { data: tags } = await useApiLazy<any[]>('/tags/')

useHead({ title: '标签 - MyBlog' })
</script>
