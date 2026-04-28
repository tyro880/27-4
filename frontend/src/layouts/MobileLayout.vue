<template>
  <div class="mobile-container">
    <div class="header">
      <h1>老街风物采集</h1>
    </div>
    
    <div class="content-padding">
      <router-view />
    </div>
    
    <div class="bottom-nav">
      <router-link to="/mobile/collect">
        <span class="icon">📝</span>
        <span>采集</span>
      </router-link>
      <router-link to="/mobile/my">
        <span class="icon">📋</span>
        <span>我的</span>
      </router-link>
      <router-link to="/">
        <span class="icon">🏠</span>
        <span>展示墙</span>
      </router-link>
      <a href="#" @click.prevent="handleLogout">
        <span class="icon">🚪</span>
        <span>退出</span>
      </a>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

const handleLogout = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  router.push('/login')
}
</script>
