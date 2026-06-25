<template>
  <view class="ambient-layer" aria-hidden="true">
    <view class="ambient-orb orb-1" />
    <view class="ambient-orb orb-2" />
  </view>
</template>

<style scoped>
.ambient-layer {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  z-index: 0;
  overflow: hidden;
}

.ambient-orb {
  position: absolute;
  border-radius: 50%;
  opacity: 0.35;
}

.ambient-orb.orb-1 {
  width: 280rpx;
  height: 280rpx;
  background: radial-gradient(circle, rgba(41, 121, 255, 0.4), transparent 70%);
  top: -60rpx;
  right: -40rpx;
}

.ambient-orb.orb-2 {
  width: 240rpx;
  height: 240rpx;
  background: radial-gradient(circle, rgba(19, 194, 194, 0.35), transparent 70%);
  bottom: 180rpx;
  left: -60rpx;
}
</style>
