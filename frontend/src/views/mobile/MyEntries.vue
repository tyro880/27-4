<template>
  <div class="container">
    <h2 style="margin-bottom: 20px; font-size: 1.3rem;">我的风物</h2>
    
    <div class="tab-buttons">
      <button 
        :class="{ active: filterStatus === '' }"
        @click="filterStatus = ''"
      >
        全部
      </button>
      <button 
        :class="{ active: filterStatus === 'pending' }"
        @click="filterStatus = 'pending'"
      >
        待审核
      </button>
      <button 
        :class="{ active: filterStatus === 'approved' }"
        @click="filterStatus = 'approved'"
      >
        已通过
      </button>
      <button 
        :class="{ active: filterStatus === 'rejected' }"
        @click="filterStatus = 'rejected'"
      >
        已驳回
      </button>
    </div>
    
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="entries.length === 0" class="empty-state">
      <div class="icon">📭</div>
      <h3>暂无风物记录</h3>
      <p>点击下方"采集"开始记录老街风物</p>
    </div>
    
    <div v-else>
      <div 
        v-for="entry in entries" 
        :key="entry.id"
        class="card"
        style="cursor: pointer;"
        @click="goToDetail(entry.id)"
      >
        <div style="display: flex; gap: 15px;">
          <div 
            v-if="entry.photo_base64" 
            :src="entry.photo_base64" 
            style="width: 80px; height: 80px; border-radius: 8px; object-fit: cover; flex-shrink: 0; background: #f5f5f5;"
          >
            <img :src="entry.photo_base64" style="width: 80px; height: 80px; border-radius: 8px; object-fit: cover;" />
          </div>
          <div v-else style="width: 80px; height: 80px; border-radius: 8px; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); display: flex; align-items: center; justify-content: center; color: white; font-size: 32px; flex-shrink: 0;">
            {{ getTypeIcon(entry.type) }}
          </div>
          
          <div style="flex: 1; min-width: 0;">
            <h3 style="font-size: 1.1rem; margin-bottom: 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
              {{ entry.name }}
            </h3>
            <span :class="['type-badge', 'type-' + entry.type]">
              {{ getTypeName(entry.type) }}
            </span>
            <span :class="['status-badge', 'status-' + entry.status]" style="margin-left: 10px;">
              {{ getStatusName(entry.status) }}
            </span>
            <p style="font-size: 0.9rem; color: #666; margin-top: 8px;">
              {{ entry.location || '未填写位置' }}
            </p>
            <p style="font-size: 0.85rem; color: #999; margin-top: 5px;">
              {{ formatDate(entry.created_at) }}
            </p>
          </div>
        </div>
        
        <div v-if="entry.status === 'rejected' && entry.review_comment" class="review-section" style="margin-top: 15px;">
          <p style="color: #721c24; font-size: 0.9rem;">驳回原因：{{ entry.review_comment }}</p>
        </div>
      </div>
      
      <div class="pagination">
        <button @click="prevPage" :disabled="page <= 1">上一页</button>
        <span style="padding: 8px 15px;">{{ page }} / {{ totalPages }}</span>
        <button @click="nextPage" :disabled="page >= totalPages">下一页</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { entryApi } from '../../services/api'

const router = useRouter()
const entries = ref([])
const loading = ref(false)
const filterStatus = ref('')
const page = ref(1)
const limit = 10
const totalPages = ref(1)

const loadEntries = async () => {
  loading.value = true
  try {
    const params = { page: page.value, limit }
    if (filterStatus.value) {
      params.status = filterStatus.value
    }
    const response = await entryApi.getMyList(params)
    entries.value = response.data.entries
    totalPages.value = response.data.pagination.totalPages
  } catch (err) {
    console.error('加载失败:', err)
  } finally {
    loading.value = false
  }
}

const goToDetail = (id) => {
  router.push(`/mobile/my/${id}`)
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
  return new Date(date).toLocaleDateString('zh-CN')
}

const prevPage = () => {
  if (page.value > 1) {
    page.value--
  }
}

const nextPage = () => {
  if (page.value < totalPages.value) {
    page.value++
  }
}

watch(filterStatus, () => {
  page.value = 1
  loadEntries()
})

watch(page, () => {
  loadEntries()
})

onMounted(() => {
  loadEntries()
})
</script>
