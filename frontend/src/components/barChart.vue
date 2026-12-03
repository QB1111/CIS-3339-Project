<template>
  <div class="relative w-full max-w-4xl mx-auto mt-6 h-80">
    <canvas ref="attendanceChart" role="img" aria-label="Event attendance bar chart"></canvas>
  </div>
</template>

<script setup>
// Sprint 2 migration (R5): Options API -> Composition API (<script setup>)
// Fixes three real defects from the original:
//   1. The chart never reacted to prop changes (added watch on label/chartData).
//   2. The Chart.js instance was never destroyed on unmount (memory leak);
//      now destroyed in onBeforeUnmount.
//   3. `await new Chart(...)` was pointless — Chart's constructor is synchronous.
import { ref, onMounted, onBeforeUnmount, watch } from 'vue'
import { Chart, registerables, Colors } from 'chart.js'

Chart.register(...registerables)
Chart.register(Colors)

// was: props: { label: Array, chartData: Array }
const props = defineProps({
  label: {
    type: Array
  },
  chartData: {
    type: Array
  }
})

// was: this.$refs.attendanceChart (template ref)
const attendanceChart = ref(null)
// Hold the chart instance outside of reactivity (was this.chart)
let chart = null

function buildConfig() {
  return {
    type: 'bar',
    data: {
      labels: props.label,
      datasets: [
        {
          borderWidth: 1,
          maxBarThickness: 60,
          data: props.chartData
        }
      ]
    },
    options: {
      scales: {
        y: {
          beginAtZero: true,
          suggestedMax: 2,
          grace: '10%',
          ticks: {
            stepSize: 1,
            precision: 0
          }
        },
        x: {
          grid: {
            display: false
          }
        }
      },
      plugins: {
        legend: {
          display: false
        },
        title: {
          display: true,
          text: 'Attendance Chart'
        }
      },
      responsive: true,
      maintainAspectRatio: false
    }
  }
}

// was: async mounted() { await new Chart(...) }
onMounted(() => {
  chart = new Chart(attendanceChart.value, buildConfig())
})

// was: never reacted to prop changes -> stale chart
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