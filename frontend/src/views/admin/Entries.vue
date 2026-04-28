<template>
  <div>
    <div class="page-header">
      <h2>风物列表</h2>
      <p>管理所有用户提交的风物信息</p>
    </div>
    
    <div class="filter-bar">
      <select v-model="filters.status" @change="handleFilterChange">
        <option value="">全部状态</option>
        <option value="pending">待审核</option>
        <option value="approved">已通过</option>
        <option value="rejected">已驳回</option>
      </select>
      
      <select v-model="filters.type" @change="handleFilterChange">
        <option value="">全部类型</option>
        <option value="craft">老手艺</option>
        <option value="shop">老店铺</option>
        <option value="building">老建筑</option>
      </select>
      
      <input 
        v-model="filters.userId" 
        type="number" 
        placeholder="用户ID"
        @change="handleFilterChange"
      />
      
      <span style="color: #666; margin-left: auto;">
        共 {{ pagination.total }} 条记录
      </span>
    </div>
    
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="entries.length === 0" class="empty-state">
      <div class="icon">📭</div>
      <h3>暂无数据</h3>
      <p>没有找到匹配条件的风物记录</p>
    </div>
    
    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>名称</th>
            <th>类型</th>
            <th>状态</th>
            <th>评论数</th>
            <th>精选</th>
            <th>提交人</th>
            <th>提交时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <template v-for="entry in entries" :key="entry.id">
            <tr :class="{ 'review-row': expandedRow === entry.id }">
              <td>{{ entry.id }}</td>
              <td>
                <div style="display: flex; align-items: center; gap: 8px;">
                  {{ entry.name }}
                  <span v-if="entry.is_featured" class="featured-badge-small">★</span>
                </div>
              </td>
              <td>
                <span :class="['type-badge', 'type-' + entry.type]">
                  {{ getTypeName(entry.type) }}
                </span>
              </td>
              <td>
                <span :class="['status-badge', 'status-' + entry.status]">
                  {{ getStatusName(entry.status) }}
                </span>
              </td>
              <td>
                <span :style="{ color: entry.comment_count > 0 ? '#667eea' : '#999' }">
                  💬 {{ entry.comment_count || 0 }}
                </span>
              </td>
              <td>
                <span v-if="entry.is_featured" style="color: #d4af37; font-weight: bold;">★ 精选</span>
                <span v-else style="color: #999;">—</span>
              </td>
              <td>{{ entry.author_name }}</td>
              <td>{{ formatDate(entry.created_at) }}</td>
              <td>
                <div style="display: flex; gap: 6px; align-items: center; flex-wrap: wrap;">
                  <button 
                    class="btn btn-secondary" 
                    style="padding: 5px 10px; font-size: 13px;" 
                    @click="goToDetail(entry.id)"
                  >
                    详情
                  </button>
                  
                  <template v-if="entry.status === 'pending'">
                    <button 
                      class="btn btn-success" 
                      style="padding: 5px 10px; font-size: 13px;" 
                      @click="quickApprove(entry.id)"
                    >
                      通过
                    </button>
                    <button 
                      class="btn btn-danger" 
                      style="padding: 5px 10px; font-size: 13px;" 
                      @click="toggleRejectPanel(entry.id)"
                    >
                      驳回
                    </button>
                  </template>
                  
                  <template v-if="entry.status === 'approved'">
                    <button 
                      v-if="!entry.is_featured"
                      class="btn btn-warning" 
                      style="padding: 5px 10px; font-size: 13px;" 
                      @click="toggleFeatured(entry, true)"
                    >
                      设精选
                    </button>
                    <button 
                      v-else
                      class="btn btn-secondary" 
                      style="padding: 5px 10px; font-size: 13px;" 
                      @click="toggleFeatured(entry, false)"
                    >
                      取消精选
                    </button>
                  </template>
                </div>
              </td>
            </tr>
            
            <tr v-if="expandedRow === entry.id" class="review-expand-row">
              <td colspan="9">
                <div class="review-panel">
                  <div style="display: flex; align-items: flex-start; gap: 15px;">
                    <div style="flex: 1;">
                      <label style="display: block; margin-bottom: 8px; font-weight: 500; color: #555;">驳回理由</label>
                      <textarea 
                        v-model="reviewComment"
                        placeholder="请输入驳回理由（可选）"
                        style="width: 100%; min-height: 80px; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; resize: vertical;"
                      ></textarea>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 8px;">
                      <button 
                        class="btn btn-danger" 
                        style="padding: 8px 20px;"
                        @click="confirmReject(entry.id)"
                        :disabled="rejecting"
                      >
                        {{ rejecting ? '提交中...' : '确定驳回' }}
                      </button>
                      <button 
                        class="btn btn-secondary" 
                        style="padding: 8px 20px;"
                        @click="cancelReject"
                      >
                        取消
                      </button>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
          </template>
        </tbody>
      </table>
      
      <div class="pagination">
        <button @click="prevPage" :disabled="page <= 1">上一页</button>
        <span style="padding: 8px 15px;">{{ page }} / {{ totalPages }}</span>
        <button @click="nextPage" :disabled="page >= totalPages">下一页</button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { adminApi } from '../../services/api'

