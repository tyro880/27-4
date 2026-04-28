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
      </div>
      
      <div class="chart-container">
        <h3>各类别统计</h3>
        <canvas ref="typeChart" style="max-height: 300px;"></canvas>
      </div>
      
      <div class="chart-container">
        <h3>月度提交趋势</h3>
        <canvas ref="monthlyChart" style="max-height: 300px;"></canvas>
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
import { ref, onMounted } from 'vue'
import { statsApi } from '../../services/api'
import Chart from 'chart.js/auto'

const loading = ref(true)
const stats = ref({})
const typeChart = ref(null)
const monthlyChart = ref(null)

const loadStats = async () => {
  loading.value = true
  try {
    const response = await statsApi.getDashboard()
    stats.value = response.data
    
    setTimeout(() => {
      renderTypeChart()
      renderMonthlyChart()
    }, 100)
  } catch (err) {
    console.error('加载统计数据失败:', err)
  } finally {
    loading.value = false
  }
}

const renderTypeChart = () => {
  if (!typeChart.value) return
  
  const byType = stats.value.byType || {}
  new Chart(typeChart.value, {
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
      plugins: {
        legend: {
          position: 'bottom'
        }
      }
    }
  })
}

const renderMonthlyChart = () => {
  if (!monthlyChart.value) return
  
  const monthly = stats.value.monthly || []
  const reversed = [...monthly].reverse()
  
  new Chart(monthlyChart.value, {
    type: 'line',
    data: {
      labels: reversed.map(m => m.month),
      datasets: [{
        label: '提交数量',
        data: reversed.map(m => m.count),
        borderColor: '#667eea',
        backgroundColor: 'rgba(102, 126, 234, 0.1)',
        fill: true,
        tension: 0.4
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            stepSize: 1
          }
        }
      }
    }
  })
}

onMounted(() => {
  loadStats()
})
</script>
