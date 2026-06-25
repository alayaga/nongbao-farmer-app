<template>
  <scroll-view class="auth-scroll" scroll-y :show-scrollbar="false">
    <view class="auth-page">
      <view class="auth-header">
        <text class="page-title">农户注册</text>
        <text class="page-subtitle">注册账号，享受更多服务</text>
      </view>

      <view class="auth-form">
        <view class="form-item">
          <text class="form-label">手机号</text>
          <input
            v-model="formData.phone"
            type="number"
            placeholder="请输入手机号"
            maxlength="11"
          />
        </view>

        <view class="form-item">
          <text class="form-label">真实姓名</text>
          <input
            v-model="formData.realName"
            type="text"
            placeholder="请输入真实姓名"
          />
        </view>

        <view class="form-item">
          <text class="form-label">密码</text>
          <input
            v-model="formData.password"
            type="password"
            placeholder="请设置密码（至少6位）"
            password
          />
        </view>

        <view class="form-item">
          <text class="form-label">确认密码</text>
          <input
            v-model="formData.confirmPassword"
            type="password"
            placeholder="请再次输入密码"
            password
          />
        </view>

        <button class="auth-btn" :loading="loading" @tap="handleRegister">注册</button>

        <view class="auth-link" @tap="goToLogin">
          <text class="link-muted">已有账号？</text>
          <text class="link-action">去登录</text>
        </view>
      </view>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const loading = ref(false)
const formData = reactive({
  phone: '',
  realName: '',
  password: '',
  confirmPassword: ''
})

const validateForm = () => {
  const phoneReg = /^1[3-9]\d{9}$/

  if (!formData.phone) {
    uni.showToast({ title: '请输入手机号', icon: 'none' })
    return false
  }
  if (!phoneReg.test(formData.phone)) {
    uni.showToast({ title: '请输入正确的手机号', icon: 'none' })
    return false
  }
  if (!formData.realName) {
    uni.showToast({ title: '请输入真实姓名', icon: 'none' })
    return false
  }
  if (!formData.password) {
    uni.showToast({ title: '请设置密码', icon: 'none' })
    return false
  }
  if (formData.password.length < 6) {
    uni.showToast({ title: '密码不能少于6位', icon: 'none' })
    return false
  }
  if (formData.password !== formData.confirmPassword) {
    uni.showToast({ title: '两次输入的密码不一致', icon: 'none' })
    return false
  }
  return true
}

const handleRegister = async () => {
  if (!validateForm()) return

  loading.value = true
  try {
    await userStore.register({
      phone: formData.phone,
      password: formData.password,
      realName: formData.realName
    })
    uni.showToast({ title: '注册成功', icon: 'success' })
    setTimeout(() => {
      uni.redirectTo({ url: '/pages/login/index' })
    }, 800)
  } catch (error) {
    console.error('注册失败:', error)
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

const goToLogin = () => {
  uni.navigateBack()
}
</script>

<style scoped>
.auth-scroll {
  height: 100vh;
  background: linear-gradient(165deg, #e8f4ff 0%, #f8fbff 50%, #e6fffb 100%);
}

.auth-page {
  min-height: 100%;
  padding: 32rpx 40rpx calc(48rpx + env(safe-area-inset-bottom));
  box-sizing: border-box;
}

.auth-header {
  padding-top: 24rpx;
  margin-bottom: 40rpx;
}

.page-title {
  display: block;
  font-size: 40rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.page-subtitle {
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
  margin-bottom: 24rpx;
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
  margin-top: 16rpx;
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
</style>
