<template>
  <view class="page-root mesh-bg">
    <AmbientOrbs />
    <view class="page-container page-with-ambient motion-page-enter">
      <!-- 轮播图 -->
      <view class="swiper-wrap motion-pop-in">
        <swiper class="swiper" :indicator-dots="true" :autoplay="true" :interval="3500" :duration="600" circular indicator-active-color="#ffffff">
          <swiper-item v-for="(item, index) in swiperList" :key="index">
            <view class="swiper-item swiper-gradient swiper-ken-burns" :style="{ background: item.gradient }">
              <view class="swiper-overlay" />
              <text class="swiper-text motion-slide-down">{{ item.text }}</text>
              <text class="swiper-sub motion-fade-up" :style="{ animationDelay: '150ms' }">{{ item.sub }}</text>
            </view>
          </swiper-item>
        </swiper>
      </view>

      <!-- 快捷入口 -->
      <ShineCard custom-class="quick-entry card motion-bounce-in glass-card" :style="{ animationDelay: '100ms' }">
        <view class="entry-grid">
          <view
            v-for="(entry, index) in quickEntries"
            :key="entry.text"
            class="entry-item motion-pop-in"
            hover-class="press-glow"
            :hover-stay-time="80"
            :style="{ animationDelay: (index * 80 + 200) + 'ms' }"
            @tap="entry.action"
          >
            <view
              class="entry-icon entry-icon-float glow-pulse"
              :class="'delay-' + index"
              :style="{ background: entry.bg }"
            >
              <text class="icon-text">{{ entry.icon }}</text>
            </view>
            <text class="entry-text">{{ entry.text }}</text>
          </view>
        </view>
      </ShineCard>

      <!-- 推荐文章 -->
      <view class="section motion-flip-in" style="animation-delay: 200ms;">
        <view class="section-header">
          <text class="section-title gradient-text">推荐文章</text>
          <text class="section-more" @tap="openPage('/pages/knowledge/index')">查看更多 ›</text>
        </view>
        <SkeletonList v-if="loadingArticles" :count="3" />
        <view v-else-if="articleList.length === 0" class="empty-state motion-bounce-in">
          <text class="empty-icon">暂无</text>
          <text class="empty-text">暂无推荐文章</text>
        </view>
        <view v-else>
          <ShineCard
            v-for="(item, index) in articleList"
            :key="item.id"
            custom-class="article-item card motion-card motion-stagger-alt"
            hover-class="press-card"
            :style="{ animationDelay: (index * 70 + 250) + 'ms' }"
            @tap="openDetail('/pages/knowledge/detail', item.id)"
          >
            <view class="article-content">
              <text class="article-title">{{ item.title }}</text>
              <view class="article-meta">
                <text class="tag tag-primary">{{ item.category || '农技知识' }}</text>
                <text class="meta-text">{{ item.author || '农技专家' }}</text>
                <text class="meta-text">{{ item.viewCount || 0 }}次阅读</text>
              </view>
            </view>
          </ShineCard>
        </view>
      </view>

      <!-- 最新政策 -->
      <view class="section motion-flip-in" style="animation-delay: 320ms;">
        <view class="section-header">
          <text class="section-title gradient-text-warm">最新政策</text>
          <text class="section-more" @tap="openPage('/pages/policy/index')">查看更多 ›</text>
        </view>
        <SkeletonList v-if="loadingPolicies" :count="2" />
        <view v-else-if="policyList.length === 0" class="empty-state">
          <text class="empty-icon">暂无</text>
          <text class="empty-text">暂无最新政策</text>
        </view>
        <view v-else>
          <ShineCard
            v-for="(item, index) in policyList"
            :key="item.id"
            custom-class="policy-item card motion-card motion-stagger-alt"
            hover-class="press-card"
            :style="{ animationDelay: (index * 70 + 350) + 'ms' }"
            @tap="openDetail('/pages/policy/detail', item.id)"
          >
            <view>
              <text class="policy-title">{{ item.title }}</text>
              <view class="policy-meta">
                <text class="tag tag-warning">{{ item.policyType || item.type || '补贴' }}</text>
                <text class="meta-text">{{ item.publishDept || '农业部' }}</text>
                <text class="meta-text">{{ item.publishDate || item.publishTime || '' }}</text>
              </view>
            </view>
          </ShineCard>
        </view>
      </view>

      <view style="height: 30rpx;" />
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { onPullDownRefresh } from '@dcloudio/uni-app'
import { getList as getArticleList } from '@/api/article'
import { getList as getPolicyList } from '@/api/policy'
import SkeletonList from '@/components/SkeletonList.vue'
import AmbientOrbs from '@/components/AmbientOrbs.vue'
import ShineCard from '@/components/ShineCard.vue'
import { openPage, openDetail } from '@/utils/navigate'

