<template>
  <div class="grid lg:grid-cols-3 gap-8">
    <div class="lg:col-span-2 space-y-6">
      <h1 class="text-2xl font-bold flex items-center gap-2">
        <span>📁</span> 全部分类
      </h1>
      <div class="grid sm:grid-cols-2 gap-4">
        <NuxtLink
          v-for="cat in categories"
          :key="cat.id"
          :to="`/categories/${cat.slug}`"
          class="card p-5 hover:shadow-md transition hover:border-primary-200 group"
        >
          <div class="flex items-start justify-between mb-2">
            <h3 class="font-semibold text-lg group-hover:text-primary-600 transition">{{ cat.name }}</h3>
            <span class="text-sm bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
              {{ cat.articles_count || 0 }} 篇
            </span>
          </div>
          <p v-if="cat.description" class="text-sm text-gray-500 line-clamp-2">{{ cat.description }}</p>
        </NuxtLink>
      </div>
      <div v-if="categories.length === 0" class="card p-12 text-center text-gray-500">
        <span class="text-5xl mb-4 block">📭</span>
        <p>暂无分类</p>
      </div>
    </div>
    <Sidebar />
  </div>
</template>

<script setup>
const { data: categories } = await useApiLazy<any[]>('/categories/')

useHead({ title: '分类 - MyBlog' })
</script>
