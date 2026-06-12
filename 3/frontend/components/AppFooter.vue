<template>
  <footer class="bg-white border-t border-gray-200 mt-12">
    <div class="container mx-auto px-4 py-8 max-w-6xl">
      <div class="grid md:grid-cols-4 gap-8">
        <div>
          <div class="flex items-center gap-2 mb-4">
            <span class="text-2xl">📝</span>
            <span class="font-bold text-xl text-primary-600">MyBlog</span>
          </div>
          <p class="text-gray-600 text-sm">一个现代化的技术博客平台，分享知识与思想。</p>
        </div>
        <div>
          <h4 class="font-semibold mb-4">导航</h4>
          <ul class="space-y-2 text-sm text-gray-600">
            <li><NuxtLink to="/" class="hover:text-primary-600">首页</NuxtLink></li>
            <li><NuxtLink to="/categories" class="hover:text-primary-600">分类</NuxtLink></li>
            <li><NuxtLink to="/tags" class="hover:text-primary-600">标签</NuxtLink></li>
            <li><NuxtLink to="/archive" class="hover:text-primary-600">归档</NuxtLink></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold mb-4">用户</h4>
          <ul class="space-y-2 text-sm text-gray-600">
            <li><NuxtLink to="/login" class="hover:text-primary-600">登录</NuxtLink></li>
            <li><NuxtLink to="/register" class="hover:text-primary-600">注册</NuxtLink></li>
            <li><NuxtLink to="/editor" class="hover:text-primary-600">写文章</NuxtLink></li>
          </ul>
        </div>
        <div>
          <h4 class="font-semibold mb-4">技术栈</h4>
          <ul class="space-y-2 text-sm text-gray-600">
            <li>后端：Django + DRF</li>
            <li>前端：Nuxt 3 (SSR)</li>
            <li>数据库：PostgreSQL</li>
          </ul>
        </div>
      </div>
      <div class="border-t border-gray-100 mt-8 pt-6 text-center text-sm text-gray-500">
        <p>© {{ new Date().getFullYear() }} MyBlog. All rights reserved.</p>
      </div>
    </div>
  </footer>
</template>
