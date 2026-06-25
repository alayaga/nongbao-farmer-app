<template>
  <view class="page">
    <view v-if="loading" class="loading-wrap">
      <text class="loading-text">加载中...</text>
    </view>

    <view v-else-if="expert" class="detail-card">
      <view class="header">
        <view class="avatar">
          <text class="avatar-text">{{ getInitial(expert.name) }}</text>
        </view>
        <view class="header-info">
          <text class="name">{{ expert.name || '农业专家' }}</text>
          <text class="title">{{ expert.title || '高级农艺师' }}</text>
          <text class="org">{{ expert.organization || '农业科学院' }}</text>
        </view>
      </view>

      <view class="tags">
        <text class="tag">{{ expert.specialty || '种植技术' }}</text>
      </view>

      <view class="stats">
        <view class="stat-item">
          <text class="stat-value">{{ expert.rating || '4.8' }}</text>
          <text class="stat-label">评分</text>
        </view>
        <view class="stat-item">
          <text class="stat-value">{{ expert.serviceCount || 0 }}</text>
          <text class="stat-label">服务次数</text>
        </view>
      </view>

      <view class="section">
        <text class="section-title">专家简介</text>
        <text class="intro">{{ expert.introduction || defaultIntro }}</text>
      </view>

      <view v-if="expert.phone || expert.email" class="section">
        <text class="section-title">联系方式</text>
        <text v-if="expert.phone" class="contact-line">电话：{{ expert.phone }}</text>
        <text v-if="expert.email" class="contact-line">邮箱：{{ expert.email }}</text>
      </view>

      <button class="consult-btn" @tap="goToAi">向 AI 咨询相关问题</button>
    </view>

    <view v-else class="empty">
      <text class="empty-text">专家不存在或已被删除</text>
      <button class="back-btn" @tap="goBack">返回</button>
    </view>
  </view>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getById } from '@/api/expert'
import { openPage } from '@/utils/navigate'

const expert = ref(null)
const loading = ref(true)
const expertId = ref('')

const defaultIntro = '长期从事农业技术推广与田间指导工作，擅长作物栽培、病虫害防治与现代农业技术应用，可为农户提供实用可行的种植建议。'

const mockExperts = {
  1: {
    id: 1,
    name: '张建国',
    title: '研究员',
    organization: '中国农业科学院',
    specialty: '作物栽培',
    rating: '4.9',
    serviceCount: 1256,
    phone: '13800001001',
    email: 'zhangjg@example.com',
    introduction: '从事小麦、玉米等粮食作物栽培研究 20 余年，主持多项国家级农技推广项目。'
  },
  2: {
    id: 2,
    name: '李秀芳',
    title: '高级农艺师',
    organization: '省农业技术推广中心',
    specialty: '病虫害防治',
    rating: '4.8',
    serviceCount: 986,
    introduction: '专注蔬菜与果树病虫害绿色防控，推广生物防治与科学用药技术。'
  },
  3: {
    id: 3,
    name: '王明远',
    title: '教授',
    organization: '农业大学',
    specialty: '土壤肥料',
    rating: '4.7',
    serviceCount: 756,
    introduction: '研究方向为土壤改良与科学施肥，帮助农户降本增效。'
  }
}

const getInitial = (name) => (name ? name.charAt(0) : '专')

const loadExpert = async () => {
  loading.value = true
  try {
    const res = await getById(expertId.value)
    expert.value = res.data || res
  } catch (error) {
    console.error('加载专家失败:', error)
    expert.value = mockExperts[expertId.value] || {
      id: expertId.value,
      name: '农业专家',
      title: '高级农艺师',
      organization: '农业技术推广站',
      specialty: '综合农技',
      rating: '4.8',
      serviceCount: 0,
      introduction: defaultIntro
    }
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  uni.navigateBack()
}

const goToAi = () => {
  const specialty = expert.value?.specialty || '种植'
  uni.setStorageSync('ai_prefill', `我想咨询关于${specialty}方面的问题：`)
  openPage('/pages/ai/index')
}

onMounted(() => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  expertId.value = currentPage.options?.id || ''
  if (expertId.value) {
    loadExpert()
  } else {
    loading.value = false
  }
})
</script>

<style scoped>
.page {
  min-height: 100vh;
  padding: 24rpx 30rpx 48rpx;
  background: #f5f5f5;
  box-sizing: border-box;
}

.loading-wrap,
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 120rpx 0;
}

.loading-text,
.empty-text {
  font-size: 28rpx;
  color: #999;
}

.detail-card {
  background: #fff;
  border-radius: 20rpx;
  padding: 32rpx;
  box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.05);
}

.header {
  display: flex;
  align-items: center;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #2979ff, #13c2c2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.avatar-text {
  font-size: 48rpx;
  color: #fff;
  font-weight: bold;
}

.header-info {
  flex: 1;
}

.name {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #333;
  margin-bottom: 8rpx;
}

.title {
  display: block;
  font-size: 26rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.org {
  display: block;
  font-size: 26rpx;
  color: #888;
}

.tags {
  margin-top: 24rpx;
}

.tag {
  display: inline-block;
  padding: 8rpx 20rpx;
  background: rgba(41, 121, 255, 0.1);
  color: #2979ff;
  border-radius: 8rpx;
  font-size: 24rpx;
}

.stats {
  display: flex;
  margin-top: 32rpx;
  padding: 24rpx 0;
  border-top: 1rpx solid #f0f0f0;
  border-bottom: 1rpx solid #f0f0f0;
}

.stat-item {
  flex: 1;
  text-align: center;
}

.stat-value {
  display: block;
  font-size: 36rpx;
  font-weight: bold;
  color: #2979ff;
  margin-bottom: 8rpx;
}

.stat-label {
  font-size: 24rpx;
  color: #999;
}

.section {
  margin-top: 32rpx;
}

.section-title {
  display: block;
  font-size: 30rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.intro,
.contact-line {
  display: block;
  font-size: 28rpx;
  color: #555;
  line-height: 1.8;
}

.contact-line {
  margin-bottom: 8rpx;
}

.consult-btn,
.back-btn {
  width: 100%;
  height: 88rpx;
  line-height: 88rpx;
  margin-top: 40rpx;
  background: #2979ff;
  color: #fff;
  font-size: 30rpx;
  border-radius: 44rpx;
  border: none;
}

.consult-btn::after,
.back-btn::after {
  border: none;
}

.back-btn {
  width: 240rpx;
}
</style>
