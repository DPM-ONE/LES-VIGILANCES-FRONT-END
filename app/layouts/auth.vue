<template>
  <div>
    <slot />
    <AppToast />
  </div>
</template>

<script setup lang="ts">
defineOptions({ name: 'AuthLayout' })
</script>
