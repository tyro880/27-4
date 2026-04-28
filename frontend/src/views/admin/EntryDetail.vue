<template>
  <div>
    <div class="page-header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <div>
          <h2>风物详情</h2>
          <p>审核风物信息</p>
        </div>
        <button class="btn btn-secondary" @click="goBack">← 返回列表</button>
      </div>
    </div>
    
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="entry" class="card entry-detail">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 20px;">
        <div>
          <h1 style="font-size: 1.8rem; margin-bottom: 10px;">{{ entry.name }}</h1>
          <div style="display: flex; gap: 10px; align-items: center;">
            <span :class="['type-badge', 'type-' + entry.type]">
              {{ getTypeName(entry.type) }}
            </span>
            <span :class="['status-badge', 'status-' + entry.status]">
              {{ getStatusName(entry.status) }}
            </span>
          </div>
        </div>
        <div style="text-align: right; color: #666; font-size: 14px;">
          <p>ID: {{ entry.id }}</p>
          <p>提交人: {{ entry.author_name }}</p>
        </div>
      </div>
      
      <div v-if="entry.photo_base64" class="entry-image">
        <img :src="entry.photo_base64" style="width: 100%; max-height: 400px; object-fit: contain; border-radius: 8px; background: #f5f5f5;" />
      </div>
      
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 20px; margin-bottom: 20px;">
        <div class="entry-section" style="margin: 0;">
          <h4>📍 位置</h4>
          <p>{{ entry.location || '未填写' }}</p>
        </div>
        
        <div class="entry-section" style="margin: 0;">
          <h4>🗺️ 坐标</h4>
          <p v-if="entry.latitude && entry.longitude">
            {{ entry.latitude }}, {{ entry.longitude }}
          </p>
          <p v-else>未填写</p>
        </div>
        
        <div class="entry-section" style="margin: 0;">
          <h4>📅 提交时间</h4>
          <p>{{ formatDate(entry.created_at) }}</p>
        </div>
        
        <div v-if="entry.reviewed_at" class="entry-section" style="margin: 0;">
          <h4>✅ 审核时间</h4>
          <p>{{ formatDate(entry.reviewed_at) }}</p>
        </div>
      </div>
      
      <div class="entry-section">
        <h4>📝 描述</h4>
        <p style="line-height: 1.8;">{{ entry.description || '暂无描述' }}</p>
      </div>
      
      <div v-if="entry.review_comment" class="review-section">
        <h4>💬 审核意见</h4>
        <p>{{ entry.review_comment }}</p>
      </div>
      
      <div v-if="entry.status === 'pending'" class="review-section" style="margin-top: 30px;">
        <h4>审核操作</h4>
        <textarea 
          v-model="reviewComment" 
          placeholder="如有意见请填写（可选）"
          style="width: 100%; min-height: 100px; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; resize: vertical; margin-bottom: 15px;"
        ></textarea>
        
        <div class="review-actions">
          <button class="btn btn-success" @click="handleApprove">
            ✓ 通过
          </button>
          <button class="btn btn-danger" @click="handleReject">
            ✗ 驳回
          </button>
        </div>
      </div>
    </div>
    
    <div v-else class="empty-state">
      <div class="icon">❓</div>
      <h3>记录不存在</h3>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { adminApi } from '../../services/api'

const router = useRouter()
const route = useRoute()
const entry = ref(null)
const loading = ref(true)
const reviewComment = ref('')

const loadEntry = async () => {
  loading.value = true
  try {
    const response = await adminApi.getEntries({ id: route.params.id })
    if (response.data.entries && response.data.entries.length > 0) {
      entry.value = response.data.entries[0]
    } else {
      entry.value = null
    }
  } catch (err) {
    console.error('加载失败:', err)
    entry.value = null
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.push('/admin/entries')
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

const handleApprove = async () => {
  try {
    await adminApi.review(route.params.id, {
      status: 'approved',
      review_comment: reviewComment.value
    })
    alert('已通过审核')
    loadEntry()
  } catch (err) {
    alert(err.response?.data?.error || '操作失败')
  }
}

const handleReject = async () => {
  if (!reviewComment.value) {
    if (!confirm('驳回时建议填写意见，确定要继续吗？')) {
      return
    }
  }
  
  try {
    await adminApi.review(route.params.id, {
      status: 'rejected',
      review_comment: reviewComment.value
    })
    alert('已驳回')
    loadEntry()
  } catch (err) {
    alert(err.response?.data?.error || '操作失败')
  }
}

onMounted(() => {
  loadEntry()
})
</script>
