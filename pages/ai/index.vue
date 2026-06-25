<template>
  <view class="chat-page">
    <scroll-view
      scroll-y
      class="message-list"
      :scroll-into-view="scrollToView"
      scroll-with-animation
      :show-scrollbar="false"
      :enable-back-to-top="false"
    >
      <view class="message-inner">
        <!-- 欢迎区 -->
        <view v-if="messages.length === 0" class="welcome-message">
          <view class="welcome-icon">
            <text class="icon-text">AI</text>
          </view>
          <text class="welcome-title">AI农技问答助手</text>
          <text class="welcome-desc">您好！我可以帮您解答种植、养殖、病虫害防治等农业技术问题。</text>
          <view class="quick-questions">
            <text class="quick-title">常见问题</text>
            <view class="quick-list">
              <view
                v-for="(q, index) in quickQuestions"
                :key="index"
                class="quick-item"
                @tap="sendQuickQuestion(q)"
              >
                <text class="quick-item-text">{{ q }}</text>
              </view>
            </view>
          </view>
        </view>

        <!-- 对话消息 -->
        <view
          v-for="(msg, index) in messages"
          :key="index"
          :id="'msg-' + index"
          class="message-item"
          :class="msg.role === 'user' ? 'user-message' : 'ai-message'"
        >
          <view v-if="msg.role === 'ai'" class="avatar ai-avatar">
            <text class="avatar-text">AI</text>
          </view>

          <view class="bubble" :class="msg.role === 'user' ? 'user-bubble' : 'ai-bubble'">
            <text class="bubble-text">{{ msg.content }}</text>
            <text class="bubble-time">{{ msg.time }}</text>
          </view>

          <view v-if="msg.role === 'user'" class="avatar user-avatar">
            <text class="avatar-text">我</text>
          </view>
        </view>

        <view v-if="sending" class="message-item ai-message" id="msg-loading">
          <view class="avatar ai-avatar">
            <text class="avatar-text">AI</text>
          </view>
          <view class="bubble ai-bubble loading-bubble">
            <text class="loading-text">思考中</text>
            <view class="typing-dots">
              <view class="dot" />
              <view class="dot" />
              <view class="dot" />
            </view>
          </view>
        </view>

        <view class="list-bottom-spacer" />
      </view>
    </scroll-view>

    <view class="input-area">
      <view class="input-box">
        <input
          v-model="inputText"
          type="text"
          placeholder="请输入您的问题..."
          :disabled="sending"
          confirm-type="send"
          @confirm="sendMessage"
        />
      </view>
      <button
        class="send-btn"
        :class="{ disabled: !inputText.trim() || sending }"
        :disabled="!inputText.trim() || sending"
        @tap="sendMessage"
      >
        发送
      </button>
    </view>
  </view>
</template>

<script setup>
import { ref, nextTick } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { chat } from '@/api/ai'
import { useUserStore } from '@/store/user'

const userStore = useUserStore()
const messages = ref([])
const inputText = ref('')
const sending = ref(false)
const scrollToView = ref('')

const quickQuestions = ref([
  '小麦什么时候播种最好？',
  '如何防治水稻病虫害？',
  '果树如何施肥效果最好？',
  '大棚蔬菜如何管理温度？'
])

const getCurrentTime = () => {
  const now = new Date()
  const hours = now.getHours().toString().padStart(2, '0')
  const minutes = now.getMinutes().toString().padStart(2, '0')
  return `${hours}:${minutes}`
}

const scrollToBottom = () => {
  nextTick(() => {
    if (sending.value) {
      scrollToView.value = 'msg-loading'
      return
    }
    if (messages.value.length > 0) {
      scrollToView.value = 'msg-' + (messages.value.length - 1)
    }
  })
}

const sendMessage = async () => {
  const text = inputText.value.trim()
  if (!text || sending.value) return

  if (!userStore.isLoggedIn) {
    userStore.checkLogin()
    return
  }

  messages.value.push({
    role: 'user',
    content: text,
    time: getCurrentTime()
  })

  inputText.value = ''
  sending.value = true
  scrollToBottom()

  try {
    const res = await chat(text)
    const answer = res.data?.answer || res.answer || res.data?.content || '抱歉，暂时无法回答您的问题。'
    messages.value.push({
      role: 'ai',
      content: answer,
      time: getCurrentTime()
    })
  } catch (error) {
    console.error('AI问答失败:', error)
    messages.value.push({
      role: 'ai',
      content: '抱歉，服务暂时不可用，请稍后再试。您也可以尝试重新表述您的问题。',
      time: getCurrentTime()
    })
  } finally {
    sending.value = false
    scrollToBottom()
  }
}

const sendQuickQuestion = (question) => {
  inputText.value = question
  sendMessage()
}

onShow(() => {
  const prefill = uni.getStorageSync('ai_prefill')
  if (prefill) {
    inputText.value = prefill
    uni.removeStorageSync('ai_prefill')
  }
})
</script>

