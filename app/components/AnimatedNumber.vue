<template>
  <span class="font-stencil">{{ displayed }}</span>
</template>

<script setup lang="ts">
const props = defineProps<{
  target:    number
  duration?: number
  delay?:    number
  decimals?: number
}>()

const displayed = ref('0')

onMounted(() => {
  setTimeout(() => {
    const start    = performance.now()
    const dur      = props.duration ?? 1200
    const decimals = props.decimals ?? 0

    const tick = (now: number) => {
      const p    = Math.min((now - start) / dur, 1)
      const ease = 1 - Math.pow(1 - p, 4)   // easeOutQuart
      const val  = ease * props.target

      displayed.value = decimals > 0
        ? val.toFixed(decimals)
        : Math.round(val).toLocaleString('fr-FR')

      if (p < 1) requestAnimationFrame(tick)
      else displayed.value = decimals > 0
        ? props.target.toFixed(decimals)
        : props.target.toLocaleString('fr-FR')
    }

    requestAnimationFrame(tick)
  }, props.delay ?? 0)
})

watch(() => props.target, (newVal, oldVal) => {
  if (newVal === oldVal) return
  const start = performance.now()
  const from  = oldVal
  const dur   = props.duration ?? 800
  const decimals = props.decimals ?? 0

  const tick = (now: number) => {
    const p    = Math.min((now - start) / dur, 1)
    const ease = 1 - Math.pow(1 - p, 3)
    const val  = from + ease * (newVal - from)

    displayed.value = decimals > 0
      ? val.toFixed(decimals)
      : Math.round(val).toLocaleString('fr-FR')

    if (p < 1) requestAnimationFrame(tick)
    else displayed.value = decimals > 0
      ? newVal.toFixed(decimals)
      : newVal.toLocaleString('fr-FR')
  }

  requestAnimationFrame(tick)
})
</script>
