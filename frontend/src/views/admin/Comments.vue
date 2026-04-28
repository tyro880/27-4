<template>
  <div>
    <div class="page-header">
      <h2>评论管理</h2>
      <p>管理所有用户提交的评论</p>
    </div>
    
    <div class="filter-bar">
      <input 
        v-model="searchKeyword" 
        type="text" 
        placeholder="按风物名称搜索..."
        style="max-width: 250px;"
        @keyup.enter="handleSearch"
      />
      <button class="btn btn-primary" @click="handleSearch" style="padding: 8px 16px;">
        🔍 搜索
      </button>
      <button class="btn btn-secondary" @click="clearSearch" style="padding: 8px 16px;">
        重置
      </button>
      <span style="color: #666; margin-left: auto;">
        共 {{ pagination.total }} 条评论
      </span>
    </div>
    
    <div v-if="loading" class="loading">加载中...</div>
    
    <div v-else-if="comments.length === 0" class="empty-state">
      <div class="icon">💬</div>
      <h3>暂无评论</h3>
      <p>
        <template v-if="searchKeyword">
          没有找到匹配的评论
        </template>
        <template v-else>
          还没有用户提交评论
        </template>
      </p>
    </div>
    
    <div v-else class="table-container">
      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>风物名称</th>
            <th>风物类型</th>
            <th>评论者</th>
            <th>评论内容</th>
            <th>评论时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="comment in comments" :key="comment.id">
            <td>{{ comment.id }}</td>
            <td>
              <span style="font-weight: 500;">{{ comment.entry_name || '未知风物' }}</span>
            </td>
            <td>
              <span :class="['type-badge', 'type-' + comment.entry_type]">
                {{ getTypeName(comment.entry_type) }}
              </span>
            </td>
            <td>
              <span style="color: #667eea; font-weight: 500;">{{ comment.nickname }}</span>
            </td>
            <td style="max-width: 300px;">
              <div style="display: flex; align-items: flex-start; gap: 8px;">
                <span 
                  v-if="!expandedComments.includes(comment.id)"
                  style="color: #555; line-height: 1.5; cursor: pointer;"
                  @click="toggleExpand(comment.id)"
                >
                  {{ comment.content.length > 60 ? comment.content.substring(0, 60) + '...' : comment.content }}
                </span>
                <div v-else style="color: #555; line-height: 1.6; white-space: pre-wrap;">
                  {{ comment.content }}
                  <span 
                    style="color: #667eea; font-size: 12px; cursor: pointer; margin-left: 8px;"
                    @click="toggleExpand(comment.id)"
                  >[收起]</span>
                </div>
                <span 
                  v-if="comment.content.length > 60 && !expandedComments.includes(comment.id)"
                  style="color: #667eea; font-size: 12px; cursor: pointer; white-space: nowrap;"
                  @click="toggleExpand(comment.id)"
                >[展开]</span>
              </div>
            </td>
            <td>{{ formatDate(comment.created_at) }}</td>
            <td>
              <button 
                class="btn btn-danger" 
                style="padding: 5px 10px; font-size: 13px;" 
                @click="deleteComment(comment)"
              >
                删除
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
import { commentsApi } from '../../services/api'

const comments = ref([])
const loading = ref(false)
const page = ref(1)
const limit = 10
const totalPages = ref(1)
const pagination = ref({ total: 0 })
const searchKeyword = ref('')
const expandedComments = ref([])

const loadComments = async () => {
  loading.value = true
  try {
    const params = { page: page.value, limit }
    if (searchKeyword.value.trim()) {
      params.entryName = searchKeyword.value.trim()
    }
    
    const response = await commentsApi.getAll(params)
    comments.value = response.data.comments
    pagination.value = response.data.pagination
    totalPages.value = response.data.pagination.totalPages
  } catch (err) {
    console.error('加载失败:', err)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
  loadComments()
}

const clearSearch = () => {
  searchKeyword.value = ''
  page.value = 1
  loadComments()
}

const toggleExpand = (id) => {
  const index = expandedComments.value.indexOf(id)
  if (index > -1) {
    expandedComments.value.splice(index, 1)
  } else {
    expandedComments.value.push(id)
  }
}

const deleteComment = async (comment) => {
  if (!confirm(`确定要删除 "${comment.nickname}" 的这条评论吗？\n\n"${comment.content.length > 50 ? comment.content.substring(0, 50) + '...' : comment.content}"`)) {
    return
  }
  
  try {
    await commentsApi.delete(comment.id)
    loadComments()
  } catch (err) {
    alert(err.response?.data?.error || '删除失败')
  }
}

const getTypeName = (type) => {
  const names = { craft: '老手艺', shop: '老店铺', building: '老建筑' }
  return names[type] || type
}

const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const prevPage = () => {
  if (page.value > 1) page.value--
}

const nextPage = () => {
  if (page.value < totalPages.value) page.value++
}

watch(page, () => {
  loadComments()
})

onMounted(() => {
  loadComments()
})
</script>
