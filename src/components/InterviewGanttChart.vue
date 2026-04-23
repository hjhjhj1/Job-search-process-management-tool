<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import * as echarts from 'echarts'
import dayjs from 'dayjs'
import type { GanttTask } from '../types'
import { STANDARD_STAGE_LABELS } from '../types'
import { useCompanyStore } from '../stores/company'
import { usePositionStore } from '../stores/position'

const companyStore = useCompanyStore()
const positionStore = usePositionStore()

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const stageColors: Record<string, string> = {
  RESUME_SUBMISSION: '#5470c6',
  HR_SCREENING: '#91cc75',
  TECHNICAL_INTERVIEW: '#fac858',
  FINAL_INTERVIEW: '#ee6666',
  OFFER: '#73c0de',
  CUSTOM: '#9a60b4',
  REJECTED: '#808080',
  HIRED: '#5470c6',
}

function getStageLabel(stageType: string, customStageId?: string) {
  if (stageType === 'CUSTOM' && customStageId) {
    const customStage = positionStore.customStages.find(s => s.id === customStageId)
    return customStage?.name || '自定义阶段'
  }
  return STANDARD_STAGE_LABELS[stageType as keyof typeof STANDARD_STAGE_LABELS] || stageType
}

function getStageColor(stageType: string, completed: boolean) {
  if (completed) {
    return '#808080'
  }
  return stageColors[stageType] || stageColors.CUSTOM
}

const ganttData = computed(() => {
  const tasks: GanttTask[] = []
  
  positionStore.positions.forEach(position => {
    const company = companyStore.getCompanyById(position.companyId)
    const companyName = company?.name || '未知公司'
    
    position.stages.forEach(stage => {
      const stageDate = dayjs(stage.date)
      const endDate = stageDate.add(1, 'hour')
      
      tasks.push({
        id: stage.id,
        name: `${companyName} - ${position.title}`,
        start: stage.date,
        end: endDate.toISOString(),
        color: getStageColor(stage.stageType, stage.completed),
        positionId: position.id,
        companyId: position.companyId,
        stage: getStageLabel(stage.stageType, stage.customStageId),
      })
    })
  })
  
  return tasks.sort((a, b) => dayjs(a.start).valueOf() - dayjs(b.start).valueOf())
})

const timeRange = computed(() => {
  if (ganttData.value.length === 0) {
    const now = dayjs()
    return {
      min: now.subtract(7, 'day').startOf('day').toISOString(),
      max: now.add(30, 'day').endOf('day').toISOString(),
    }
  }
  
  const dates = ganttData.value.flatMap(t => [t.start, t.end])
  const dateObjects = dates.map(d => dayjs(d))
  
  const minDate = dateObjects.reduce((min, d) => 
    d.isBefore(min) ? d : min, dateObjects[0]
  )
  const maxDate = dateObjects.reduce((max, d) => 
    d.isAfter(max) ? d : max, dateObjects[0]
  )
  
  return {
    min: minDate.subtract(1, 'day').startOf('day').toISOString(),
    max: maxDate.add(1, 'day').endOf('day').toISOString(),
  }
})

function initChart() {
  if (!chartRef.value) return
  
  if (chartInstance) {
    chartInstance.dispose()
  }
  
  chartInstance = echarts.init(chartRef.value)
  
  updateChart()
  
  window.addEventListener('resize', () => {
    chartInstance?.resize()
  })
}

function updateChart() {
  if (!chartInstance) return
  
  const data = ganttData.value
  
  if (data.length === 0) {
    chartInstance.setOption({
      title: {
        text: '暂无面试安排',
        left: 'center',
        top: 'center',
        textStyle: {
          color: '#999',
          fontSize: 16,
        },
      },
    })
    return
  }
  
  const yAxisData = [...new Set(data.map(t => t.name))]
  
  const seriesData = data.map(task => {
    const yIndex = yAxisData.indexOf(task.name)
    return {
      name: task.stage,
      value: [
        yIndex,
        dayjs(task.start).valueOf(),
        dayjs(task.end).valueOf(),
        task.stage,
        task.name,
        task.id,
      ],
      itemStyle: {
        color: task.color,
      },
    }
  })
  
  const option: echarts.EChartsOption = {
    title: {
      text: '面试安排甘特图',
      left: 'center',
    },
    tooltip: {
      formatter: (params: unknown) => {
        const p = params as { value: number[] }
        const value = p.value
        return `<div style="font-weight: bold;">${value[4]}</div>
                <div>阶段：${value[3]}</div>
                <div>时间：${dayjs(value[1]).format('YYYY-MM-DD HH:mm')} - ${dayjs(value[2]).format('HH:mm')}</div>`
      },
    },
    legend: {
      data: Object.keys(STANDARD_STAGE_LABELS).map(key => ({
        name: STANDARD_STAGE_LABELS[key as keyof typeof STANDARD_STAGE_LABELS],
      })),
      bottom: 10,
    },
    grid: {
      left: 200,
      right: 50,
      top: 80,
      bottom: 100,
    },
    xAxis: {
      type: 'time',
      min: timeRange.value.min,
      max: timeRange.value.max,
      splitLine: {
        show: true,
        lineStyle: {
          type: 'dashed',
        },
      },
      axisLabel: {
        formatter: (value: number) => {
          return dayjs(value).format('MM-DD')
        },
      },
    },
    yAxis: {
      type: 'category',
      data: yAxisData,
      boundaryGap: true,
      axisLabel: {
        interval: 0,
        overflow: 'truncate',
        width: 180,
      },
    },
    series: [
      {
        type: 'custom',
        renderItem: (_params: unknown, api: echarts.CustomSeriesRenderItemAPI) => {
          const y = api.coord([0, api.value(0)])
          const start = api.coord([api.value(1), api.value(0)])
          const end = api.coord([api.value(2), api.value(0)])
          
          const sizeResult = (api as any).size([0, 1])
          let height = 30
          if (sizeResult) {
            if (Array.isArray(sizeResult)) {
              height = sizeResult[1] * 0.6
            } else if (typeof sizeResult === 'number') {
              height = sizeResult * 0.6
            }
          }
          
          return {
            type: 'rect',
            shape: {
              x: start[0],
              y: y[1] - height / 2,
              width: Math.max(end[0] - start[0], 5),
              height: height,
            },
            style: api.style(),
          }
        },
        encode: {
          x: [1, 2],
          y: 0,
        },
        data: seriesData,
      },
    ],
  }
  
  chartInstance.setOption(option, true)
}

watch(
  () => ganttData.value,
  () => {
    updateChart()
  },
  { deep: true }
)

onMounted(() => {
  initChart()
})

onUnmounted(() => {
  chartInstance?.dispose()
})
</script>

<template>
  <div class="w-full">
    <div class="mb-4 flex justify-between items-center">
      <h3 class="text-lg font-semibold">面试时间安排</h3>
    </div>
    <div ref="chartRef" class="w-full h-96 bg-white rounded-lg shadow"></div>
  </div>
</template>
