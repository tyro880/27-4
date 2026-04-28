<template>
  <div class="container entry-detail">
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="entry">
      <div class="header" style="display: flex; justify-content: space-between; align-items: center; background: transparent; padding: 0; margin-bottom: 20px; box-shadow: none;">
        <button class="btn btn-secondary" @click="goBack" style="padding: 8px 15px;">← 返回</button>
        <span :class="['status-badge', 'status-' + entry.status]">
          {{ getStatusName(entry.status) }}
        </span>
      </div>
      
      <div v-if="entry.photo_base64" class="entry-image">
        <img :src="entry.photo_base64" style="width: 100%; max-height: 300px; object-fit: cover; border-radius: 8px;" />
      </div>
      <div v-else class="entry-image-placeholder">
        {{ getTypeIcon(entry.type) }}
      </div>
      
      <h1 class="entry-title">{{ entry.name }}</h1>
      
      <div class="entry-meta">
        <span :class="['type-badge', 'type-' + entry.type]">
          {{ getTypeName(entry.type) }}
        </span>
        <span v-if="entry.location" class="meta-item">
          📍 {{ entry.location }}
        </span>
      </div>
      
      <div class="entry-section">
        <h4>描述</h4>
        <p>{{ entry.description || '暂无描述' }}</p>
      </div>
      
      <div v-if="entry.latitude && entry.longitude" class="entry-section">
        <h4>坐标</h4>
        <p>纬度: {{ entry.latitude }}, 经度: {{ entry.longitude }}</p>
      </div>
      
      <div class="entry-section">
        <h4>提交时间</h4>
        <p>{{ formatDate(entry.created_at) }}</p>
      </div>
      
      <div v-if="entry.review_comment" class="review-section">
        <h4>审核意见</h4>
        <p>{{ entry.review_comment }}</p>
      </div>
      
      <div v-if="entry.status === 'pending'" style="margin-top: 20px;">
        <button class="btn btn-danger" style="width: 100%;" @click="handleDelete">
          删除此风物
        </button>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <div class="icon">❓</div>
      <h3>记录不存在</h3>
      <p>无法找到此风物记录</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { entryApi } from '../../services/api'

const router = useRouter()
const route = useRoute()
const entry = ref(null)
const loading = ref(true)

const loadEntry = async () => {
  loading.value = true
  try {
    const response = await entryApi.getById(route.params.id)
    entry.value = response.data
  } catch (err) {
    console.error('加载失败:', err)
    entry.value = null
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const getTypeIcon = (type) => {
  const icons = { craft: '🎨', shop: '🏪', building: '🏛️' }
  return icons[type] || '📌'
}

const getTypeName = (type) => {
  const names = { craft: '老手艺', shop: '老店铺', building: '老建筑' }
  return names[type] || type
}

const getStatusName = (status) => {
  const names = { pending: '待审核', approved: '已通过', rejected: '已驳回' }
  return names[status] || status
}

const formatDate = (date) => {
  return new Date(date).toLocaleString('zh-CN')
}

const handleDelete = async () => {
  if (confirm('确定要删除这条记录吗？')) {
    try {
      await entryApi.delete(route.params.id)
      router.push('/mobile/my')
    } catch (err) {
      alert(err.response?.data?.error || '删除失败')
    }
  }
}

onMounted(() => {
  loadEntry()
})
</script>
