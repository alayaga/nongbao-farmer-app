<template>
  <view class="page-root mesh-bg">
    <AmbientOrbs />
    <view class="page-container page-with-ambient motion-page-enter">
    <view class="search-bar motion-slide-down glass-card">
      <view class="search-input">
        <text class="search-icon">搜索</text>
        <input
          v-model="keyword"
          type="text"
          placeholder="搜索专家姓名或专业方向"
          @confirm="onSearch"
        />
      </view>
    </view>

    <!-- 专家列表 -->
    <scroll-view
      scroll-y
      class="expert-list"
      @scrolltolower="loadMore"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <SkeletonList v-if="loading && expertList.length === 0" :count="4" />

      <view v-else-if="expertList.length === 0" class="empty-state motion-fade-up">
        <text class="empty-icon">暂无</text>
        <text class="empty-text">暂无专家信息</text>
      </view>

      <view v-else>
        <ShineCard
          v-for="(item, index) in expertList"
          :key="item.id"
          custom-class="expert-item card motion-card motion-stagger-alt"
          hover-class="press-card"
          :style="{ animationDelay: (index * 60) + 'ms' }"
          @click="goToExpertDetail(item.id)"
        >
          <!-- 专家头像和基本信息 -->
          <view class="expert-header">
            <view class="avatar-glow-wrap">
              <view class="avatar-glow-ring" />
              <view class="expert-avatar glow-pulse">
                <text class="avatar-text">{{ getInitial(item.name) }}</text>
              </view>
            </view>
            <view class="expert-info">
              <view class="name-row">
                <text class="expert-name">{{ item.name || '农业专家' }}</text>
                <text class="expert-title">{{ item.title || '高级农艺师' }}</text>
              </view>
              <text class="expert-org">{{ item.organization || '农业科学院' }}</text>
              <view class="expert-specialty">
                <text class="tag tag-primary">{{ item.specialty || '种植技术' }}</text>
              </view>
            </view>
          </view>

          <!-- 评分和服务统计 -->
          <view class="expert-footer">
            <view class="rating">
              <text class="rating-label">评分：</text>
              <text class="rating-stars star-twinkle">{{ getStars(item.rating) }}</text>
              <text class="rating-value stat-pop">{{ item.rating || '4.8' }}</text>
            </view>
            <view class="service-count">
              <text class="count-label">服务次数：</text>
              <text class="count-value">{{ item.serviceCount || 0 }}</text>
            </view>
          </view>
        </ShineCard>

        <!-- 加载更多提示 -->
        <view v-if="loadingMore" class="loading-dots">
          <view class="dot" /><view class="dot" /><view class="dot" />
        </view>
        <view v-else-if="noMore" class="no-more">
          <text>没有更多了</text>
        </view>
      </view>
    </scroll-view>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getList } from '@/api/expert'
import SkeletonList from '@/components/SkeletonList.vue'
import AmbientOrbs from '@/components/AmbientOrbs.vue'
import ShineCard from '@/components/ShineCard.vue'
import { openDetail } from '@/utils/navigate'

const keyword = ref('')

const expertList = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const refreshing = ref(false)
const noMore = ref(false)

const pageNum = ref(1)
const pageSize = ref(10)

const mockExperts = [
  {
    id: 1,
    name: '张建国',
    title: '研究员',
    organization: '中国农业科学院',
    specialty: '作物栽培',
    rating: 4.9,
    serviceCount: 1256
  },
  {
    id: 2,
    name: '李秀芳',
    title: '高级农艺师',
    organization: '省农业技术推广中心',
    specialty: '病虫害防治',
    rating: 4.8,
    serviceCount: 986
  },
  {
    id: 3,
    name: '王明远',
    title: '教授',
    organization: '农业大学',
    specialty: '土壤肥料',
    rating: 4.7,
    serviceCount: 756
  },
  {
    id: 4,
    name: '赵德才',
    title: '高级工程师',
    organization: '农业机械化研究所',
    specialty: '农业机械',
    rating: 4.8,
    serviceCount: 623
  },
  {
    id: 5,
    name: '刘慧敏',
    title: '副研究员',
    organization: '蔬菜研究所',
    specialty: '蔬菜种植',
    rating: 4.6,
    serviceCount: 512
  },
  {
    id: 6,
    name: '陈志强',
    title: '高级农艺师',
    organization: '果树研究所',
    specialty: '果树栽培',
    rating: 4.9,
    serviceCount: 892
  }
]

const getInitial = (name) => {
  return name ? name.charAt(0) : '专'
}

const getStars = (rating) => {
  const num = parseFloat(rating) || 4.5
  const fullStars = Math.floor(num)
  const halfStar = num - fullStars >= 0.5 ? 1 : 0
  const emptyStars = 5 - fullStars - halfStar
  return '★'.repeat(fullStars) + (halfStar ? '☆' : '') + '☆'.repeat(emptyStars)
}

