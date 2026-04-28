<template>
  <div>
    <div class="page-header">
      <h2>数据看板</h2>
      <p>实时了解平台风物采集情况</p>
    </div>
    
    <div v-if="loading" class="loading">加载中...</div>
    
    <template v-else>
      <div class="data-grid">
        <div class="stat-card">
          <div class="label">全部风物</div>
          <div class="value" style="color: #667eea;">{{ stats.total || 0 }}</div>
        </div>
        <div class="stat-card">
          <div class="label">待审核</div>
          <div class="value" style="color: #f59e0b;">{{ stats.pending || 0 }}</div>
        </div>
        <div class="stat-card">
          <div class="label">已通过</div>
          <div class="value" style="color: #10b981;">{{ stats.approved || 0 }}</div>
        </div>
        <div class="stat-card">
          <div class="label">已驳回</div>
          <div class="value" style="color: #ef4444;">{{ stats.rejected || 0 }}</div>
        </div>
        <div class="stat-card">
          <div class="label">本周新增评论</div>
          <div class="value" style="color: #8b5cf6;">{{ stats.commentsThisWeek || 0 }}</div>
        </div>
      </div>
      
      <div class="chart-container">
        <h3>各类别统计</h3>
        <canvas ref="typeChart" style="max-height: 300px;"></canvas>
      </div>
      
      <div class="chart-container">
        <h3>最受欢迎风物 TOP5</h3>
        <p style="color: #888; font-size: 13px; margin-bottom: 15px;">按评论数排序</p>
        <canvas ref="topEntriesChart" style="max-height: 300px;"></canvas>
      </div>
      
      <div class="chart-container">
        <h3>近7天每日提交趋势</h3>
        <canvas ref="dailyChart" style="max-height: 300px;"></canvas>
      </div>
      
      <div class="card">
        <h3 style="margin-bottom: 20px;">采集员排行</h3>
        <div v-if="stats.users && stats.users.length > 0">
          <table>
            <thead>
              <tr>
                <th>排名</th>
                <th>用户名</th>
                <th>提交数</th>
                <th>通过数</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(user, index) in stats.users" :key="user.id">
                <td>{{ index + 1 }}</td>
                <td>{{ user.username }}</td>
                <td>{{ user.entry_count }}</td>
                <td>{{ user.approved_count }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div v-else class="empty-state">
          <p>暂无采集员数据</p>
        </div>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { statsApi } from '../../services/api'
import Chart from 'chart.js/auto'

const loading = ref(true)
const stats = ref({})
const typeChart = ref(null)
const dailyChart = ref(null)
const topEntriesChart = ref(null)
const chartInstances = []

const getLast7Days = () => {
  const days = []
  for (let i = 6; i >= 0; i--) {
    const date = new Date()
    date.setDate(date.getDate() - i)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    days.push({
      full: `${year}-${month}-${day}`,
      short: `${month}-${day}`
    })
  }
  return days
}

const loadStats = async () => {
  loading.value = true
  try {
    const response = await statsApi.getDashboard()
    stats.value = response.data
    
    setTimeout(() => {
      renderTypeChart()
      renderTopEntriesChart()
      renderDailyChart()
    }, 100)
  } catch (err) {
    console.error('加载统计数据失败:', err)
  } finally {
    loading.value = false
  }
}

const renderTypeChart = () => {
  if (!typeChart.value) return
  
  const ctx = typeChart.value.getContext('2d')
  const byType = stats.value.byType || {}
  
  const chart = new Chart(ctx, {
    type: 'doughnut',
    data: {
      labels: ['老手艺', '老店铺', '老建筑'],
      datasets: [{
        data: [byType.craft || 0, byType.shop || 0, byType.building || 0],
        backgroundColor: ['#f45c43', '#38ef7d', '#667eea']
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  })
  chartInstances.push(chart)
}

const renderTopEntriesChart = () => {
  if (!topEntriesChart.value) return
  
  const ctx = topEntriesChart.value.getContext('2d')
  const topEntries = stats.value.topEntries || []
  
  if (topEntries.length === 0) {
    return
  }
  
  const labels = topEntries.map(e => e.name.length > 10 ? e.name.substring(0, 10) + '...' : e.name)
  const data = topEntries.map(e => e.comment_count)
  const colors = topEntries.map((_, index) => {
    const baseColors = ['#667eea', '#8b5cf6', '#a855f7', '#c084fc', '#d8b4fe']
    return baseColors[index % baseColors.length]
  })
  
  const chart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels.reverse(),
      datasets: [{
        label: '评论数',
        data: data.reverse(),
        backgroundColor: colors.reverse(),
        borderRadius: 4,
        barThickness: 30
      }]
    },
    options: {
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            title: (items) => {
              const idx = items[0].dataIndex
              const originalIdx = topEntries.length - 1 - idx
              return topEntries[originalIdx]?.name || ''
            },
            label: (item) => {
              return `评论数: ${item.raw}`
            }
          }
        }
      },
      scales: {
        x: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            precision: 0
          }
        },
        y: {
          ticks: {
            font: {
              size: 12
            }
          }
        }
      }
    }
  })
  chartInstances.push(chart)
}

const renderDailyChart = () => {
  if (!dailyChart.value) return
  
  const ctx = dailyChart.value.getContext('2d')
  const last7Days = getLast7Days()
  const dailyData = stats.value.daily || []
  
  const countMap = {}
  dailyData.forEach(d => {
    countMap[d.date] = d.count
  })
  
  const labels = last7Days.map(d => d.short)
  const data = last7Days.map(d => countMap[d.full] || 0)
  
  const chart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [{
        label: '提交数量',
        data: data,
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#667eea',
        pointRadius: 5,
        pointHoverRadius: 7
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            title: (items) => {
              const idx = items[0].dataIndex
              return last7Days[idx].full
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1,
            precision: 0
          }
        }
      }
    }
  })
  chartInstances.push(chart)
}

const destroyCharts = () => {
  chartInstances.forEach(chart => {
    if (chart) {
      chart.destroy()
    }
  })
  chartInstances.length = 0
}

onMounted(() => {
  loadStats()
})

onUnmounted(() => {
  destroyCharts()
})
</script>
