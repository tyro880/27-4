<template>
  <div class="container">
    <div class="header">
      <div style="display: flex; justify-content: space-between; align-items: center;">
        <h1>🏛️ 老街风物展示墙</h1>
        <div style="display: flex; gap: 10px;">
          <button 
            class="btn btn-secondary" 
            style="padding: 8px 16px; background: rgba(255,255,255,0.2); color: white; border: 1px solid rgba(255,255,255,0.3);"
            @click="goToLogin"
          >
            登录
          </button>
        </div>
      </div>
    </div>
    
    <div v-if="loading" class="loading">加载中...</div>
    
    <template v-else>
      <div class="page-header" style="margin-top: 20px;">
        <div style="display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 15px;">
          <div>
            <h2 style="margin-bottom: 5px;">已收录风物</h2>
            <p style="color: #666; font-size: 14px;">
              共 {{ stats.total }} 个风物，其中老手艺 {{ stats.byType?.craft || 0 }} 个、老店铺 {{ stats.byType?.shop || 0 }} 个、老建筑 {{ stats.byType?.building || 0 }} 个
            </p>
          </div>
          
          <div class="tab-buttons" style="margin: 0;">
            <button :class="{ active: viewMode === 'grid' }" @click="viewMode = 'grid'">📱 列表</button>
            <button :class="{ active: viewMode === 'map' }" @click="viewMode = 'map'">🗺️ 地图</button>
          </div>
        </div>
      </div>
      
      <div v-if="viewMode === 'map'" class="card" style="margin-bottom: 20px;">
        <div class="map-legend">
          <div class="legend-item">
            <div class="legend-color craft"></div>
            <span class="legend-label">老手艺</span>
          </div>
          <div class="legend-item">
            <div class="legend-color shop"></div>
            <span class="legend-label">老店铺</span>
          </div>
          <div class="legend-item">
            <div class="legend-color building"></div>
            <span class="legend-label">老建筑</span>
          </div>
        </div>
        
        <div class="map-container">
          <svg 
            v-if="mapEntries.length > 0 || entries.length > 0"
            viewBox="0 0 800 500" 
            style="width: 100%; height: 100%;"
          >
            <defs>
              <linearGradient id="roadGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style="stop-color:#f5f0e6;stop-opacity:1" />
                <stop offset="100%" style="stop-color:#e8e0d0;stop-opacity:1" />
              </linearGradient>
              <pattern id="brickPattern" width="40" height="20" patternUnits="userSpaceOnUse">
                <rect width="40" height="20" fill="#d4c4b0"/>
                <rect width="20" height="10" fill="#c4b4a0"/>
                <rect x="20" y="10" width="20" height="10" fill="#c4b4a0"/>
              </pattern>
            </defs>
            
            <rect width="800" height="500" fill="#f5f0e6"/>
            
            <rect x="180" y="0" width="40" height="500" fill="#d4c8b8" stroke="#b8a898" stroke-width="1"/>
            <rect x="380" y="0" width="40" height="500" fill="#d4c8b8" stroke="#b8a898" stroke-width="1"/>
            <rect x="580" y="0" width="40" height="500" fill="#d4c8b8" stroke="#b8a898" stroke-width="1"/>
            
            <rect x="0" y="140" width="800" height="30" fill="#d4c8b8" stroke="#b8a898" stroke-width="1"/>
            <rect x="0" y="330" width="800" height="30" fill="#d4c8b8" stroke="#b8a898" stroke-width="1"/>
            
            <rect x="0" y="0" width="180" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="90" y="80" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">北闸街区</text>
            
            <rect x="220" y="0" width="160" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="300" y="80" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">中市街区</text>
            
            <rect x="420" y="0" width="160" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="500" y="80" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">南大街</text>
            
            <rect x="620" y="0" width="180" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="710" y="80" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">会馆浜</text>
            
            <rect x="0" y="170" width="180" height="160" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="90" y="255" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">西瀛里</text>
            
            <rect x="220" y="170" width="160" height="160" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="300" y="255" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">双桂坊</text>
            
            <rect x="420" y="170" width="160" height="160" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="500" y="255" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">青果巷</text>
            
            <rect x="620" y="170" width="180" height="160" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="710" y="255" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">前后北岸</text>
            
            <rect x="0" y="360" width="180" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="90" y="440" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">西仓街</text>
            
            <rect x="220" y="360" width="160" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="300" y="440" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">篦箕巷</text>
            
            <rect x="420" y="360" width="160" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="500" y="440" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">运河五号</text>
            
            <rect x="620" y="360" width="180" height="140" rx="8" fill="url(#brickPattern)" stroke="#8b7355" stroke-width="2"/>
            <text x="710" y="440" text-anchor="middle" fill="#5c4a3a" font-size="14" font-weight="bold">三堡街</text>
            
            <g v-for="(entry, index) in entries" :key="entry.id">
              <circle 
                :cx="getEntryPosition(entry).x"
                :cy="getEntryPosition(entry).y"
                :r="20"
                :fill="entry.is_featured ? '#d4af37' : getEntryColor(entry.type)"
                stroke="white"
                stroke-width="3"
                :class="'map-point-svg clickable'"
                @click="selectEntry(entry)"
              />
              <text 
                :x="getEntryPosition(entry).x"
                :y="getEntryPosition(entry).y + 5"
                text-anchor="middle"
                fill="white"
                font-size="14"
                font-weight="bold"
                class="clickable"
                @click="selectEntry(entry)"
              >
                {{ entry.is_featured ? '★' : index + 1 }}
              </text>
              <text 
                :x="getEntryPosition(entry).x"
                :y="getEntryPosition(entry).y - 28"
                text-anchor="middle"
                fill="#333"
                font-size="11"
                font-weight="500"
              >
                {{ entry.name.length > 8 ? entry.name.substring(0, 8) + '...' : entry.name }}
              </text>
            </g>
            
            <g v-if="selectedEntry">
              <rect 
                :x="tooltipPos.x"
                :y="tooltipPos.y - 80"
                width="200"
                height="80"
                rx="8"
                fill="white"
                stroke="#ddd"
                stroke-width="1"
              />
              <text 
                :x="tooltipPos.x + 100"
                :y="tooltipPos.y - 55"
                text-anchor="middle"
                fill="#333"
                font-size="14"
                font-weight="bold"
              >
                {{ selectedEntry.name }}
              </text>
              <text 
                :x="tooltipPos.x + 100"
                :y="tooltipPos.y - 35"
                text-anchor="middle"
                :fill="getEntryColor(selectedEntry.type)"
                font-size="12"
              >
                {{ getTypeName(selectedEntry.type) }}
              </text>
              <text 
                v-if="selectedEntry.location"
                :x="tooltipPos.x + 100"
                :y="tooltipPos.y - 15"
                text-anchor="middle"
                fill="#666"
                font-size="11"
              >
                📍 {{ selectedEntry.location.length > 15 ? selectedEntry.location.substring(0, 15) + '...' : selectedEntry.location }}
              </text>
            </g>
          </svg>
          
          <div v-else class="map-placeholder">
            暂无风物数据
          </div>
        </div>
        
        <div v-if="entries.length > 0" style="margin-top: 15px; padding: 10px; background: #f9f9f9; border-radius: 6px; font-size: 13px; color: #666;">
          💡 提示：点击地图上的圆点可查看风物详情，点位根据名称首字自动分布在老街街区示意图上
        </div>
      </div>
      
      <div v-if="viewMode === 'grid'" class="showcase-grid">
        <div 
          v-for="entry in entries" 
          :key="entry.id"
          class="showcase-card"
          :class="{ 'featured-card': entry.is_featured }"
          @click="showEntryDetail(entry)"
        >
          <div v-if="entry.is_featured" class="featured-badge">
            ★ 精选
          </div>
          <img 
            v-if="entry.photo_base64" 
            :src="entry.photo_base64" 
            class="showcase-image"
          />
          <div v-else class="showcase-image-placeholder">
            {{ getTypeIcon(entry.type) }}
          </div>
          
          <div class="showcase-content">
            <div style="display: flex; justify-content: space-between; align-items: center;">
              <h3 class="showcase-title">{{ entry.name }}</h3>
              <span v-if="entry.comment_count > 0" class="comment-count-badge">
                💬 {{ entry.comment_count }}
              </span>
            </div>
            
            <div class="showcase-meta">
              <span :class="['type-badge', 'type-' + entry.type]">
                {{ getTypeName(entry.type) }}
              </span>
              <span v-if="entry.location">📍 {{ entry.location }}</span>
            </div>
            
            <p class="showcase-desc">{{ entry.description || '暂无描述' }}</p>
          </div>
        </div>
      </div>
      
      <div v-if="entries.length === 0" class="empty-state">
        <div class="icon">🏛️</div>
        <h3>暂无风物</h3>
        <p>还没有通过审核的风物信息</p>
      </div>
      
      <div v-if="selectedEntry && viewMode === 'grid'" class="detail-modal" @click.self="selectedEntry = null">
        <div class="modal-content" style="max-width: 700px;">
          <div class="modal-header">
            <div style="display: flex; align-items: center; gap: 10px;">
              <h3>{{ selectedEntry.name }}</h3>
              <span v-if="selectedEntry.is_featured" class="featured-badge-small">★ 精选</span>
            </div>
            <button class="close-btn" @click="selectedEntry = null">×</button>
          </div>
          <div class="modal-body" style="max-height: 70vh; overflow-y: auto;">
            <img 
              v-if="selectedEntry.photo_base64" 
              :src="selectedEntry.photo_base64" 
              style="width: 100%; max-height: 300px; object-fit: contain; border-radius: 8px; margin-bottom: 15px; background: #f5f5f5;"
            />
            
            <div style="display: flex; gap: 10px; margin-bottom: 15px; flex-wrap: wrap;">
              <span :class="['type-badge', 'type-' + selectedEntry.type]">
                {{ getTypeName(selectedEntry.type) }}
              </span>
              <span v-if="selectedEntry.location">📍 {{ selectedEntry.location }}</span>
              <span>👤 {{ selectedEntry.author_name || '未知' }}</span>
              <span>💬 {{ selectedEntry.comment_count || 0 }} 条评论</span>
            </div>
            
            <div class="entry-section" style="margin: 0 0 20px 0;">
              <h4 style="font-size: 14px; margin-bottom: 8px;">描述</h4>
              <p style="color: #666; line-height: 1.6;">{{ selectedEntry.description || '暂无描述' }}</p>
            </div>
            
            <div v-if="selectedEntry.latitude && selectedEntry.longitude" style="margin-top: 15px; padding: 10px; background: #f5f5f5; border-radius: 6px; font-size: 14px;">
              🗺️ 坐标: {{ selectedEntry.latitude }}, {{ selectedEntry.longitude }}
            </div>
            
            <div class="comments-section" style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #eee;">
              <h4 style="font-size: 16px; margin-bottom: 15px; display: flex; align-items: center; gap: 8px;">
                💬 评论 ({{ comments.length }})
              </h4>
              
              <div class="comment-form" style="background: #f9f9f9; padding: 15px; border-radius: 8px; margin-bottom: 20px;">
                <div style="display: flex; gap: 10px; margin-bottom: 10px;">
                  <input 
                    v-model="newComment.nickname"
                    type="text" 
                    placeholder="您的昵称（最多20字）"
                    style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px;"
                    maxlength="20"
                  />
                </div>
                <div style="display: flex; gap: 10px; align-items: flex-end;">
                  <textarea 
                    v-model="newComment.content"
                    placeholder="写下您的评论...（最多500字）"
                    style="flex: 1; padding: 10px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px; min-height: 60px; resize: vertical;"
                    maxlength="500"
                    @keyup.enter.ctrl="submitComment"
                  ></textarea>
                  <button 
                    class="btn btn-primary"
                    @click="submitComment"
                    :disabled="submittingComment"
                    style="padding: 10px 20px;"
                  >
                    {{ submittingComment ? '提交中...' : '提交' }}
                  </button>
                </div>
                <p style="font-size: 12px; color: #888; margin-top: 8px;">💡 按 Ctrl+Enter 快速提交评论</p>
              </div>
              
              <div v-if="commentsLoading" style="text-align: center; padding: 20px; color: #888;">
                加载评论中...
              </div>
              
              <div v-else-if="comments.length === 0" class="empty-comments">
                <p style="color: #888; text-align: center; padding: 20px;">暂无评论，快来抢沙发吧！</p>
              </div>
              
              <div v-else class="comments-list">
                <div 
                  v-for="comment in displayComments" 
                  :key="comment.id" 
                  class="comment-item"
                >
                  <div class="comment-header">
                    <span class="comment-nickname">{{ comment.nickname }}</span>
                    <span class="comment-time">{{ formatCommentTime(comment.created_at) }}</span>
                  </div>
                  <p class="comment-content">{{ comment.content }}</p>
                </div>
                <div 
                  v-if="hiddenCommentsCount > 0" 
                  class="more-comments-hint"
                >
                  还有 {{ hiddenCommentsCount }} 条评论
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { statsApi, commentsApi } from '../services/api'

