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
          <div class="map-placeholder" v-if="mapEntries.length === 0">
            暂无带坐标的风物数据
          </div>
          <div v-else class="map-points" ref="mapContainer">
            <div 
              v-for="(entry, index) in mapEntries" 
              :key="entry.id"
              class="map-point"
              :class="entry.type"
              :style="getMapPointStyle(entry)"
              @click="selectEntry(entry)"
            >
              {{ index + 1 }}
            </div>
            
            <div 
              v-if="selectedEntry" 
              class="map-tooltip"
              :style="tooltipStyle"
            >
              <div class="tooltip-name">{{ selectedEntry.name }}</div>
              <div class="tooltip-type">{{ getTypeName(selectedEntry.type) }}</div>
              <div v-if="selectedEntry.location" style="font-size: 12px; color: #666; margin-top: 5px;">
                📍 {{ selectedEntry.location }}
              </div>
            </div>
          </div>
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
const mapContainer = ref(null)
const tooltipStyle = ref({})

const mapEntries = computed(() => {
  return entries.value.filter(e => e.latitude && e.longitude)
})

const getMapPointStyle = (entry) => {
  const minLat = 20, maxLat = 50, minLng = 100, maxLng = 125
  const x = ((entry.longitude - minLng) / (maxLng - minLng)) * 90 + 5
  const y = ((maxLat - entry.latitude) / (maxLat - minLat)) * 80 + 10
  
  let style = {
    left: `${x}%`,
    top: `${y}%`
  }
  
  if (selectedEntry.value && selectedEntry.value.id === entry.id) {
    tooltipStyle.value = {
      left: `${x}%`,
      top: `calc(${y}% - 80px)`,
      transform: 'translateX(-50%)'
    }
  }
  
  return style
}

const selectEntry = (entry) => {
  if (selectedEntry.value && selectedEntry.value.id === entry.id) {
    selectedEntry.value = null
  } else {
    selectedEntry.value = entry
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
