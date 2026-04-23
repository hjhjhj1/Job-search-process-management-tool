<script setup lang="ts">
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import { useCompanyStore } from '../stores/company'
import { usePositionStore } from '../stores/position'
import type { Position, InterviewStage } from '../types'
import { STANDARD_STAGE_LABELS } from '../types'
import { notificationService } from '../utils/notification'
import PositionForm from '../components/PositionForm.vue'
import InterviewStageForm from '../components/InterviewStageForm.vue'

const companyStore = useCompanyStore()
const positionStore = usePositionStore()

const showPositionForm = ref(false)
const showStageForm = ref(false)
const editingPosition = ref<Position | null>(null)
const editingStage = ref<InterviewStage | null>(null)
const selectedPositionId = ref<string>('')
const searchTerm = ref('')
const filterStage = ref<string>('')

const filteredPositions = computed(() => {
  let positions = positionStore.positions
  
  if (searchTerm.value) {
    const term = searchTerm.value.toLowerCase()
    positions = positions.filter(p => 
      p.title.toLowerCase().includes(term) || 
      getCompanyName(p.companyId).toLowerCase().includes(term)
    )
  }
  
  if (filterStage.value) {
    positions = positions.filter(p => 
      p.currentStage === filterStage.value || p.currentCustomStageId === filterStage.value
    )
  }
  
  return positions.slice().sort((a, b) => 
    dayjs(b.updatedAt).valueOf() - dayjs(a.updatedAt).valueOf()
  )
})

function getCompanyName(companyId: string) {
  const company = companyStore.getCompanyById(companyId)
  return company?.name || '未知公司'
}

function getStageLabel(position: Position) {
  if (position.currentStage === 'CUSTOM' && position.currentCustomStageId) {
    const customStage = positionStore.customStages.find(s => s.id === position.currentCustomStageId)
    return customStage?.name || '自定义阶段'
  }
  return STANDARD_STAGE_LABELS[position.currentStage as keyof typeof STANDARD_STAGE_LABELS] || position.currentStage
}

function getTimeUntilInterview(stage: InterviewStage) {
  return notificationService.getTimeUntilInterview(stage)
}

function handleAddPositionClick() {
  editingPosition.value = null
  showPositionForm.value = true
}

function handleEditPositionClick(position: Position) {
  editingPosition.value = { ...position }
  showPositionForm.value = true
}

function handleDeletePositionClick(positionId: string) {
  if (confirm('确定要删除这个职位吗？相关的面试阶段也会被删除。')) {
    positionStore.deletePosition(positionId)
  }
}

function handleAddStageClick(positionId: string) {
  selectedPositionId.value = positionId
  editingStage.value = null
  showStageForm.value = true
}

function handleEditStageClick(positionId: string, stage: InterviewStage) {
  selectedPositionId.value = positionId
  editingStage.value = { ...stage }
  showStageForm.value = true
}

function handleDeleteStageClick(positionId: string, stageId: string) {
  if (confirm('确定要删除这个面试阶段吗？')) {
    positionStore.deleteInterviewStage(positionId, stageId)
  }
}

function handlePositionSubmit(positionData: Omit<Position, 'id' | 'stages' | 'createdAt' | 'updatedAt'>) {
  if (editingPosition.value) {
    positionStore.updatePosition(editingPosition.value.id, positionData)
  } else {
    positionStore.addPosition(positionData)
  }
  showPositionForm.value = false
  editingPosition.value = null
}

function handleStageSubmit() {
  showStageForm.value = false
  editingStage.value = null
  selectedPositionId.value = ''
}