const router = useRouter()
const entries = ref([])
const stats = ref({})
const loading = ref(true)
const viewMode = ref('grid')
const selectedEntry = ref(null)
const tooltipPos = ref({ x: 0, y: 0 })

const comments = ref([])
const commentsLoading = ref(false)
const newComment = ref({
  nickname: '',
  content: ''
})
const submittingComment = ref(false)

const mapEntries = computed(() => {
  return entries.value.filter(e => e.latitude && e.longitude)
})

const displayComments = computed(() => {
  return comments.value.slice(0, 20)
})

const hiddenCommentsCount = computed(() => {
  return Math.max(0, comments.value.length - 20)
})

const blockPositions = [
  { name: '北', x: 90, y: 70 },
  { name: '中', x: 300, y: 70 },
  { name: '南', x: 500, y: 70 },
  { name: '会', x: 710, y: 70 },
  { name: '西', x: 90, y: 250 },
  { name: '双', x: 300, y: 250 },
  { name: '青', x: 500, y: 250 },
  { name: '前', x: 710, y: 250 },
  { name: '仓', x: 90, y: 430 },
  { name: '篦', x: 300, y: 430 },
  { name: '运', x: 500, y: 430 },
  { name: '三', x: 710, y: 430 },
]

const pseudoRandom = (seed) => {
  const x = Math.sin(seed * 12345.6789) * 10000
  return x - Math.floor(x)
}

