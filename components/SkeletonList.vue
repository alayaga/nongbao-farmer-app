<template>
  <view class="skeleton-wrap">
    <view v-for="n in count" :key="n" class="skeleton-card" :style="{ animationDelay: (n - 1) * 80 + 'ms' }">
      <view class="skeleton-block skeleton-line medium motion-fade-up" />
      <view class="skeleton-block skeleton-line short motion-fade-up" />
      <view class="skeleton-block skeleton-line motion-fade-up" style="width: 40%;" />
    </view>
  </view>
</template>

<script setup>
defineProps({
  count: { type: Number, default: 3 }
})
</script>

<style scoped>
.skeleton-wrap {
  padding-top: 10rpx;
}
</style>
