<template>
  <view class="page">
    <view class="tabs">
      <view
        v-for="tab in tabs"
        :key="tab.value"
        class="tab"
        :class="{ active: currentTab === tab.value }"
        @tap="currentTab = tab.value"
      >
        {{ tab.label }}
      </view>
    </view>

    <scroll-view scroll-y class="list-scroll" :show-scrollbar="false">
      <view v-if="displayList.length === 0" class="empty">
        <text class="empty-icon">☆</text>
        <text class="empty-text">还没有收藏内容</text>
        <text class="empty-hint">在政策或文章详情页点击「收藏」即可添加</text>
      </view>

      <view v-else>
        <view
          v-for="item in displayList"
          :key="`${item.type}-${item.id}`"
          class="list-item"
          @tap="openDetailPage(item)"
        >
          <view class="item-main">
            <text class="item-type">{{ item.type === 'policy' ? '政策' : '文章' }}</text>
            <text class="item-title">{{ item.title }}</text>
            <text v-if="item.subtitle" class="item-sub">{{ item.subtitle }}</text>
            <text class="item-time">收藏于 {{ formatRelativeTime(item.timestamp) }}</text>
          </view>
          <view class="item-actions">
            <text class="remove-btn" @tap.stop="removeItem(item)">删除</text>
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getFavorites, removeFavorite, formatRelativeTime } from '@/utils/userData'
import { openDetail } from '@/utils/navigate'

const tabs = [
  { label: '全部', value: 'all' },
  { label: '政策', value: 'policy' },
  { label: '文章', value: 'article' }
]

const currentTab = ref('all')
const favoriteList = ref([])

const displayList = computed(() => {
  if (currentTab.value === 'all') return favoriteList.value
  return favoriteList.value.filter((item) => item.type === currentTab.value)
})

const refreshList = () => {
  favoriteList.value = getFavorites()
}

const openDetailPage = (item) => {
  if (item.type === 'policy') {
    openDetail('/pages/policy/detail', item.id)
    return
  }
  openDetail('/pages/knowledge/detail', item.id)
}

const removeItem = (item) => {
  uni.showModal({
    title: '取消收藏',
    content: `确定取消收藏「${item.title}」吗？`,
    success: (res) => {
      if (res.confirm) {
        removeFavorite(item.type, item.id)
        refreshList()
        uni.showToast({ title: '已取消收藏', icon: 'none' })
      }
    }
  })
}

onShow(() => {
  refreshList()
})
</script>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f5f5f5;
}

.tabs {
  display: flex;
  background: #fff;
  padding: 16rpx 24rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.tab {
  flex: 1;
  text-align: center;
  padding: 16rpx 0;
  font-size: 28rpx;
  color: #666;
  border-radius: 999rpx;
}

.tab.active {
  background: rgba(41, 121, 255, 0.1);
  color: #2979ff;
  font-weight: 600;
}

.list-scroll {
  flex: 1;
  height: 0;
  padding: 20rpx 30rpx;
  box-sizing: border-box;
}

.list-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 20rpx;
  box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.04);
}

.item-main {
  flex: 1;
  min-width: 0;
  padding-right: 16rpx;
}

.item-type {
  display: inline-block;
  font-size: 22rpx;
  color: #2979ff;
  background: rgba(41, 121, 255, 0.1);
  padding: 4rpx 12rpx;
  border-radius: 8rpx;
  margin-bottom: 12rpx;
}

.item-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  line-height: 1.5;
  margin-bottom: 8rpx;
}

.item-sub,
.item-time {
  display: block;
  font-size: 24rpx;
  color: #999;
  line-height: 1.5;
}

.remove-btn {
  font-size: 24rpx;
  color: #f53f3f;
  padding: 8rpx 12rpx;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 40rpx;
}

.empty-icon {
  font-size: 80rpx;
  color: #ddd;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 30rpx;
  color: #666;
  margin-bottom: 12rpx;
}

.empty-hint {
  font-size: 24rpx;
  color: #999;
  text-align: center;
  line-height: 1.6;
}
</style>
