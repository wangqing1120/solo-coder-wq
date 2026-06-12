<template>
  <header class="bg-white border-b border-gray-200 sticky top-0 z-50">
    <div class="container mx-auto px-4 max-w-6xl">
      <div class="flex items-center justify-between h-16">
        <NuxtLink to="/" class="flex items-center gap-2">
          <span class="text-2xl">📝</span>
          <span class="font-bold text-xl text-primary-600">MyBlog</span>
        </NuxtLink>

        <nav class="hidden md:flex items-center gap-6">
          <NuxtLink to="/" class="text-gray-600 hover:text-primary-600 transition">首页</NuxtLink>
          <NuxtLink to="/categories" class="text-gray-600 hover:text-primary-600 transition">分类</NuxtLink>
          <NuxtLink to="/tags" class="text-gray-600 hover:text-primary-600 transition">标签</NuxtLink>
          <NuxtLink to="/archive" class="text-gray-600 hover:text-primary-600 transition">归档</NuxtLink>
        </nav>

        <div class="flex items-center gap-4">
          <form @submit.prevent="handleSearch" class="relative hidden sm:block">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="搜索文章..."
              class="w-48 lg:w-64 pl-10 pr-4 py-2 border border-gray-200 rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
            />
            <span class="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">🔍</span>
          </form>

          <template v-if="isLoggedIn">
            <NuxtLink to="/editor" class="btn-primary text-sm hidden sm:block">
              ✏️ 写文章
            </NuxtLink>
            <div class="relative group">
              <button class="flex items-center gap-2 py-2 px-3 rounded-lg hover:bg-gray-100 transition">
                <div class="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center text-white font-medium text-sm">
                  {{ user?.username?.charAt(0).toUpperCase() || 'U' }}
                </div>
                <span class="hidden sm:block text-sm font-medium">{{ user?.username }}</span>
              </button>
              <div class="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all py-2">
                <NuxtLink to="/my/articles" class="block px-4 py-2 text-sm hover:bg-gray-50">我的文章</NuxtLink>
                <NuxtLink to="/profile" class="block px-4 py-2 text-sm hover:bg-gray-50">个人设置</NuxtLink>
                <hr class="my-1" />
                <button @click="logout" class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-50">退出登录</button>
              </div>
            </div>
          </template>
          <template v-else>
            <NuxtLink to="/login" class="text-gray-600 hover:text-primary-600 text-sm font-medium">登录</NuxtLink>
            <NuxtLink to="/register" class="btn-primary text-sm">注册</NuxtLink>
          </template>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup>
const route = useRoute()
const { user, isLoggedIn, logout } = useAuth()

const searchQuery = ref(route.query.q as string || '')

const handleSearch = () => {
  if (searchQuery.value.trim()) {
    navigateTo(`/search?q=${encodeURIComponent(searchQuery.value.trim())}`)
  }
}
</script>
