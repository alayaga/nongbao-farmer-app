<template>
  <view class="page-root mesh-bg">
    <AmbientOrbs />
    <view class="page-container page-with-ambient motion-page-enter">
    <scroll-view scroll-x class="category-scroll motion-slide-down glass-card">
      <view class="category-list">
        <view
          v-for="(cat, index) in categories"
          :key="index"
          class="category-item"
          hover-class="press-scale"
          :class="{ active: currentCategory === cat.value }"
          @click="changeCategory(cat.value)"
        >
          <text>{{ cat.label }}</text>
        </view>
      </view>
    </scroll-view>

    <!-- 文章列表 -->
    <scroll-view
      scroll-y
      class="article-list"
      @scrolltolower="loadMore"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <SkeletonList v-if="loading && articleList.length === 0" :count="4" />

      <view v-else-if="articleList.length === 0" class="empty-state motion-fade-up">
        <text class="empty-icon">暂无</text>
        <text class="empty-text">暂无相关文章</text>
      </view>

      <view v-else>
        <view
          v-for="(item, index) in articleList"
          :key="item.id"
          class="article-item card motion-card motion-stagger-alt"
          hover-class="press-card"
          :hover-stay-time="100"
          :style="{ animationDelay: (index * 60) + 'ms' }"
          @click="goToDetail(item.id)"
        >
          <view class="article-header">
            <text class="article-title">{{ item.title }}</text>
            <text class="tag tag-primary">{{ item.category || '农技知识' }}</text>
          </view>
          <text class="article-summary" v-if="item.summary">{{ item.summary }}</text>
          <view class="article-footer">
            <view class="article-info">
              <text class="info-text">{{ item.author || '农技专家' }}</text>
              <text class="info-divider">|</text>
              <text class="info-text">{{ item.viewCount || 0 }}次阅读</text>
            </view>
            <text class="article-time">{{ item.publishTime || '2024-01-01' }}</text>
          </view>
        </view>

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
import { getList } from '@/api/article'
import SkeletonList from '@/components/SkeletonList.vue'
import AmbientOrbs from '@/components/AmbientOrbs.vue'

const categories = ref([
  { label: '全部', value: '' },
  { label: '种植技术', value: '种植技术' },
  { label: '病虫害防治', value: '病虫害防治' },
  { label: '农机使用', value: '农机使用' },
  { label: '农产品加工', value: '农产品加工' }
])

const currentCategory = ref('')

const articleList = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const refreshing = ref(false)
const noMore = ref(false)

const pageNum = ref(1)
const pageSize = ref(10)

const mockArticles = [
  { id: 1, title: '春季小麦田间管理技术要点', category: '种植技术', author: '张专家', viewCount: 1256, summary: '详细介绍春季小麦的田间管理技术，包括施肥、灌溉、除草等关键环节。', publishTime: '2024-03-15' },
  { id: 2, title: '水稻病虫害综合防治方案', category: '病虫害防治', author: '李教授', viewCount: 982, summary: '针对水稻常见病虫害，提供科学有效的综合防治方案。', publishTime: '2024-03-12' },
  { id: 3, title: '新型农机具使用与维护指南', category: '农机使用', author: '王技术员', viewCount: 756, summary: '介绍新型农机具的正确使用方法和日常维护保养技巧。', publishTime: '2024-03-10' },
  { id: 4, title: '玉米高产栽培技术', category: '种植技术', author: '赵研究员', viewCount: 623, summary: '分享玉米高产栽培的关键技术和管理经验。', publishTime: '2024-03-08' },
  { id: 5, title: '柑橘保鲜加工技术', category: '农产品加工', author: '刘工程师', viewCount: 512, summary: '介绍柑橘采后保鲜和深加工的最新技术。', publishTime: '2024-03-05' },
  { id: 6, title: '蔬菜大棚种植管理要点', category: '种植技术', author: '陈农艺师', viewCount: 489, summary: '详解蔬菜大棚种植的环境控制和管理技术。', publishTime: '2024-03-03' }
]

const loadArticles = async (isRefresh = false) => {
  try {
    if (isRefresh) {
      pageNum.value = 1
      noMore.value = false
    }

    loading.value = true
    const res = await getList({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      category: currentCategory.value
    })

    const list = res.rows || res.data?.rows || res.data?.list || []

    if (isRefresh) {
      articleList.value = list
    } else {
      articleList.value = [...articleList.value, ...list]
    }

    if (list.length < pageSize.value) {
      noMore.value = true
    }

    pageNum.value++
  } catch (error) {
    console.error('加载文章失败:', error)
    if (isRefresh || articleList.value.length === 0) {
      let filtered = mockArticles
      if (currentCategory.value) {
        filtered = mockArticles.filter(a => a.category === currentCategory.value)
      }
      articleList.value = filtered.slice(0, pageSize.value)
    }
  } finally {
    loading.value = false
    loadingMore.value = false
    refreshing.value = false
  }
}

const changeCategory = (value) => {
  currentCategory.value = value
  loadArticles(true)
}

const loadMore = () => {
  if (loadingMore.value || noMore.value) return
  loadingMore.value = true
  loadArticles()
}

const onRefresh = () => {
  refreshing.value = true
  loadArticles(true)
}

const goToDetail = (id) => {
  uni.navigateTo({
    url: `/pages/knowledge/detail?id=${id}`,
    animationType: 'slide-in-right',
    animationDuration: 280
  })
}

onMounted(() => {
  loadArticles(true)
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

/* 分类标签滚动 */
.category-scroll {
  white-space: nowrap;
  background-color: #ffffff;
  padding: 20rpx 0;
  border-bottom: 1rpx solid #f0f0f0;
}

.category-list {
  display: inline-flex;
  padding: 0 20rpx;
}

.category-item {
  display: inline-block;
  padding: 12rpx 30rpx;
  margin: 0 10rpx;
  border-radius: 30rpx;
  font-size: 28rpx;
  color: #666666;
  background-color: #f5f5f5;
  white-space: nowrap;
}

.category-item.active {
  background-color: #2979ff;
  color: #ffffff;
}

/* 文章列表 */
.article-list {
  flex: 1;
  padding: 20rpx 0;
}

/* 文章项 */
.article-item {
  margin: 0 30rpx 20rpx;
  padding: 24rpx 30rpx;
}

.article-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12rpx;
}

.article-title {
  flex: 1;
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  margin-right: 16rpx;
  line-height: 1.5;
}

.article-summary {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
  margin-bottom: 16rpx;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

.article-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.article-info {
  display: flex;
  align-items: center;
}

.info-text {
  font-size: 24rpx;
  color: #999999;
}

.info-divider {
  margin: 0 12rpx;
  color: #e0e0e0;
}

.article-time {
  font-size: 24rpx;
  color: #999999;
}

/* 加载状态 */
.loading {
  display: flex;
  justify-content: center;
  padding: 30rpx 0;
  color: #999999;
  font-size: 26rpx;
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