const getEntryPosition = (entry) => {
  const nameChar = entry.name.charAt(0)
  const hash = nameChar.charCodeAt(0) % 12
  const basePos = blockPositions[hash]
  
  const offsetX = (entry.id % 3 - 1) * 25 + (pseudoRandom(entry.id) - 0.5) * 10
  const offsetY = ((entry.id + 1) % 3 - 1) * 20 + (pseudoRandom(entry.id * 2) - 0.5) * 10
  
  return {
    x: basePos.x + offsetX,
    y: basePos.y + offsetY
  }
}

const getEntryColor = (type) => {
  const colors = {
    craft: '#f45c43',
    shop: '#38ef7d',
    building: '#667eea'
  }
  return colors[type] || '#666'
}

const selectEntry = (entry) => {
  if (selectedEntry.value && selectedEntry.value.id === entry.id) {
    selectedEntry.value = null
  } else {
    selectedEntry.value = entry
    const pos = getEntryPosition(entry)
    tooltipPos.value = pos
  }
}

const loadComments = async (entryId) => {
  commentsLoading.value = true
  try {
    const response = await commentsApi.getByEntry(entryId)
    comments.value = response.data
  } catch (err) {
    console.error('加载评论失败:', err)
  } finally {
    commentsLoading.value = false
  }
}

