<template>
  <view class="page-root mesh-bg">
    <AmbientOrbs />
    <view class="page-container page-with-ambient motion-page-enter">
    <TabIndicator :active-index="activeTabIndex" :count="tabs.length" custom-class="tab-bar motion-slide-down glass-card">
      <view
        v-for="(tab, index) in tabs"
        :key="index"
        class="tab-item category-item"
        hover-class="press-scale"
        :class="{ active: currentTab === tab.value }"
        @click="changeTab(tab.value)"
      >
        <text>{{ tab.label }}</text>
      </view>
    </TabIndicator>

    <!-- 政策列表 -->
    <scroll-view
      scroll-y
      class="policy-list"
      @scrolltolower="loadMore"
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
    >
      <SkeletonList v-if="loading && policyList.length === 0" :count="4" />

      <view v-else-if="policyList.length === 0" class="empty-state motion-fade-up">
        <text class="empty-icon">暂无</text>
        <text class="empty-text">暂无相关政策</text>
      </view>

      <view v-else>
        <ShineCard
          v-for="(item, index) in policyList"
          :key="item.id"
          custom-class="policy-item card motion-card motion-stagger-alt"
          hover-class="press-card"
          :style="{ animationDelay: (index * 60) + 'ms' }"
          @click="goToDetail(item.id)"
        >
          <view class="policy-header">
            <text class="policy-title">{{ item.title }}</text>
            <text class="tag" :class="getTagClass(item.policyType || item.type)">{{ item.policyType || item.type || '补贴' }}</text>
          </view>
          <view class="policy-info">
            <view class="info-item">
              <text class="info-label">发布部门：</text>
              <text class="info-value">{{ item.publishDept || '农业农村部' }}</text>
            </view>
            <view class="info-item">
              <text class="info-label">发布时间：</text>
              <text class="info-value">{{ item.publishDate || item.publishTime || '' }}</text>
            </view>
          </view>
          <text class="policy-summary">{{ item.summary || getPolicySummary(item) }}</text>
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
import { ref, computed, onMounted } from 'vue'
import { getList } from '@/api/policy'
import SkeletonList from '@/components/SkeletonList.vue'
import AmbientOrbs from '@/components/AmbientOrbs.vue'
import ShineCard from '@/components/ShineCard.vue'
import TabIndicator from '@/components/TabIndicator.vue'
import { htmlToPlainText } from '@/utils/content'

const tabs = ref([
  { label: '全部', value: '' },
  { label: '补贴', value: '补贴' },
  { label: '信贷', value: '信贷' }
])

const currentTab = ref('')

const activeTabIndex = computed(() => {
  const idx = tabs.value.findIndex((t) => t.value === currentTab.value)
  return idx >= 0 ? idx : 0
})

const policyList = ref([])
const loading = ref(false)
const loadingMore = ref(false)
const refreshing = ref(false)
const noMore = ref(false)

const pageNum = ref(1)
const pageSize = ref(10)

const mockPolicies = [
  {
    id: 1,
    title: '2024年中央一号文件：全面推进乡村振兴重点工作',
    type: '补贴',
    publishDept: '中共中央 国务院',
    publishTime: '2024-02-03',
    summary: '文件提出，要巩固拓展脱贫攻坚成果，推动乡村产业高质量发展，拓宽农民增收致富渠道。'
  },
  {
    id: 2,
    title: '关于进一步加大粮食生产支持力度的通知',
    type: '补贴',
    publishDept: '农业农村部',
    publishTime: '2024-03-15',
    summary: '加大对种粮农民的补贴力度，完善粮食价格形成机制，保护农民种粮积极性。'
  },
  {
    id: 3,
    title: '农业信贷担保支持新型农业经营主体发展',
    type: '信贷',
    publishDept: '财政部 农业农村部',
    publishTime: '2024-02-28',
    summary: '扩大农业信贷担保覆盖面，降低担保费率，支持新型农业经营主体发展壮大。'
  },
  {
    id: 4,
    title: '农机购置补贴政策实施方案',
    type: '补贴',
    publishDept: '农业农村部 财政部',
    publishTime: '2024-03-01',
    summary: '继续实施农机购置补贴政策，重点支持粮食生产薄弱环节和丘陵山区农机化发展。'
  },
  {
    id: 5,
    title: '关于金融支持全面推进乡村振兴的意见',
    type: '信贷',
    publishDept: '中国人民银行',
    publishTime: '2024-01-20',
    summary: '引导金融机构加大对乡村振兴领域的信贷投放，创新金融产品和服务方式。'
  }
]

