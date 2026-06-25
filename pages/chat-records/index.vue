<template>
  <view class="page">
    <scroll-view scroll-y class="list-scroll" :show-scrollbar="false" @scrolltolower="loadMore">
      <view v-if="!loading && records.length === 0" class="empty">
        <text class="empty-icon">对</text>
        <text class="empty-text">暂无对话记录</text>
        <text class="empty-hint">在 AI 问答页提问后会自动保存到这里</text>
      </view>

      <view v-else>
        <view v-for="item in records" :key="item.id" class="record-item">
          <text class="record-time">{{ item.createTime || '' }}</text>
          <view class="bubble user">
            <text class="label">提问</text>
            <text class="content">{{ item.question }}</text>
          </view>
          <view class="bubble ai">
            <text class="label">回答</text>
            <text class="content">{{ item.answer }}</text>
          </view>
        </view>
        <view v-if="loading" class="loading-tip">加载中...</view>
        <view v-else-if="noMore && records.length" class="loading-tip">没有更多了</view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getRecords } from '@/api/ai'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const records = ref([])
const loading = ref(false)
const noMore = ref(false)
const pageNum = ref(1)
const pageSize = 20

const loadData = async (refresh = false) => {
  if (!userStore.checkLogin()) return
  if (loading.value) return
  if (refresh) {
    pageNum.value = 1
    noMore.value = false
  }
  loading.value = true
  try {
    const res = await getRecords({ pageNum: pageNum.value, pageSize })
    const list = res.rows || res.data?.records || res.data?.rows || res.data || []
    if (refresh) {
      records.value = list
    } else {
      records.value = [...records.value, ...list]
    }
    if (!list.length || list.length < pageSize) {
      noMore.value = true
    } else {
      pageNum.value += 1
    }
  } catch (e) {
    console.error(e)
    if (refresh) records.value = []
  } finally {
    loading.value = false
  }
}

const loadMore = () => {
  if (!noMore.value && !loading.value) loadData(false)
}

onShow(() => loadData(true))
</script>

<style scoped>
.page {
  min-height: 100vh;
  background: #f5f7fa;
}
.list-scroll {
  height: 100vh;
  padding: 24rpx;
  box-sizing: border-box;
}
.empty {
  padding: 120rpx 40rpx;
  text-align: center;
}
.empty-icon {
  display: block;
  font-size: 48rpx;
  color: #2979ff;
  margin-bottom: 16rpx;
}
.empty-text {
  display: block;
  font-size: 32rpx;
  color: #333;
  margin-bottom: 12rpx;
}
.empty-hint {
  font-size: 26rpx;
  color: #999;
}
.record-item {
  background: #fff;
  border-radius: 16rpx;
  padding: 24rpx;
  margin-bottom: 24rpx;
  box-shadow: 0 4rpx 16rpx rgba(0, 0, 0, 0.04);
}
.record-time {
  font-size: 24rpx;
  color: #999;
  margin-bottom: 16rpx;
  display: block;
}
.bubble {
  padding: 20rpx;
  border-radius: 12rpx;
  margin-bottom: 12rpx;
}
.bubble.user {
  background: #e8f4ff;
}
.bubble.ai {
  background: #f0f9eb;
}
.label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 8rpx;
}
.content {
  font-size: 28rpx;
  color: #333;
  line-height: 1.6;
  white-space: pre-wrap;
}
.loading-tip {
  text-align: center;
  color: #999;
  font-size: 26rpx;
  padding: 24rpx;
}
</style>
