<script setup lang="ts">
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import { useCompanyStore } from '../stores/company'
import { usePositionStore } from '../stores/position'
import { STANDARD_STAGE_LABELS } from '../types'
import { notificationService } from '../utils/notification'
import InterviewGanttChart from '../components/InterviewGanttChart.vue'

const companyStore = useCompanyStore()
const positionStore = usePositionStore()

const selectedTimeRange = ref('all')

const filteredUpcoming = computed(() => {
  const now = dayjs()
  let endDate: dayjs.Dayjs

  switch (selectedTimeRange.value) {
    case 'today':
      endDate = now.endOf('day')
      break
    case 'week':
      endDate = now.add(7, 'day')
      break
    case 'month':
      endDate = now.add(30, 'day')
      break
    default:
      endDate = now.add(90, 'day')
  }

  return positionStore.upcomingInterviews.filter(item => 
    dayjs(item.stage.date).isBefore(endDate)
  )
})

function getCompanyName(companyId: string) {
  const company = companyStore.getCompanyById(companyId)
  return company?.name || '未知公司'
}

function getStageLabel(stageType: string, customStageId?: string) {
  if (stageType === 'CUSTOM' && customStageId) {
    const customStage = positionStore.customStages.find(s => s.id === customStageId)
    return customStage?.name || '自定义阶段'
  }
  return STANDARD_STAGE_LABELS[stageType as keyof typeof STANDARD_STAGE_LABELS] || stageType
}

function getTimeUntil(stage: { date: string }) {
  return notificationService.getTimeUntilInterview({ date: stage.date } as any)
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-800">面试安排</h2>
      <div class="flex gap-2">
        <button
          v-for="option in [
            { value: 'today', label: '今天' },
            { value: 'week', label: '本周' },
            { value: 'month', label: '本月' },
            { value: 'all', label: '全部' }
          ]"
          :key="option.value"
          @click="selectedTimeRange = option.value"
          :class="[
            'px-3 py-1.5 text-sm rounded-md transition-colors',
            selectedTimeRange === option.value
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          ]"
        >
          {{ option.label }}
        </button>
      </div>
    </div>

    <InterviewGanttChart />

    <div class="bg-white p-6 rounded-lg shadow">
      <h3 class="text-lg font-semibold mb-4">即将到来的面试</h3>
      <div v-if="filteredUpcoming.length > 0" class="space-y-3">
        <div
          v-for="item in filteredUpcoming"
          :key="item.stage.id"
          class="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div class="flex items-center gap-4">
            <div class="w-16 h-16 bg-purple-100 rounded-lg flex items-center justify-center">
              <span class="text-2xl">📅</span>
            </div>
            <div>
              <h4 class="font-medium text-gray-800">{{ item.position.title }}</h4>
              <p class="text-sm text-gray-500">
                {{ getCompanyName(item.position.companyId) }}
              </p>
              <p class="text-sm text-gray-500">
                阶段：{{ getStageLabel(item.stage.stageType, item.stage.customStageId) }}
              </p>
            </div>
          </div>
          <div class="text-right">
            <p class="text-sm text-gray-800 font-medium">
              {{ dayjs(item.stage.date).format('YYYY-MM-DD HH:mm') }}
            </p>
            <span class="inline-block mt-1 px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded">
              还有 {{ getTimeUntil(item.stage) }}
            </span>
            <div v-if="item.stage.reminder && !item.stage.reminder.sent" class="mt-2">
              <span class="text-xs text-green-600">
                ✅ 已设置提醒 ({{ item.stage.reminder.reminderType === 'ONE_DAY_BEFORE' ? '面试前1天' : '面试前2小时' }})
              </span>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="text-center py-8 text-gray-500">
        <p class="text-lg">暂无即将到来的面试</p>
        <p class="text-sm mt-2">在"职位追踪"中添加面试阶段</p>
      </div>
    </div>
  </div>
</template>