const showEntryDetail = (entry) => {
  selectedEntry.value = entry
  newComment.value = { nickname: '', content: '' }
  loadComments(entry.id)
}

watch(selectedEntry, (newVal) => {
  if (newVal) {
    loadComments(newVal.id)
  } else {
    comments.value = []
  }
})

const submitComment = async () => {
  if (!newComment.value.nickname.trim()) {
    alert('请输入您的昵称')
    return
  }
  if (!newComment.value.content.trim()) {
    alert('请输入评论内容')
    return
  }
  
  submittingComment.value = true
  try {
    await commentsApi.submit(selectedEntry.value.id, {
      nickname: newComment.value.nickname.trim(),
      content: newComment.value.content.trim()
    })
    
    newComment.value.content = ''
    await loadComments(selectedEntry.value.id)
    
    if (entries.value) {
      const entry = entries.value.find(e => e.id === selectedEntry.value.id)
      if (entry) {
        entry.comment_count = (entry.comment_count || 0) + 1
      }
    }
  } catch (err) {
    alert(err.response?.data?.error || '提交评论失败')
  } finally {
    submittingComment.value = false
  }
}

const formatCommentTime = (dateStr) => {
  const date = new Date(dateStr)
  const now = new Date()
  const diff = now - date
  
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour
  
  if (diff < minute) {
    return '刚刚'
  } else if (diff < hour) {
    return `${Math.floor(diff / minute)}分钟前`
  } else if (diff < day) {
    return `${Math.floor(diff / hour)}小时前`
  } else if (diff < 7 * day) {
    return `${Math.floor(diff / day)}天前`
  } else {
    return date.toLocaleDateString('zh-CN')
  }
}

