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
            <th>提交人</th>
            <th>提交时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="entry in entries" :key="entry.id">
            <td>{{ entry.id }}</td>
            <td>{{ entry.name }}</td>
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
            <td>{{ entry.author_name }}</td>
            <td>{{ formatDate(entry.created_at) }}</td>
            <td>
              <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 14px;" @click="goToDetail(entry.id)">
                查看详情
              </button>
            </td>
          </tr>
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
  loadEntries()
}

const goToDetail = (id) => {
  router.push(`/admin/entries/${id}`)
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
