<template>
  <view class="page-container">
    <view class="user-section">
      <!-- 已登录 -->
      <view v-if="userStore.isLoggedIn" class="user-info" @click="goToProfile">
        <view class="user-avatar">
            <text class="avatar-text">{{ userStore.userName.charAt(0) }}</text>
        </view>
        <view class="user-detail">
          <text class="user-name">{{ userStore.userName }}</text>
          <text class="user-phone">{{ userStore.userPhone }}</text>
        </view>
        <text class="arrow">></text>
      </view>

      <!-- 未登录 -->
      <view v-else class="login-prompt">
        <view class="default-avatar">
          <text class="avatar-icon">未</text>
        </view>
        <view class="login-text">
          <text class="prompt-text">登录后享受更多服务</text>
          <view class="login-buttons">
            <button class="btn-login" @click="goToLogin">登录</button>
            <button class="btn-register" @click="goToRegister">注册</button>
          </view>
        </view>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="goToSettings">
        <view class="menu-icon" style="background-color: #722ed1;">
          <text class="icon-text">设</text>
        </view>
        <text class="menu-text">设置</text>
        <text class="menu-arrow">></text>
      </view>

      <view class="menu-item" @click="goToChatRecords">
        <view class="menu-icon" style="background-color: #2979ff;">
          <text class="icon-text">对</text>
        </view>
        <text class="menu-text">我的对话记录</text>
        <text class="menu-arrow">></text>
      </view>

      <view class="menu-item" @click="goToHistory">
        <view class="menu-icon" style="background-color: #13c2c2;">
          <text class="icon-text">历</text>
        </view>
        <text class="menu-text">浏览历史</text>
        <text class="menu-arrow">></text>
      </view>

      <view class="menu-item" @click="goToFavorites">
        <view class="menu-icon" style="background-color: #faad14;">
          <text class="icon-text">藏</text>
        </view>
        <text class="menu-text">我的收藏</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <view class="menu-section">
      <view class="menu-item" @click="showAbout">
        <view class="menu-icon" style="background-color: #666666;">
          <text class="icon-text">关</text>
        </view>
        <text class="menu-text">关于我们</text>
        <text class="menu-arrow">></text>
      </view>

      <view class="menu-item" @click="contactService">
        <view class="menu-icon" style="background-color: #f53f3f;">
          <text class="icon-text">客</text>
        </view>
        <text class="menu-text">联系客服</text>
        <text class="menu-arrow">></text>
      </view>
    </view>

    <view v-if="userStore.isLoggedIn" class="logout-section">
      <button class="logout-btn" @click="handleLogout">退出登录</button>
    </view>

    <!-- 版本信息 -->
    <view class="version-info">
      <text class="version-text">农宝助农 v1.0.0</text>
    </view>
  </view>
</template>

<script setup>
import { useUserStore } from '@/store/user'

const userStore = useUserStore()

const goToSettings = () => {
  uni.navigateTo({
    url: '/pages/settings/index'
  })
}

const goToLogin = () => {
  uni.navigateTo({
    url: '/pages/login/index'
  })
}

const goToRegister = () => {
  uni.navigateTo({
    url: '/pages/register/index'
  })
}

const goToProfile = () => {
  uni.showToast({
    title: '个人资料功能开发中',
    icon: 'none'
  })
}

const goToChatRecords = () => {
  if (!userStore.checkLogin()) return
  uni.navigateTo({ url: '/pages/chat-records/index' })
}

const goToHistory = () => {
  uni.navigateTo({
    url: '/pages/history/index'
  })
}

const goToFavorites = () => {
  uni.navigateTo({
    url: '/pages/favorites/index'
  })
}

const showAbout = () => {
  uni.showModal({
    title: '关于农宝助农',
    content: '农宝助农系统 v1.0.0\n\n致力于为农民提供便捷的农业技术服务，包括AI智能问答、专家在线咨询、农业知识科普、惠农政策查询等功能。\n\n让科技助力农业发展！',
    showCancel: false,
    confirmText: '我知道了'
  })
}

const contactService = () => {
  uni.showModal({
    title: '联系客服',
    content: '客服电话：400-123-4567\n服务时间：工作日 9:00-18:00\n\n您也可以通过APP内AI问答功能获取帮助。',
    showCancel: false,
    confirmText: '我知道了'
  })
}

const handleLogout = () => {
  uni.showModal({
    title: '提示',
    content: '确定要退出登录吗？',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
        setTimeout(() => {
          uni.reLaunch({
            url: '/pages/index/index'
          })
        }, 1500)
      }
    }
  })
}
</script>

<style scoped>
.page-container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

/* 用户信息区域 */
.user-section {
  background: linear-gradient(135deg, #2979ff, #13c2c2);
  padding: 60rpx 30rpx 40rpx;
}

/* 已登录状态 */
.user-info {
  display: flex;
  align-items: center;
}

.user-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
}

.avatar-text {
  font-size: 52rpx;
  color: #ffffff;
  font-weight: bold;
}

.user-detail {
  flex: 1;
}

.user-name {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 8rpx;
}

.user-phone {
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.8);
}

.arrow {
  font-size: 32rpx;
  color: rgba(255, 255, 255, 0.8);
}

/* 未登录状态 */
.login-prompt {
  display: flex;
  align-items: center;
}

.default-avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.3);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
}

.avatar-icon {
  font-size: 48rpx;
  color: #ffffff;
}

.login-text {
  flex: 1;
}

.prompt-text {
  display: block;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.9);
  margin-bottom: 20rpx;
}

.login-buttons {
  display: flex;
  gap: 20rpx;
}

.btn-login {
  background-color: #ffffff;
  color: #2979ff;
  font-size: 28rpx;
  padding: 12rpx 40rpx;
  border-radius: 30rpx;
  border: none;
  margin: 0;
}

.btn-login::after {
  border: none;
}

.btn-register {
  background-color: transparent;
  color: #ffffff;
  font-size: 28rpx;
  padding: 12rpx 40rpx;
  border-radius: 30rpx;
  border: 1rpx solid #ffffff;
  margin: 0;
}

.btn-register::after {
  border: none;
}

/* 功能菜单 */
.menu-section {
  background-color: #fff;
  margin: 20rpx 30rpx;
  border-radius: 16rpx;
  overflow: hidden;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}

.menu-item {
  display: flex;
  align-items: center;
  padding: 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.menu-item:last-child {
  border-bottom: none;
}

.menu-icon {
  width: 60rpx;
  height: 60rpx;
  border-radius: 12rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20rpx;
}

.icon-text {
  font-size: 28rpx;
  color: #ffffff;
  font-weight: bold;
}

.menu-text {
  flex: 1;
  font-size: 30rpx;
  color: #333333;
}

.menu-arrow {
  font-size: 28rpx;
  color: #cccccc;
}

/* 退出登录 */
.logout-section {
  margin: 40rpx 30rpx;
}

.logout-btn {
  width: 100%;
  height: 88rpx;
  background-color: #ffffff;
  color: #f53f3f;
  font-size: 30rpx;
  border-radius: 44rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
}

.logout-btn::after {
  border: none;
}

/* 版本信息 */
.version-info {
  text-align: center;
  padding: 40rpx 0 60rpx;
}

.version-text {
  font-size: 24rpx;
  color: #cccccc;
}
</style>
