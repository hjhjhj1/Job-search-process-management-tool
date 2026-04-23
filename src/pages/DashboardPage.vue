<script setup lang="ts">
import { computed } from 'vue'
import dayjs from 'dayjs'
import { useCompanyStore } from '../stores/company'
import { usePositionStore } from '../stores/position'
import { STANDARD_STAGE_LABELS } from '../types'
import { notificationService } from '../utils/notification'

const companyStore = useCompanyStore()
const positionStore = usePositionStore()

const stats = computed(() => {
  const positions = positionStore.positions
  const active = positionStore.activePositions.length
  const offers = positions.filter(p => p.currentStage === 'OFFER').length
  const rejected = positions.filter(p => p.currentStage === 'REJECTED').length
  const hired = positions.filter(p => p.currentStage === 'HIRED').length
  const interviews = positionStore.upcomingInterviews.length

  return {
    total: positions.length,
    active,
    offers,
    rejected,
    hired,
    interviews,
  }
})

const stageDistribution = computed(() => {
  const positions = positionStore.positions
  const distribution: Record<string, number> = {}

  Object.keys(STANDARD_STAGE_LABELS).forEach(key => {
    distribution[key] = positions.filter(p => p.currentStage === key).length
  })

  distribution['CUSTOM'] = positions.filter(p => p.currentStage === 'CUSTOM').length

  return distribution
})

const filteredStageDistribution = computed(() => {
  return Object.entries(stageDistribution.value).filter(([stage, count]) => {
    return count > 0 || 
      stage === 'RESUME_SUBMISSION' || 
      stage === 'HR_SCREENING' || 
      stage === 'TECHNICAL_INTERVIEW' || 
      stage === 'FINAL_INTERVIEW'
  })
})

function formatTimeUntil(stage: { stage: { date: string }; position: { title: string } }) {
  return notificationService.getTimeUntilInterview(stage.stage)
}

function getCompanyName(companyId: string) {
  const company = companyStore.getCompanyById(companyId)
  return company?.name || '未知公司'
}
</script>

<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold text-gray-800">求职仪表盘</h2>

    <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      <div class="bg-white p-4 rounded-lg shadow">
        <p class="text-sm text-gray-500">总职位数</p>
        <p class="text-2xl font-bold text-gray-800">{{ stats.total }}</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <p class="text-sm text-gray-500">进行中</p>
        <p class="text-2xl font-bold text-blue-600">{{ stats.active }}</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <p class="text-sm text-gray-500">Offer</p>
        <p class="text-2xl font-bold text-green-600">{{ stats.offers }}</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <p class="text-sm text-gray-500">已入职</p>
        <p class="text-2xl font-bold text-purple-600">{{ stats.hired }}</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <p class="text-sm text-gray-500">已拒绝</p>
        <p class="text-2xl font-bold text-gray-400">{{ stats.rejected }}</p>
      </div>
      <div class="bg-white p-4 rounded-lg shadow">
        <p class="text-sm text-gray-500">待面试</p>
        <p class="text-2xl font-bold text-orange-500">{{ stats.interviews }}</p>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div class="bg-white p-6 rounded-lg shadow">
        <h3 class="text-lg font-semibold mb-4">即将到来的面试</h3>
        <div v-if="positionStore.upcomingInterviews.length > 0" class="space-y-3">
          <div
            v-for="item in positionStore.upcomingInterviews.slice(0, 5)"
            :key="item.stage.id"
            class="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
          >
            <div>
              <p class="font-medium text-gray-800">{{ item.position.title }}</p>
              <p class="text-sm text-gray-500">{{ getCompanyName(item.position.companyId) }}</p>
              <p class="text-sm text-gray-500">
                {{ dayjs(item.stage.date).format('YYYY-MM-DD HH:mm') }}
              </p>
            </div>
            <div class="text-right">
              <span class="inline-block px-2 py-1 text-xs font-medium bg-orange-100 text-orange-800 rounded">
                还有 {{ formatTimeUntil({ stage: item.stage, position: item.position }) }}
              </span>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-8 text-gray-500">
          暂无即将到来的面试
        </div>
      </div>

      <div class="bg-white p-6 rounded-lg shadow">
        <h3 class="text-lg font-semibold mb-4">各阶段分布</h3>
        <div class="space-y-3">
          <div
            v-for="[stage, count] in filteredStageDistribution"
            :key="stage"
          >
            <div class="flex justify-between items-center mb-1">
              <span class="text-sm text-gray-600">
                {{ stage === 'CUSTOM' ? '自定义阶段' : STANDARD_STAGE_LABELS[stage as keyof typeof STANDARD_STAGE_LABELS] }}
              </span>
              <span class="text-sm font-medium text-gray-800">{{ count }}</span>
            </div>
            <div class="w-full bg-gray-200 rounded-full h-2">
              <div
                class="bg-purple-600 h-2 rounded-full transition-all duration-300"
                :style="{ width: `${stats.total > 0 ? (count / stats.total) * 100 : 0}%` }"
              ></div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="bg-white p-6 rounded-lg shadow">
      <h3 class="text-lg font-semibold mb-4">最近职位</h3>
      <div v-if="positionStore.positions.length > 0" class="overflow-x-auto">
        <table class="w-full">
          <thead>
            <tr class="border-b">
              <th class="text-left py-2 text-sm font-medium text-gray-500">职位</th>
              <th class="text-left py-2 text-sm font-medium text-gray-500">公司</th>
              <th class="text-left py-2 text-sm font-medium text-gray-500">当前阶段</th>
              <th class="text-left py-2 text-sm font-medium text-gray-500">更新时间</th>
            </tr>
          </thead>
          <tbody>
            <tr
              v-for="pos in positionStore.positions.slice().reverse().slice(0, 10)"
              :key="pos.id"
              class="border-b hover:bg-gray-50"
            >
              <td class="py-3 text-sm text-gray-800">{{ pos.title }}</td>
              <td class="py-3 text-sm text-gray-600">{{ getCompanyName(pos.companyId) }}</td>
              <td class="py-3">
                <span class="inline-block px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
                  {{ pos.currentStage === 'CUSTOM'
                    ? (positionStore.customStages.find(s => s.id === pos.currentCustomStageId)?.name || '自定义')
                    : STANDARD_STAGE_LABELS[pos.currentStage as keyof typeof STANDARD_STAGE_LABELS] }}
                </span>
              </td>
              <td class="py-3 text-sm text-gray-500">
                {{ dayjs(pos.updatedAt).format('MM-DD HH:mm') }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-else class="text-center py-8 text-gray-500">
        暂无职位数据，请先添加公司和职位
      </div>
    </div>
  </div>
</template>
