<template>
  <div class="w-full max-w-md mx-auto">
    <canvas ref="zipChart" role="img" aria-label="Clients by zip code doughnut chart"></canvas>
  </div>
</template>

<script setup>
// Sprint 2 migration (R5): Options API -> Composition API (<script setup>)
// Same three fixes as barChart.vue:
//   1. watch on label/chartData -> chart reacts to data changes.
//   2. onBeforeUnmount -> chart.destroy() so the canvas and listeners are freed.
//   3. Removed the meaningless `await new Chart(...)`.
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

// was: props: { label: Array, chartData: Array }
const props = defineProps({
  label: {
    type: Array
  },
  chartData: {
    type: Array
  }
})

// was: this.$refs.zipChart
const zipChart = ref(null)
let chart = null

function buildConfig() {
  return {
    type: 'doughnut',
    data: {
      labels: props.label,
      datasets: [
        {
          borderWidth: 1,
          data: props.chartData
        }
      ]
    },
    options: {
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: true,
          text: 'Clients by Zip Code'
        }
      },
      responsive: true,
      maintainAspectRatio: true
    }
  }
}

// was: async mounted() { await new Chart(...) }
onMounted(() => {
  chart = new Chart(zipChart.value, buildConfig())
})

// was: never reacted to prop changes
watch(
  () => [props.label, props.chartData],
  () => {
    if (!chart) return
    chart.data.labels = props.label
    chart.data.datasets[0].data = props.chartData
    chart.update()
  },
  { deep: true }
)

// was: never destroyed -> memory leak
onBeforeUnmount(() => {
  if (chart) {
    chart.destroy()
    chart = null
  }
})
</script>
