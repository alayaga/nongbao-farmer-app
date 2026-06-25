<template>
  <view
    class="shine-card-wrap"
    :class="[customClass, { 'glass-card': glass }]"
    :hover-class="hoverClass"
    :hover-stay-time="hoverStayTime"
    @click="onClick"
    @tap="onClick"
  >
    <view v-if="shine" class="shine-sweep" />
    <slot />
  </view>
</template>

<script setup>
defineProps({
  shine: { type: Boolean, default: true },
  glass: { type: Boolean, default: false },
  customClass: { type: String, default: '' },
  hoverClass: { type: String, default: '' },
  hoverStayTime: { type: Number, default: 100 }
})

const emit = defineEmits(['click', 'tap'])
const onClick = (e) => {
  emit('click', e)
  emit('tap', e)
}
</script>
