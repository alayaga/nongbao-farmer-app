<template>
  <scroll-view class="auth-scroll" scroll-y :show-scrollbar="false">
    <view class="auth-page">
      <view class="auth-header">
        <view class="logo" @tap="onLogoTap">
          <text class="logo-icon">农</text>
        </view>
        <text class="app-title">农宝助农</text>
        <text class="app-subtitle">科技助力农业发展</text>
      </view>

      <view class="auth-form">
        <view class="form-item">
          <text class="form-label">手机号</text>
          <input
            v-model="formData.phone"
            type="number"
            placeholder="请输入手机号"
            maxlength="11"
            @blur="validatePhone"
          />
        </view>
        <view class="form-item">
          <text class="form-label">密码</text>
          <input
            v-model="formData.password"
            type="password"
            placeholder="请输入密码"
            password
          />
        </view>

        <button class="auth-btn" :loading="loading" @tap="handleLogin">登录</button>

        <view class="auth-link" @tap="goToRegister">
          <text class="link-muted">还没有账号？</text>
          <text class="link-action">立即注册</text>
        </view>
      </view>

      <view class="auth-footer">
        <text class="footer-muted">登录即表示同意</text>
        <text class="footer-link">《用户协议》</text>
        <text class="footer-muted">和</text>
        <text class="footer-link">《隐私政策》</text>
      </view>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useUserStore } from '@/store/user'
import { resolveBaseUrl } from '@/config/index.js'

const DEV_TAP_TARGET = 5
const DEV_TAP_RESET_MS = 2000
const DEV_PHONE = '18319888901'
const DEV_PASSWORD = '666666'

const userStore = useUserStore()
const loading = ref(false)
const formData = reactive({
  phone: '',
  password: ''
})

let logoTapCount = 0
let logoTapTimer = null

const onLogoTap = () => {
  if (logoTapTimer) {
    clearTimeout(logoTapTimer)
  }
  logoTapCount += 1
  if (logoTapCount >= DEV_TAP_TARGET) {
    logoTapCount = 0
    formData.phone = DEV_PHONE
    formData.password = DEV_PASSWORD
    return
  }
  logoTapTimer = setTimeout(() => {
    logoTapCount = 0
    logoTapTimer = null
  }, DEV_TAP_RESET_MS)
}

onMounted(() => {
  resolveBaseUrl()
})

const validatePhone = () => {
  const phoneReg = /^1[3-9]\d{9}$/
  if (formData.phone && !phoneReg.test(formData.phone)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return false
  }
  return true
}

const navigateAfterAuth = () => {
  setTimeout(() => {
    const pages = getCurrentPages()
    if (pages.length > 1) {
      uni.navigateBack()
    } else {
      uni.switchTab({ url: '/pages/index/index' })
    }
  }, 500)
}

const handleLogin = async () => {
  if (!formData.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' })
    return
  }
  if (!validatePhone()) return
  if (!formData.password) {
    uni.showToast({ title: '请输入密码', icon: 'none' })
    return
  }
  if (formData.password.length < 6) {
    uni.showToast({ title: '密码不能少于6位', icon: 'none' })
    return
  }

  loading.value = true
  try {
    await userStore.login({
      phone: formData.phone,
      password: formData.password
    })
    uni.showToast({ title: '登录成功', icon: 'success' })
    navigateAfterAuth()
  } catch (error) {
    console.error('登录失败:', error)
    if (error.errMsg === 'request:fail') {
      uni.showToast({
        title: '无法连接服务器，请到「我的→设置」检查地址',
        icon: 'none',
        duration: 3000
      })
    }
  } finally {
    loading.value = false
  }
}

const goToRegister = () => {
  uni.navigateTo({ url: '/pages/register/index' })
}
</script>

<style scoped>
.auth-scroll {
  height: 100vh;
  background: linear-gradient(165deg, #e8f4ff 0%, #f8fbff 50%, #e6fffb 100%);
}

.auth-page {
  min-height: 100%;
  padding: 48rpx 40rpx calc(48rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.auth-header {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 40rpx;
  margin-bottom: 48rpx;
}

.logo {
  width: 128rpx;
  height: 128rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #2979ff, #13c2c2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
}

.logo-icon {
  font-size: 60rpx;
  color: #fff;
  font-weight: bold;
}

.app-title {
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.app-subtitle {
  font-size: 26rpx;
  color: #999;
}

.auth-form {
  background: #fff;
  border-radius: 24rpx;
  padding: 36rpx 32rpx;
  box-shadow: 0 8rpx 24rpx rgba(41, 121, 255, 0.08);
  box-sizing: border-box;
}

.form-item {
  margin-bottom: 28rpx;
}

.form-label {
  display: block;
  font-size: 28rpx;
  color: #666;
  margin-bottom: 12rpx;
}

.form-item input {
  width: 100%;
  height: 88rpx;
  padding: 0 24rpx;
  font-size: 30rpx;
  background: #f5f7fa;
  border-radius: 12rpx;
  box-sizing: border-box;
}

.auth-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  margin-top: 12rpx;
  background: #2979ff;
  color: #fff;
  font-size: 32rpx;
  font-weight: 600;
  border-radius: 44rpx;
  border: none;
}

.auth-btn::after {
  border: none;
}

.auth-link {
  display: flex;
  justify-content: center;
  margin-top: 32rpx;
  font-size: 28rpx;
}

.link-muted {
  color: #999;
}

.link-action {
  color: #2979ff;
  margin-left: 8rpx;
}

.auth-footer {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  margin-top: 48rpx;
  padding-bottom: 24rpx;
}

.footer-muted {
  font-size: 24rpx;
  color: #999;
}

.footer-link {
  font-size: 24rpx;
  color: #2979ff;
}
</style>
