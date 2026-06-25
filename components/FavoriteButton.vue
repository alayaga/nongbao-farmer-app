<template>
  <view class="fav-btn" :class="{ active: favorited }" @tap.stop="handleToggle">
    <text class="fav-icon">{{ favorited ? '★' : '☆' }}</text>
    <text class="fav-text">{{ favorited ? '已收藏' : '收藏' }}</text>
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { isFavorite, toggleFavorite } from '@/utils/userData'

const props = defineProps({
  type: { type: String, required: true },
  item: { type: Object, required: true }
})

const favorited = ref(false)

const syncState = () => {
  if (!props.item?.id) {
    favorited.value = false
    return
  }
  favorited.value = isFavorite(props.type, props.item.id)
}

watch(() => [props.type, props.item?.id], syncState, { immediate: true })

const handleToggle = () => {
  if (!props.item?.id) return
  const added = toggleFavorite(props.type, {
    id: props.item.id,
    title: props.item.title,
    subtitle: props.item.subtitle || props.item.extra || '',
    extra: props.item.extra || ''
  })
  favorited.value = added
  uni.showToast({
    title: added ? '已加入收藏' : '已取消收藏',
    icon: 'none',
    duration: 1200
  })
}
</script>

<style scoped>
.fav-btn {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 10rpx 20rpx;
  border-radius: 999rpx;
  background: #f5f7fa;
  border: 1rpx solid #e8e8e8;
}

.fav-btn.active {
  background: rgba(250, 173, 20, 0.12);
  border-color: rgba(250, 173, 20, 0.35);
}

.fav-icon {
  font-size: 28rpx;
  color: #faad14;
}

.fav-text {
  font-size: 24rpx;
  color: #666;
}

.fav-btn.active .fav-text {
  color: #d48806;
}
</style>
