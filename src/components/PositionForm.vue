<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import type { Position } from '../types'
import type { StandardStageType } from '../types'
import { STANDARD_STAGE_ORDER, STANDARD_STAGE_LABELS } from '../types'
import { useCompanyStore } from '../stores/company'
import { usePositionStore } from '../stores/position'

const companyStore = useCompanyStore()
const positionStore = usePositionStore()

const props = defineProps<{
  modelValue?: Position | null
}>()

const emit = defineEmits<{
  (e: 'submit', value: Omit<Position, 'id' | 'stages' | 'createdAt' | 'updatedAt'>): void
  (e: 'cancel'): void
}>()

const form = ref({
  companyId: '',
  title: '',
  department: '',
  salary: '',
  location: '',
  jobDescription: '',
  requirements: '',
  source: '',
  link: '',
  currentStage: STANDARD_STAGE_ORDER[0] as StandardStageType | 'CUSTOM',
  currentCustomStageId: '',
  notes: '',
})

const companyOptions = computed(() => companyStore.companyOptions)
const stageOptions = computed(() => positionStore.allStages)

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      form.value = {
        companyId: value.companyId,
        title: value.title,
        department: value.department,
        salary: value.salary,
        location: value.location,
        jobDescription: value.jobDescription,
        requirements: value.requirements,
        source: value.source,
        link: value.link,
        currentStage: value.currentStage,
        currentCustomStageId: value.currentCustomStageId || '',
        notes: value.notes,
      }
    } else {
      form.value = {
        companyId: '',
        title: '',
        department: '',
        salary: '',
        location: '',
        jobDescription: '',
        requirements: '',
        source: '',
        link: '',
        currentStage: STANDARD_STAGE_ORDER[0],
        currentCustomStageId: '',
        notes: '',
      }
    }
  },
  { immediate: true }
)

function handleStageChange(value: string) {
  const option = stageOptions.value.find(s => s.value === value)
  if (option) {
    if (option.type === 'standard') {
      form.value.currentStage = option.value as StandardStageType
      form.value.currentCustomStageId = ''
    } else {
      form.value.currentStage = 'CUSTOM'
      form.value.currentCustomStageId = option.value
    }
  }
}

function handleSubmit() {
  if (!form.value.companyId) {
    alert('请选择公司')
    return
  }
  if (!form.value.title.trim()) {
    alert('职位名称不能为空')
    return
  }
  emit('submit', { ...form.value })
}

function handleCancel() {
  emit('cancel')
}
</script>

<template>
  <div class="bg-white p-6 rounded-lg shadow">
    <h3 class="text-lg font-semibold mb-4">
      {{ modelValue ? '编辑职位' : '添加职位' }}
    </h3>
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            公司 <span class="text-red-500">*</span>
          </label>
          <select
            v-model="form.companyId"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="">请选择公司</option>
            <option v-for="opt in companyOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
          </select>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            职位名称 <span class="text-red-500">*</span>
          </label>
          <input
            v-model="form.title"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="例如：前端开发工程师"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            部门
          </label>
          <input
            v-model="form.department"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="例如：技术部、产品部"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            薪资范围
          </label>
          <input
            v-model="form.salary"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="例如：20-30K"
          />
        </div>
      </div>
      <div class="grid grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            工作地点
          </label>
          <input
            v-model="form.location"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="例如：北京市朝阳区"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            投递来源
          </label>
          <input
            v-model="form.source"
            type="text"
            class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
            placeholder="例如：BOSS直聘、拉勾网、内推"
          />
        </div>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          职位链接
        </label>
        <input
          v-model="form.link"
          type="url"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="https://"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          职位描述
        </label>
        <textarea
          v-model="form.jobDescription"
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="职责描述、工作内容等"
        ></textarea>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          任职要求
        </label>
        <textarea
          v-model="form.requirements"
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="技能要求、经验要求等"
        ></textarea>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          当前阶段
        </label>
        <select
          :value="form.currentStage === 'CUSTOM' ? form.currentCustomStageId : form.currentStage"
          @change="handleStageChange(($event.target as HTMLSelectElement).value)"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        >
          <optgroup label="标准阶段">
            <option
              v-for="stage in STANDARD_STAGE_ORDER"
              :key="stage"
              :value="stage"
            >
              {{ STANDARD_STAGE_LABELS[stage] }}
            </option>
          </optgroup>
          <optgroup label="自定义阶段" v-if="positionStore.customStages.length > 0">
            <option
              v-for="stage in positionStore.customStages"
              :key="stage.id"
              :value="stage.id"
            >
              {{ stage.name }}
            </option>
          </optgroup>
        </select>
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          备注
        </label>
        <textarea
          v-model="form.notes"
          rows="2"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="其他备注信息"
        ></textarea>
      </div>
      <div class="flex gap-3 pt-4">
        <button
          type="submit"
          class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
        >
          保存
        </button>
        <button
          type="button"
          @click="handleCancel"
          class="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
        >
          取消
        </button>
      </div>
    </form>
  </div>
</template>
