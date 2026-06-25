<template>
  <view class="page">
    <view class="card">
      <text class="card-title">服务器地址</text>
      <text class="card-desc">网络变化时在此修改后端地址，无需改代码。保存后立即生效。</text>

      <view class="form-item">
        <text class="label">后端地址</text>
        <input
          v-model="serverInput"
          class="input"
          placeholder="如 192.168.1.100:8085 或 http://192.168.1.100:8085"
          confirm-type="done"
        />
      </view>

      <view class="preview">
        <text class="preview-label">当前 API：</text>
        <text class="preview-value">{{ previewUrl }}</text>
      </view>

      <button class="btn-primary" :loading="testing" @tap="handleTest">测试连接</button>
      <button class="btn-save" @tap="handleSave">保存</button>
      <button class="btn-reset" @tap="handleReset">恢复默认（localhost:8085）</button>
    </view>

    <view class="tips card">
      <text class="tips-title">填写说明</text>
      <text class="tips-line">• 电脑本机调试：localhost:8085</text>
      <text class="tips-line">• 手机连同一 WiFi：填电脑局域网 IP，如 192.168.1.100:8085</text>
      <text class="tips-line">• 未手动设置时：优先 localhost:8085，不通则试 192.168.1.12:8085</text>
      <text class="tips-line">• 在设置中保存后，将始终使用您填写的地址</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import {
  getServerRootForEdit,
  getBaseUrl,
  setBaseUrl,
  resetBaseUrl,
  normalizeBaseUrl,
  DEFAULT_API_ROOT
} from '@/config/index.js'

const serverInput = ref('')
const testing = ref(false)

const previewUrl = computed(() => {
  if (!serverInput.value.trim()) {
    return `${DEFAULT_API_ROOT}/dev-api/api`
  }
  return normalizeBaseUrl(serverInput.value)
})

onShow(() => {
  serverInput.value = getServerRootForEdit()
})

const handleSave = () => {
  const value = serverInput.value.trim()
  if (!value) {
    uni.showToast({ title: '请输入服务器地址', icon: 'none' })
    return
  }
  setBaseUrl(value)
  uni.showToast({ title: '已保存', icon: 'success' })
}

const handleReset = () => {
  resetBaseUrl()
  serverInput.value = DEFAULT_API_ROOT
  uni.showToast({ title: '已恢复默认', icon: 'success' })
}

const handleTest = () => {
  const base = serverInput.value.trim() ? normalizeBaseUrl(serverInput.value) : getBaseUrl()
  const testUrl = `${base}/farmer/login`
  testing.value = true
  uni.request({
    url: testUrl,
    method: 'POST',
    data: { username: '__ping__', password: '__ping__' },
    timeout: 8000,
    complete: () => {
      testing.value = false
    },
    success: (res) => {
      if (res.statusCode === 200 || res.statusCode === 401 || res.statusCode === 500) {
        uni.showToast({ title: '服务器可达', icon: 'success' })
      } else {
        uni.showToast({ title: `响应异常(${res.statusCode})`, icon: 'none' })
      }
    },
    fail: () => {
      uni.showToast({ title: '无法连接，请检查地址与网络', icon: 'none' })
    }
  })
}
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 30rpx 48rpx;
  background: #f5f5f5;
  box-sizing: border-box;
}

.card {
  background: #fff;
  border-radius: 16rpx;
  padding: 32rpx;
  margin-bottom: 24rpx;
  box-sizing: border-box;
}

.card-title {
  display: block;
  font-size: 34rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 12rpx;
}

.card-desc {
  display: block;
  font-size: 26rpx;
  color: #888;
  line-height: 1.5;
  margin-bottom: 32rpx;
}

.form-item {
  margin-bottom: 24rpx;
}

.label {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 12rpx;
}

.input {
  width: 100%;
  height: 88rpx;
  padding: 0 24rpx;
  font-size: 28rpx;
  background: #f5f7fa;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.preview {
  padding: 20rpx;
  background: #f0f7ff;
  border-radius: 12rpx;
  margin-bottom: 32rpx;
}

.preview-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.preview-value {
  font-size: 24rpx;
  color: #2979ff;
  word-break: break-all;
  line-height: 1.5;
}

.btn-primary,
.btn-save,
.btn-reset {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  font-size: 30rpx;
  border-radius: 44rpx;
  border: none;
  margin-bottom: 20rpx;
}

.btn-primary::after,
.btn-save::after,
.btn-reset::after {
  border: none;
}

.btn-primary {
  background: #e8f4ff;
  color: #2979ff;
}

.btn-save {
  background: #2979ff;
  color: #fff;
}

.btn-reset {
  background: #fff;
  color: #666;
  border: 1rpx solid #e0e0e0;
}

.tips-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.tips-line {
  display: block;
  font-size: 24rpx;
  color: #888;
  line-height: 1.8;
}
</style>