const goToLogin = () => {
  router.push('/login')
}

const getTypeIcon = (type) => {
  const icons = { craft: '🎨', shop: '🏪', building: '🏛️' }
  return icons[type] || '📌'
}

const getTypeName = (type) => {
  const names = { craft: '老手艺', shop: '老店铺', building: '老建筑' }
  return names[type] || type
}

const loadData = async () => {
  loading.value = true
  try {
    const response = await statsApi.getPublic()
    entries.value = response.data.entries
    stats.value = response.data.stats
  } catch (err) {
    console.error('加载数据失败:', err)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.clickable {
  cursor: pointer;
}

.map-point-svg {
  transition: r 0.2s;
}

.map-point-svg:hover {
  r: 24;
}

.featured-card {
  position: relative;
  border: 2px solid #d4af37 !important;
  box-shadow: 0 4px 15px rgba(212, 175, 55, 0.3);
}

.featured-badge {
  position: absolute;
  top: 10px;
  right: 10px;
  background: linear-gradient(135deg, #d4af37, #f4d03f);
  color: #fff;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: bold;
  z-index: 10;
  box-shadow: 0 2px 8px rgba(212, 175, 55, 0.4);
}

.featured-badge-small {
  background: linear-gradient(135deg, #d4af37, #f4d03f);
  color: #fff;
  padding: 2px 10px;
  border-radius: 15px;
  font-size: 12px;
  font-weight: bold;
}

.comment-count-badge {
  background: #667eea;
  color: white;
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
}

.comments-section {
  background: #fafafa;
  border-radius: 8px;
  padding: 15px;
}

.comment-item {
  background: white;
  padding: 12px;
  border-radius: 8px;
  margin-bottom: 10px;
  border-left: 3px solid #667eea;
}

.comment-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.comment-nickname {
  font-weight: bold;
  color: #333;
}

.comment-time {
  font-size: 12px;
  color: #999;
}

.comment-content {
  margin: 0;
  color: #555;
  line-height: 1.6;
  font-size: 14px;
}

.empty-comments {
  text-align: center;
  padding: 20px;
}

.more-comments-hint {
  text-align: center;
  padding: 15px;
  color: #888;
  font-size: 13px;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 8px;
  margin-top: 10px;
}
</style>