<style>
page {
  height: 100%;
  overflow: hidden;
  background-color: #f5f5f5;
}
</style>

<style scoped>
.chat-page {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  overflow: hidden;
  box-sizing: border-box;
  background-color: #f5f5f5;
}

.message-list {
  flex: 1;
  height: 0;
  width: 100%;
  box-sizing: border-box;
}

.message-inner {
  padding: 24rpx 24rpx 0;
  box-sizing: border-box;
}

.list-bottom-spacer {
  height: 24rpx;
}

.welcome-message {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 32rpx 16rpx 24rpx;
  text-align: center;
  box-sizing: border-box;
}

.welcome-icon {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  background: linear-gradient(135deg, #2979ff, #13c2c2);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24rpx;
  flex-shrink: 0;
}

.icon-text {
  font-size: 44rpx;
  color: #ffffff;
  font-weight: bold;
}

.welcome-title {
  font-size: 34rpx;
  font-weight: bold;
  color: #333333;
  margin-bottom: 16rpx;
}

.welcome-desc {
  font-size: 26rpx;
  color: #666666;
  line-height: 1.6;
  margin-bottom: 32rpx;
  padding: 0 8rpx;
}

.quick-questions {
  width: 100%;
  text-align: left;
  box-sizing: border-box;
}

.quick-title {
  display: block;
  font-size: 26rpx;
  color: #999999;
  margin-bottom: 16rpx;
}

.quick-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.quick-item {
  width: 100%;
  background-color: #ffffff;
  padding: 20rpx 24rpx;
  border-radius: 16rpx;
  border: 1rpx solid rgba(41, 121, 255, 0.2);
  box-sizing: border-box;
}

.quick-item-text {
  font-size: 26rpx;
  color: #2979ff;
  line-height: 1.5;
  word-break: break-all;
}

.message-item {
  display: flex;
  align-items: flex-start;
  margin-bottom: 24rpx;
  width: 100%;
  box-sizing: border-box;
}

.user-message {
  justify-content: flex-end;
}

.ai-message {
  justify-content: flex-start;
}

.avatar {
  width: 72rpx;
  height: 72rpx;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.ai-avatar {
  background: linear-gradient(135deg, #2979ff, #13c2c2);
  margin-right: 12rpx;
}

.user-avatar {
  background: linear-gradient(135deg, #faad14, #f53f3f);
  margin-left: 12rpx;
}

.avatar-text {
  font-size: 26rpx;
  color: #ffffff;
  font-weight: bold;
}

.bubble {
  max-width: calc(100% - 100rpx);
  min-width: 0;
  padding: 20rpx 24rpx;
  border-radius: 20rpx;
  box-sizing: border-box;
}

.user-bubble {
  background-color: #2979ff;
  border-top-right-radius: 4rpx;
}

.ai-bubble {
  background-color: #ffffff;
  border-top-left-radius: 4rpx;
  box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
}

.bubble-text {
  font-size: 28rpx;
  line-height: 1.6;
  word-break: break-word;
  white-space: pre-wrap;
}

.user-bubble .bubble-text {
  color: #ffffff;
}

.ai-bubble .bubble-text {
  color: #333333;
}

.bubble-time {
  display: block;
  font-size: 20rpx;
  margin-top: 8rpx;
  text-align: right;
}

.user-bubble .bubble-time {
  color: rgba(255, 255, 255, 0.7);
}

.ai-bubble .bubble-time {
  color: #999999;
}

.loading-bubble {
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.loading-text {
  font-size: 28rpx;
  color: #999999;
}

.typing-dots {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.typing-dots .dot {
  width: 10rpx;
  height: 10rpx;
  border-radius: 50%;
  background: #999999;
  animation: motion-pulse-dot 1.2s ease-in-out infinite;
}

.typing-dots .dot:nth-child(2) {
  animation-delay: 0.15s;
}

.typing-dots .dot:nth-child(3) {
  animation-delay: 0.3s;
}

.input-area {
  display: flex;
  align-items: center;
  flex-shrink: 0;
  padding: 16rpx 24rpx;
  padding-bottom: calc(16rpx + env(safe-area-inset-bottom));
  background-color: #ffffff;
  border-top: 1rpx solid #f0f0f0;
  box-sizing: border-box;
}

.input-box {
  flex: 1;
  min-width: 0;
  background-color: #f5f5f5;
  border-radius: 40rpx;
  padding: 12rpx 24rpx;
  margin-right: 16rpx;
  box-sizing: border-box;
}

.input-box input {
  width: 100%;
  font-size: 28rpx;
  color: #333333;
}

.send-btn {
  flex-shrink: 0;
  height: 72rpx;
  line-height: 72rpx;
  padding: 0 28rpx;
  margin: 0;
  background-color: #2979ff;
  color: #ffffff;
  font-size: 28rpx;
  border-radius: 36rpx;
  border: none;
}

.send-btn::after {
  border: none;
}

.send-btn.disabled {
  background-color: #cccccc;
  color: #ffffff;
}
</style>
