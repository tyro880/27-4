<template>
  <div class="pc-container">
    <aside class="sidebar">
      <div class="logo">🏛️ 风物管理</div>
      
      <div class="user-info">
        <div class="avatar">👤</div>
        <div class="details">
          <h4>{{ user?.username }}</h4>
          <span class="role">{{ user?.role === 'admin' ? '管理员' : '采集员' }}</span>
        </div>
      </div>
      
      <nav>
        <router-link to="/admin/dashboard" :class="{ active: $route.path === '/admin/dashboard' }">
          📊 数据看板
        </router-link>
        <router-link to="/admin/entries" :class="{ active: $route.path.startsWith('/admin/entries') }">
          📋 风物列表
        </router-link>
        <router-link to="/admin/comments" :class="{ active: $route.path === '/admin/comments' }">
          💬 评论管理
        </router-link>
        <router-link to="/">
          🏠 展示墙
        </router-link>
        <a href="#" @click.prevent="handleLogout">🚪 退出登录</a>
      </nav>
    </aside>
    
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()
const user = ref(null)

onMounted(() => {
  const userStr = localStorage.getItem('user')
  if (userStr) {
    try {
      user.value = JSON.parse(userStr)
    } catch (e) {
      user.value = null
    }
  }
})

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
</script>
