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
                :fill="getEntryColor(entry.type)"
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
                {{ index + 1 }}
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
          @click="showEntryDetail(entry)"
        >
          <img 
            v-if="entry.photo_base64" 
            :src="entry.photo_base64" 
            class="showcase-image"
          />
          <div v-else class="showcase-image-placeholder">
            {{ getTypeIcon(entry.type) }}
          </div>
          
          <div class="showcase-content">
            <h3 class="showcase-title">{{ entry.name }}</h3>
            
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
        <div class="modal-content">
          <div class="modal-header">
            <h3>{{ selectedEntry.name }}</h3>
            <button class="close-btn" @click="selectedEntry = null">×</button>
          </div>
          <div class="modal-body">
            <img 
              v-if="selectedEntry.photo_base64" 
              :src="selectedEntry.photo_base64" 
              style="width: 100%; max-height: 300px; object-fit: contain; border-radius: 8px; margin-bottom: 15px; background: #f5f5f5;"
            />
            
            <div style="display: flex; gap: 10px; margin-bottom: 15px;">
              <span :class="['type-badge', 'type-' + selectedEntry.type]">
                {{ getTypeName(selectedEntry.type) }}
              </span>
              <span v-if="selectedEntry.location">📍 {{ selectedEntry.location }}</span>
            </div>
            
            <div class="entry-section" style="margin: 0;">
              <h4 style="font-size: 14px; margin-bottom: 8px;">描述</h4>
              <p style="color: #666; line-height: 1.6;">{{ selectedEntry.description || '暂无描述' }}</p>
            </div>
            
            <div v-if="selectedEntry.latitude && selectedEntry.longitude" style="margin-top: 15px; padding: 10px; background: #f5f5f5; border-radius: 6px; font-size: 14px;">
              🗺️ 坐标: {{ selectedEntry.latitude }}, {{ selectedEntry.longitude }}
            </div>
          </div>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { statsApi } from '../services/api'

const router = useRouter()
const entries = ref([])
const stats = ref({})
const loading = ref(true)
const viewMode = ref('grid')
const selectedEntry = ref(null)
const tooltipPos = ref({ x: 0, y: 0 })

const mapEntries = computed(() => {
  return entries.value.filter(e => e.latitude && e.longitude)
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

const showEntryDetail = (entry) => {
  selectedEntry.value = entry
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
</style>