const swiperList = ref([
  { gradient: 'linear-gradient(135deg, #2979ff 0%, #13c2c2 100%)', text: '农宝助农', sub: '科技赋能 · 智慧农业' },
  { gradient: 'linear-gradient(135deg, #13c2c2 0%, #52c41a 100%)', text: '专家在线指导', sub: '解答种植养殖难题' },
  { gradient: 'linear-gradient(135deg, #faad14 0%, #f53f3f 100%)', text: 'AI 智能问答', sub: '随时随地农技咨询' }
])

const quickEntries = [
  { icon: 'AI', text: '农技问答', bg: 'linear-gradient(135deg, #2979ff, #5c9dff)', action: () => openPage('/pages/ai/index') },
  { icon: '专', text: '专家列表', bg: 'linear-gradient(135deg, #13c2c2, #36cfc9)', action: () => openPage('/pages/expert/index') },
  { icon: '知', text: '知识文章', bg: 'linear-gradient(135deg, #faad14, #ffc53d)', action: () => openPage('/pages/knowledge/index') },
  { icon: '补', text: '补贴政策', bg: 'linear-gradient(135deg, #f53f3f, #ff7875)', action: () => openPage('/pages/policy/index') }
]

const articleList = ref([])
const loadingArticles = ref(true)
const policyList = ref([])
const loadingPolicies = ref(true)

const loadArticles = async () => {
  try {
    loadingArticles.value = true
    const res = await getArticleList({ pageNum: 1, pageSize: 4 })
    articleList.value = res.rows || res.data?.rows || res.data?.list || []
  } catch (error) {
    console.error('加载文章失败:', error)
    articleList.value = [
      { id: 1, title: '春季小麦田间管理技术要点', category: '种植技术', author: '张专家', viewCount: 1256 },
      { id: 2, title: '水稻病虫害综合防治方案', category: '病虫害防治', author: '李教授', viewCount: 982 },
      { id: 3, title: '新型农机具使用与维护指南', category: '农机使用', author: '王技术员', viewCount: 756 }
    ]
  } finally {
    loadingArticles.value = false
  }
}

const loadPolicies = async () => {
  try {
    loadingPolicies.value = true
    const res = await getPolicyList({ pageNum: 1, pageSize: 2 })
    policyList.value = res.rows || res.data?.rows || res.data?.list || []
  } catch (error) {
    console.error('加载政策失败:', error)
    policyList.value = [
      { id: 1, title: '2024年农业补贴政策解读', type: '补贴', publishDept: '农业农村部', publishTime: '2024-03-15' },
      { id: 2, title: '农业信贷支持新政策发布', type: '信贷', publishDept: '中国人民银行', publishTime: '2024-03-10' }
    ]
  } finally {
    loadingPolicies.value = false
  }
}

onMounted(() => {
  loadArticles()
  loadPolicies()
})

onPullDownRefresh(() => {
  Promise.all([loadArticles(), loadPolicies()]).then(() => {
    uni.stopPullDownRefresh()
  })
})
</script>

<style scoped>
.page-root {
  min-height: 100vh;
}

.page-container {
  padding-bottom: 20rpx;
}

.swiper-wrap {
  overflow: hidden;
}

.swiper {
  height: 380rpx;
  width: 100%;
}

.swiper-item {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  position: relative;
}

.swiper-overlay {
  position: absolute;
  inset: 0;
  background: radial-gradient(ellipse at 30% 20%, rgba(255, 255, 255, 0.15), transparent 60%);
  pointer-events: none;
}

.swiper-text {
  color: #ffffff;
  font-size: 44rpx;
  font-weight: bold;
  text-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.3);
  padding: 0 40rpx;
  text-align: center;
  z-index: 1;
}

.swiper-sub {
  color: rgba(255, 255, 255, 0.9);
  font-size: 26rpx;
  margin-top: 16rpx;
  letter-spacing: 4rpx;
  z-index: 1;
}

.quick-entry {
  margin: 20rpx 30rpx;
  padding: 30rpx 20rpx;
}

.entry-grid {
  display: flex;
  justify-content: space-around;
}

.entry-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 10rpx 20rpx;
}

.entry-icon {
  width: 104rpx;
  height: 104rpx;
  border-radius: 28rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 16rpx;
}

.icon-text {
  color: #ffffff;
  font-size: 36rpx;
  font-weight: bold;
}

.entry-text {
  font-size: 26rpx;
  color: #333333;
  font-weight: 500;
}

.section {
  margin: 30rpx 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 30rpx;
  margin-bottom: 20rpx;
}

.section-title {
  font-size: 34rpx;
  font-weight: bold;
}

.section-more {
  font-size: 24rpx;
  color: #2979ff;
  padding: 8rpx 16rpx;
  border-radius: 20rpx;
  background: rgba(41, 121, 255, 0.08);
}

.article-item,
.policy-item {
  margin: 0 30rpx 20rpx;
  padding: 24rpx 30rpx;
  box-shadow: 0 6rpx 24rpx rgba(41, 121, 255, 0.08);
}

.article-title,
.policy-title {
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 16rpx;
  line-height: 1.5;
}

.article-meta,
.policy-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 16rpx;
}

.meta-text {
  font-size: 24rpx;
  color: #999999;
}
</style>
