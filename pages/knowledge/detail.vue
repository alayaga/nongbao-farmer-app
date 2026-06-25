<template>
  <scroll-view class="page-scroll" scroll-y :show-scrollbar="false">
    <view v-if="loading" class="loading-wrap">
      <text class="loading-text">加载中...</text>
    </view>

    <view v-else-if="article" class="detail-card">
      <view class="detail-header">
        <text class="detail-title">{{ article.title }}</text>
        <view class="detail-meta">
          <text class="tag tag-primary">{{ article.category }}</text>
          <text class="meta-text">{{ article.author }}</text>
          <text class="meta-text">{{ article.publishTime }}</text>
          <text class="meta-text">{{ article.viewCount }}次阅读</text>
        </view>
        <FavoriteButton
          type="article"
          :item="{
            id: article.id,
            title: article.title,
            subtitle: `${article.category} · ${article.author}`,
            extra: article.publishTime
          }"
        />
      </view>

      <view class="divider" />

      <view class="detail-body">
        <text class="plain-content">{{ article.plainText }}</text>
      </view>
    </view>

    <view v-else class="empty">
      <text class="empty-text">文章不存在或已被删除</text>
      <button class="back-btn" @tap="goBack">返回</button>
    </view>
  </scroll-view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getById } from '@/api/article'
import { normalizeArticle, unwrapApiData } from '@/utils/content'
import { addBrowseHistory } from '@/utils/userData'
import FavoriteButton from '@/components/FavoriteButton.vue'

const article = ref(null)
const loading = ref(true)
const articleId = ref('')

const recordHistory = (item) => {
  if (!item?.id) return
  addBrowseHistory('article', {
    id: item.id,
    title: item.title,
    subtitle: `${item.category} · ${item.author}`,
    extra: item.publishTime
  })
}

const loadArticle = async () => {
  loading.value = true
  try {
    const res = await getById(articleId.value)
    article.value = normalizeArticle(unwrapApiData(res))
  } catch (error) {
    console.error('加载文章失败:', error)
    article.value = normalizeArticle({ id: articleId.value, title: '文章详情' })
  } finally {
    loading.value = false
    if (article.value) {
      recordHistory(article.value)
    }
  }
}

const goBack = () => {
  uni.navigateBack()
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  articleId.value = currentPage.options?.id || currentPage.$page?.options?.id || ''
  if (articleId.value) {
    loadArticle()
  } else {
    loading.value = false
  }
})
</script>

<style scoped>
.page-scroll {
  height: 100vh;
  background: #fff;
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
  padding: 30rpx;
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

.tag-primary {
  background: rgba(41, 121, 255, 0.12);
  color: #2979ff;
}

.divider {
  height: 1rpx;
  background: #f0f0f0;
  margin: 24rpx 0;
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