function handleCancel() {
  showPositionForm.value = false
  showStageForm.value = false
  editingPosition.value = null
  editingStage.value = null
  selectedPositionId.value = ''
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-800">职位追踪</h2>
      <button
        @click="handleAddPositionClick"
        :disabled="companyStore.companies.length === 0"
        class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        添加职位
      </button>
    </div>

    <div v-if="companyStore.companies.length === 0" class="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
      <p class="text-yellow-800">请先在"公司管理"页面添加公司，然后才能添加职位。</p>
    </div>

    <div class="flex flex-wrap gap-4">
      <input
        v-model="searchTerm"
        type="text"
        placeholder="搜索职位名称或公司..."
        class="flex-1 min-w-48 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
      <select
        v-model="filterStage"
        class="w-48 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
      >
        <option value="">所有阶段</option>
        <option v-for="stage in positionStore.allStages" :key="stage.value" :value="stage.value">
          {{ stage.label }}
        </option>
      </select>
    </div>

    <div v-if="showPositionForm" class="bg-gray-50 p-6 rounded-lg">
      <PositionForm
        :model-value="editingPosition"
        @submit="handlePositionSubmit"
        @cancel="handleCancel"
      />
    </div>

    <div v-else-if="showStageForm" class="bg-gray-50 p-6 rounded-lg">
      <InterviewStageForm
        :position-id="selectedPositionId"
        :model-value="editingStage"
        @submit="handleStageSubmit"
        @cancel="handleCancel"
      />
    </div>

    <div v-else-if="filteredPositions.length > 0" class="space-y-4">
      <div
        v-for="position in filteredPositions"
        :key="position.id"
        class="bg-white p-6 rounded-lg shadow"
      >
        <div class="flex justify-between items-start mb-4">
          <div>
            <h3 class="text-lg font-semibold text-gray-800">{{ position.title }}</h3>
            <p class="text-sm text-gray-500">{{ getCompanyName(position.companyId) }}</p>
          </div>
          <div class="flex items-center gap-2">
            <span class="inline-block px-2 py-1 text-xs font-medium bg-purple-100 text-purple-800 rounded">
              {{ getStageLabel(position) }}
            </span>
            <button
              @click="handleAddStageClick(position.id)"
              class="px-2 py-1 text-xs text-green-600 border border-green-600 rounded hover:bg-green-50 transition-colors"
            >
              添加阶段
            </button>
            <button
              @click="handleEditPositionClick(position)"
              class="px-2 py-1 text-xs text-purple-600 border border-purple-600 rounded hover:bg-purple-50 transition-colors"
            >
              编辑
            </button>
            <button
              @click="handleDeletePositionClick(position.id)"
              class="px-2 py-1 text-xs text-red-600 border border-red-600 rounded hover:bg-red-50 transition-colors"
            >
              删除
            </button>
          </div>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4 text-sm text-gray-600">
          <div v-if="position.department">
            <span class="font-medium">部门：</span>{{ position.department }}
          </div>
          <div v-if="position.salary">
            <span class="font-medium">薪资：</span>{{ position.salary }}
          </div>
          <div v-if="position.location">
            <span class="font-medium">地点：</span>{{ position.location }}
          </div>
          <div v-if="position.source">
            <span class="font-medium">来源：</span>{{ position.source }}
          </div>
        </div>

        <div v-if="position.stages.length > 0" class="mt-4">
          <h4 class="text-sm font-medium text-gray-700 mb-2">面试阶段</h4>
          <div class="space-y-2">
            <div
              v-for="stage in position.stages.slice().sort((a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf())"
              :key="stage.id"
              :class="[
                'flex justify-between items-center p-3 rounded-lg',
                stage.completed ? 'bg-gray-50 opacity-60' : 'bg-gray-50'
              ]"
            >
              <div class="flex-1">
                <div class="flex items-center gap-2">
                  <span class="font-medium text-gray-800">
                    {{ stage.stageType === 'CUSTOM'
                      ? (positionStore.customStages.find(s => s.id === stage.customStageId)?.name || '自定义')
                      : STANDARD_STAGE_LABELS[stage.stageType as keyof typeof STANDARD_STAGE_LABELS] }}
                  </span>
                  <span v-if="stage.completed" class="text-xs text-gray-500">已完成</span>
                </div>
                <div class="text-sm text-gray-500">
                  {{ dayjs(stage.date).format('YYYY-MM-DD HH:mm') }}
                  <span v-if="!stage.completed && dayjs(stage.date).isAfter(dayjs())" class="ml-2 text-orange-600">
                    还有 {{ getTimeUntilInterview(stage) }}
                  </span>
                </div>
                <div v-if="stage.notes" class="text-sm text-gray-500 mt-1">
                  {{ stage.notes }}
                </div>
              </div>
              <div class="flex gap-2 ml-4">
                <button
                  @click="handleEditStageClick(position.id, stage)"
                  class="px-2 py-1 text-xs text-purple-600 border border-purple-600 rounded hover:bg-purple-50 transition-colors"
                >
                  编辑
                </button>
                <button
                  @click="handleDeleteStageClick(position.id, stage.id)"
                  class="px-2 py-1 text-xs text-red-600 border border-red-600 rounded hover:bg-red-50 transition-colors"
                >
                  删除
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="bg-white p-12 rounded-lg shadow text-center">
      <p class="text-gray-500 text-lg">暂无职位数据</p>
      <p class="text-gray-400 text-sm mt-2">
        {{ companyStore.companies.length === 0 ? '请先添加公司' : '点击上方按钮添加第一个职位' }}
      </p>
    </div>
  </div>
</template>
