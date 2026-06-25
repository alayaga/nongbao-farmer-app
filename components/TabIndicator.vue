<template>
  <view class="tab-bar-motion" :class="customClass">
    <slot />
    <view
      class="tab-indicator"
      :style="indicatorStyle"
    />
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  activeIndex: { type: Number, default: 0 },
  count: { type: Number, default: 3 },
  customClass: { type: String, default: '' }
})

const indicatorStyle = computed(() => {
  const w = 100 / props.count
  return {
    left: `calc(${props.activeIndex * w}% + 10%)`,
    width: `calc(${w}% - 20%)`
  }
})
</script>

<style scoped>
.tab-bar-motion {
  position: relative;
  display: flex;
}
</style>