const getTagClass = (type) => {
  switch (type) {
    case '补贴':
      return 'tag-warning'
    case '信贷':
      return 'tag-primary'
    default:
      return 'tag-primary'
  }
}

const loadPolicies = async (isRefresh = false) => {
  try {
    if (isRefresh) {
      pageNum.value = 1
      noMore.value = false
    }

    loading.value = true
    const res = await getList({
      pageNum: pageNum.value,
      pageSize: pageSize.value,
      type: currentTab.value
    })

    const list = (res.rows || res.data?.rows || res.data?.list || []).map(item => ({
      ...item,
      type: item.policyType || item.type,
      publishTime: item.publishDate || item.publishTime
    }))

    if (isRefresh) {
      policyList.value = list
    } else {
      policyList.value = [...policyList.value, ...list]
    }

    if (list.length < pageSize.value) {
      noMore.value = true
    }

    pageNum.value++
  } catch (error) {
    console.error('加载政策失败:', error)
    if (isRefresh || policyList.value.length === 0) {
      let filtered = mockPolicies
      if (currentTab.value) {
        filtered = mockPolicies.filter(p => p.type === currentTab.value)
      }
      policyList.value = filtered.slice(0, pageSize.value)
    }
  } finally {
    loading.value = false
    loadingMore.value = false
    refreshing.value = false
  }
}

const changeTab = (value) => {
  currentTab.value = value
  loadPolicies(true)
}

const loadMore = () => {
  if (loadingMore.value || noMore.value) return
  loadingMore.value = true
  loadPolicies()
}

const onRefresh = () => {
  refreshing.value = true
  loadPolicies(true)
}

// 列表摘要（从正文截取）
const getPolicySummary = (item) => {
  const text = htmlToPlainText(item.content || '')
  if (!text) return '点击查看政策详情与申报说明'
  return text.length > 72 ? `${text.slice(0, 72)}...` : text
}

const goToDetail = (id) => {
  uni.navigateTo({
    url: `/pages/policy/detail?id=${id}`,
    animationType: 'slide-in-right',
    animationDuration: 280
  })
}

onMounted(() => {
  loadPolicies(true)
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

/* 标签栏 */
.tab-bar {
  display: flex;
  background-color: #ffffff;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid #f0f0f0;
}

.tab-item {
  flex: 1;
  text-align: center;
  padding: 20rpx 0 28rpx;
  margin: 0 10rpx;
  border-radius: 30rpx;
  font-size: 28rpx;
  color: #666666;
  background-color: transparent;
  position: relative;
  z-index: 1;
}

.tab-item.active {
  background-color: transparent;
  color: #2979ff;
  font-weight: bold;
}

/* 政策列表 */
.policy-list {
  flex: 1;
  padding: 20rpx 0;
}

/* 政策项 */
.policy-item {
  margin: 0 30rpx 20rpx;
  padding: 24rpx 30rpx;
}

.policy-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16rpx;
}

.policy-title {
  flex: 1;
  font-size: 30rpx;
  font-weight: bold;
  color: #333333;
  margin-right: 16rpx;
  line-height: 1.5;
}

.policy-info {
  margin-bottom: 12rpx;
}

.info-item {
  display: flex;
  align-items: center;
  margin-bottom: 8rpx;
}

.info-label {
  font-size: 24rpx;
  color: #999999;
  margin-right: 8rpx;
}

.info-value {
  font-size: 24rpx;
  color: #666666;
}

.policy-summary {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
}

/* 标签样式 */
.tag-warning {
  background-color: rgba(250, 173, 20, 0.1);
  color: #faad14;
}

.tag-primary {
  background-color: rgba(41, 121, 255, 0.1);
  color: #2979ff;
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