const router = useRouter()
const entries = ref([])
const loading = ref(false)
const page = ref(1)
const limit = 10
const totalPages = ref(1)
const pagination = ref({ total: 0 })
const expandedRow = ref(null)
const reviewComment = ref('')
const rejecting = ref(false)

const filters = ref({
  status: '',
  type: '',
  userId: ''
})

const loadEntries = async () => {
  loading.value = true
  try {
    const params = { page: page.value, limit }
    if (filters.value.status) params.status = filters.value.status
    if (filters.value.type) params.type = filters.value.type
    if (filters.value.userId) params.userId = filters.value.userId
    
    const response = await adminApi.getEntries(params)
    entries.value = response.data.entries
    pagination.value = response.data.pagination
    totalPages.value = response.data.pagination.totalPages
  } catch (err) {
    console.error('加载失败:', err)
  } finally {
    loading.value = false
  }
}

const handleFilterChange = () => {
  page.value = 1
  expandedRow.value = null
  loadEntries()
}

const goToDetail = (id) => {
  router.push(`/admin/entries/${id}`)
}

const quickApprove = async (id) => {
  if (!confirm('确定要通过审核吗？')) return
  
  try {
    await adminApi.review(id, { status: 'approved', review_comment: '' })
    loadEntries()
  } catch (err) {
    alert(err.response?.data?.error || '操作失败')
  }
}

const toggleRejectPanel = (id) => {
  if (expandedRow.value === id) {
    expandedRow.value = null
  } else {
    expandedRow.value = id
    reviewComment.value = ''
  }
}

const cancelReject = () => {
  expandedRow.value = null
  reviewComment.value = ''
}

const confirmReject = async (id) => {
  rejecting.value = true
  try {
    await adminApi.review(id, { 
      status: 'rejected', 
      review_comment: reviewComment.value 
    })
    expandedRow.value = null
    reviewComment.value = ''
    loadEntries()
  } catch (err) {
    alert(err.response?.data?.error || '操作失败')
  } finally {
    rejecting.value = false
  }
}

const toggleFeatured = async (entry, isFeatured) => {
  const action = isFeatured ? '设为本期精选' : '取消精选'
  if (!confirm(`确定要${action}吗？`)) return
  
  try {
    await adminApi.setFeatured(entry.id, isFeatured)
    entry.is_featured = isFeatured ? 1 : 0
    if (isFeatured) {
      alert('已设为本期精选，该风物将在展示墙最前面显示')
    }
  } catch (err) {
    alert(err.response?.data?.error || '操作失败')
  }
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
  if (page.value > 1) page.value--
}

const nextPage = () => {
  if (page.value < totalPages.value) page.value++
}

watch(page, () => {
  loadEntries()
})

onMounted(() => {
  loadEntries()
})
</script>

<style scoped>
.review-row {
  background: #fff8e6;
}

.review-expand-row {
  background: #fffbf0;
}

.review-expand-row td {
  padding: 0;
}

.review-panel {
  padding: 20px;
  border-top: 1px dashed #f5c842;
}

.featured-badge-small {
  background: linear-gradient(135deg, #d4af37, #f4d03f);
  color: #fff;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 11px;
  font-weight: bold;
}
</style>