const loadExperts = async (isRefresh = false) => {
  try {
    if (isRefresh) {
      pageNum.value = 1
      noMore.value = false
    }

    loading.value = true
    const kw = keyword.value?.trim()
    const res = await getList({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      name: kw || undefined,
      specialty: kw || undefined
    })

    const list = res.rows || res.data?.rows || res.data?.list || []

    if (isRefresh) {
      expertList.value = list
    } else {
      expertList.value = [...expertList.value, ...list]
    }

    if (list.length < pageSize.value) {
      noMore.value = true
    }

    pageNum.value++
  } catch (error) {
    console.error('加载专家失败:', error)
    if (isRefresh || expertList.value.length === 0) {
      let filtered = mockExperts
      if (keyword.value) {
        filtered = mockExperts.filter(e =>
          e.name.includes(keyword.value) ||
          e.specialty.includes(keyword.value)
        )
      }
      expertList.value = filtered.slice(0, pageSize.value)
    }
  } finally {
    loading.value = false
    loadingMore.value = false
    refreshing.value = false
  }
}

const onSearch = () => {
  loadExperts(true)
}

const loadMore = () => {
  if (loadingMore.value || noMore.value) return
  loadingMore.value = true
  loadExperts()
}

const onRefresh = () => {
  refreshing.value = true
  loadExperts(true)
}

const goToExpertDetail = (id) => {
  openDetail('/pages/expert/detail', id)
}

onMounted(() => {
  loadExperts(true)
})
</script>

<style scoped>
.page-root {
  min-height: 100vh;
}

.page-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background-color: #f5f5f5;
}

/* 搜索栏 */
.search-bar {
  padding: 20rpx 30rpx;
  margin: 20rpx 30rpx 0;
  border-radius: 16rpx;
  background-color: rgba(255, 255, 255, 0.85);
  border-bottom: none;
}

.search-input {
  display: flex;
  align-items: center;
  background-color: #f5f5f5;
  border-radius: 40rpx;
  padding: 16rpx 24rpx;
}

.search-icon {
  font-size: 28rpx;
  color: #999999;
  margin-right: 12rpx;
}

.search-input input {
  flex: 1;
  font-size: 28rpx;
  color: #333333;
}

/* 专家列表 */
.expert-list {
  flex: 1;
  padding: 20rpx 0;
}

/* 专家项 */
.expert-item {
  margin: 0 30rpx 20rpx;
  padding: 24rpx 30rpx;
}

/* 专家头部 */
.expert-header {
  display: flex;
  margin-bottom: 20rpx;
}

.expert-avatar {
  width: 100rpx;
  height: 100rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #2979ff, #13c2c2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
  flex-shrink: 0;
  position: relative;
  z-index: 2;
}

.avatar-glow-wrap {
  margin-right: 24rpx;
}

.avatar-glow-wrap .expert-avatar {
  margin-right: 0;
}

.avatar-text {
  font-size: 40rpx;
  color: #ffffff;
  font-weight: bold;
}

.expert-info {
  flex: 1;
}

.name-row {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.expert-name {
  font-size: 32rpx;
  font-weight: bold;
  color: #333333;
  margin-right: 16rpx;
}

.expert-title {
  font-size: 24rpx;
  color: #666666;
  background-color: #f0f0f0;
  padding: 4rpx 12rpx;
  border-radius: 6rpx;
}

.expert-org {
  font-size: 26rpx;
  color: #666666;
  margin-bottom: 12rpx;
}

.expert-specialty {
  display: flex;
  flex-wrap: wrap;
  gap: 10rpx;
}

/* 专家底部 */
.expert-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-top: 16rpx;
  border-top: 1rpx solid #f0f0f0;
}

.rating {
  display: flex;
  align-items: center;
}

.rating-label {
  font-size: 24rpx;
  color: #999999;
}

.rating-stars {
  color: #faad14;
  font-size: 24rpx;
  margin: 0 8rpx;
}

.rating-value {
  font-size: 24rpx;
  color: #faad14;
  font-weight: bold;
}

.service-count {
  display: flex;
  align-items: center;
}

.count-label {
  font-size: 24rpx;
  color: #999999;
}

.count-value {
  font-size: 24rpx;
  color: #2979ff;
  font-weight: bold;
}

/* 标签样式 */
.tag {
  display: inline-block;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  font-size: 22rpx;
}

.tag-primary {
  background-color: rgba(41, 121, 255, 0.1);
  color: #2979ff;
}

.no-more {
  display: flex;
  justify-content: center;
  padding: 30rpx 0;
  color: #cccccc;
  font-size: 24rpx;
}

/* 空状态 */
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 100rpx 0;
  color: #999999;
}

.empty-icon {
  font-size: 80rpx;
  margin-bottom: 20rpx;
}

.empty-text {
  font-size: 28rpx;
}
</style>
