<template>
  <div class="container">
    <h2 style="margin-bottom: 20px; font-size: 1.3rem;">提交风物信息</h2>
    
    <div v-if="error" class="error">{{ error }}</div>
    <div v-if="success" class="success">{{ success }}</div>
    
    <form @submit.prevent="handleSubmit">
      <div class="form-group">
        <label>风物类型 *</label>
        <select v-model="formData.type" required>
          <option value="">请选择类型</option>
          <option value="craft">老手艺</option>
          <option value="shop">老店铺</option>
          <option value="building">老建筑</option>
        </select>
      </div>
      
      <div class="form-group">
        <label>名称 *</label>
        <input 
          v-model="formData.name" 
          type="text" 
          placeholder="请输入风物名称"
          required
        />
      </div>
      
      <div class="form-group">
        <label>描述</label>
        <textarea 
          v-model="formData.description" 
          placeholder="请描述这个风物的历史、特色等信息"
        ></textarea>
      </div>
      
      <div class="form-group">
        <label>地址位置</label>
        <input 
          v-model="formData.location" 
          type="text" 
          placeholder="如：XX市XX街XX号"
        />
      </div>
      
      <div style="display: flex; gap: 10px;">
        <div class="form-group" style="flex: 1;">
          <label>纬度</label>
          <input 
            v-model.number="formData.latitude" 
            type="number" 
            step="0.000001"
            placeholder="如：31.2304"
          />
        </div>
        <div class="form-group" style="flex: 1;">
          <label>经度</label>
          <input 
            v-model.number="formData.longitude" 
            type="number" 
            step="0.000001"
            placeholder="如：121.4737"
          />
        </div>
      </div>
      
      <div class="form-group">
        <label>照片</label>
        <div 
          class="photo-upload" 
          :class="{ 'has-photo': formData.photo_base64 }"
          @click="triggerFileInput"
        >
          <img 
            v-if="formData.photo_base64" 
            :src="formData.photo_base64" 
            class="photo-preview"
          />
          <div v-else class="photo-placeholder">
            <div class="icon">📷</div>
            <p>点击上传照片</p>
          </div>
        </div>
        <input 
          ref="fileInput" 
          type="file" 
          accept="image/*" 
          style="display: none"
          @change="handleFileChange"
        />
        <button 
          v-if="formData.photo_base64" 
          type="button" 
          class="btn btn-secondary" 
          style="margin-top: 10px; width: 100%;"
          @click="clearPhoto"
        >
          清除照片
        </button>
      </div>
      
      <button 
        type="submit" 
        class="btn btn-primary" 
        style="width: 100%; margin-top: 20px;"
        :disabled="loading"
      >
        {{ loading ? '提交中...' : '提交风物' }}
      </button>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { entryApi } from '../../services/api'

const router = useRouter()
const fileInput = ref(null)

const formData = ref({
  type: '',
  name: '',
  description: '',
  location: '',
  latitude: null,
  longitude: null,
  photo_base64: ''
})

const loading = ref(false)
const error = ref('')
const success = ref('')

const triggerFileInput = () => {
  fileInput.value.click()
}

const handleFileChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 10 * 1024 * 1024) {
      error.value = '照片大小不能超过 10MB'
      return
    }
    
    const reader = new FileReader()
    reader.onload = (e) => {
      formData.value.photo_base64 = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const clearPhoto = () => {
  formData.value.photo_base64 = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleSubmit = async () => {
  error.value = ''
  success.value = ''
  loading.value = true
  
  try {
    await entryApi.create(formData.value)
    success.value = '提交成功！请等待管理员审核。'
    
    setTimeout(() => {
      router.push('/mobile/my')
    }, 1500)
  } catch (err) {
    error.value = err.response?.data?.error || '提交失败'
  } finally {
    loading.value = false
  }
}
</script>
