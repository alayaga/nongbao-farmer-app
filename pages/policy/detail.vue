<template>
  <scroll-view class="page-scroll" scroll-y :show-scrollbar="false">
    <view v-if="loading" class="loading-wrap">
      <text class="loading-text">加载中...</text>
    </view>

    <view v-else-if="policy" class="detail-card">
      <view class="detail-header">
        <text class="detail-title">{{ policy.title }}</text>
        <view class="detail-meta">
          <text class="tag" :class="getTagClass(policy.type)">{{ policy.type }}</text>
          <text class="meta-text">{{ policy.publishDept }}</text>
          <text class="meta-text">{{ policy.publishTime }}</text>
        </view>
        <FavoriteButton
          type="policy"
          :item="{
            id: policy.id,
            title: policy.title,
            subtitle: `${policy.type} · ${policy.publishDept}`,
            extra: policy.publishTime
          }"
        />
      </view>

      <view class="divider" />

      <view class="detail-body">
        <text class="plain-content">{{ policy.plainText }}</text>
      </view>
    </view>

    <view v-else class="empty">
      <text class="empty-text">政策不存在或已被删除</text>
      <button class="back-btn" @tap="goBack">返回</button>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getById } from '@/api/policy'
import { normalizePolicy, unwrapApiData } from '@/utils/content'
import { addBrowseHistory } from '@/utils/userData'
import FavoriteButton from '@/components/FavoriteButton.vue'

const policy = ref(null)
const loading = ref(true)
const policyId = ref('')

const getTagClass = (type) => {
  if (type === '补贴') return 'tag-warning'
  if (type === '信贷') return 'tag-primary'
  return 'tag-primary'
}

const recordHistory = (item) => {
  if (!item?.id) return
  addBrowseHistory('policy', {
    id: item.id,
    title: item.title,
    subtitle: `${item.type} · ${item.publishDept}`,
    extra: item.publishTime
  })
}

const loadPolicy = async () => {
  loading.value = true
  try {
    const res = await getById(policyId.value)
    policy.value = normalizePolicy(unwrapApiData(res))
  } catch (error) {
    console.error('加载政策失败:', error)
    policy.value = normalizePolicy({ id: policyId.value, title: '政策详情' })
  } finally {
    loading.value = false
    if (policy.value) {
      recordHistory(policy.value)
    }
  }
}

const goBack = () => {
  uni.navigateBack()
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  policyId.value = currentPage.options?.id || currentPage.$page?.options?.id || ''
  if (policyId.value) {
    loadPolicy()
  } else {
    loading.value = false
  }
})
</script>

<style scoped>
.page-scroll {
  height: 100vh;
  background: #f5f5f5;
  box-sizing: border-box;
}

.loading-wrap,
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 30rpx;
}

.loading-text,
.empty-text {
  font-size: 28rpx;
  color: #999;
}

.detail-card {
  margin: 24rpx 30rpx 48rpx;
  padding: 32rpx;
  background: #fff;
  border-radius: 20rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
  box-sizing: border-box;
}

.detail-title {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  line-height: 1.5;
  margin-bottom: 20rpx;
}

.detail-meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 20rpx;
}

.meta-text {
  font-size: 24rpx;
  color: #999;
}

.tag {
  display: inline-block;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
}

.tag-warning {
  background: rgba(250, 173, 20, 0.12);
  color: #faad14;
}

.tag-primary {
  background: rgba(41, 121, 255, 0.12);
  color: #2979ff;
}

.divider {
  height: 1rpx;
  background: #f0f0f0;
  margin: 24rpx 0;
}

.detail-body {
  width: 100%;
  box-sizing: border-box;
}

.rich-content {
  display: block;
  margin-bottom: 24rpx;
  font-size: 28rpx;
  line-height: 1.8;
  color: #333;
}

.plain-content {
  display: block;
  font-size: 28rpx;
  line-height: 1.9;
  color: #444;
  white-space: pre-wrap;
  word-break: break-word;
}

.back-btn {
  margin-top: 24rpx;
  width: 240rpx;
  height: 80rpx;
  line-height: 80rpx;
  background: #2979ff;
  color: #fff;
  border-radius: 40rpx;
  border: none;
  font-size: 28rpx;
}

.back-btn::after {
  border: none;
}
</style>
