<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import dayjs from 'dayjs'
import type { InterviewStage } from '../types'
import type { StandardStageType } from '../types'
import { STANDARD_STAGE_ORDER, STANDARD_STAGE_LABELS } from '../types'
import { usePositionStore } from '../stores/position'
import { useSettingsStore } from '../stores/settings'

const positionStore = usePositionStore()
const settingsStore = useSettingsStore()

const props = defineProps<{
  positionId: string
  modelValue?: InterviewStage | null
}>()

const emit = defineEmits<{
  (e: 'submit'): void
  (e: 'cancel'): void
}>()

const form = ref({
  stageType: STANDARD_STAGE_ORDER[0] as StandardStageType | 'CUSTOM',
  customStageId: '',
  date: dayjs().add(1, 'day').format('YYYY-MM-DDTHH:mm'),
  notes: '',
  reminderOneDay: settingsStore.settings.defaultReminderOneDay,
  reminderTwoHours: settingsStore.settings.defaultReminderTwoHours,
  completed: false,
})

const stageOptions = computed(() => positionStore.allStages)

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      form.value = {
        stageType: value.stageType,
        customStageId: value.customStageId || '',
        date: dayjs(value.date).format('YYYY-MM-DDTHH:mm'),
        notes: value.notes,
        reminderOneDay: value.reminder?.reminderType === 'ONE_DAY_BEFORE' || false,
        reminderTwoHours: value.reminder?.reminderType === 'TWO_HOURS_BEFORE' || false,
        completed: value.completed,
      }
    } else {
      form.value = {
        stageType: STANDARD_STAGE_ORDER[0],
        customStageId: '',
        date: dayjs().add(1, 'day').format('YYYY-MM-DDTHH:mm'),
        notes: '',
        reminderOneDay: settingsStore.settings.defaultReminderOneDay,
        reminderTwoHours: settingsStore.settings.defaultReminderTwoHours,
        completed: false,
      }
    }
  },
  { immediate: true }
)

function handleStageChange(value: string) {
  const option = stageOptions.value.find(s => s.value === value)
  if (option) {
    if (option.type === 'standard') {
      form.value.stageType = option.value as StandardStageType
      form.value.customStageId = ''
    } else {
      form.value.stageType = 'CUSTOM'
      form.value.customStageId = option.value
    }
  }
}

function handleSubmit() {
  if (!form.value.date) {
    alert('请选择面试时间')
    return
  }

  if (props.modelValue) {
    positionStore.updateInterviewStage(props.positionId, props.modelValue.id, {
      stageType: form.value.stageType,
      customStageId: form.value.customStageId || undefined,
      date: dayjs(form.value.date).toISOString(),
      notes: form.value.notes,
      completed: form.value.completed,
    })
  } else {
    positionStore.addInterviewStage(props.positionId, {
      stageType: form.value.stageType,
      customStageId: form.value.customStageId || undefined,
      date: dayjs(form.value.date).toISOString(),
      notes: form.value.notes,
      reminderOneDay: form.value.reminderOneDay,
      reminderTwoHours: form.value.reminderTwoHours,
    })
  }

  emit('submit')
}

function handleCancel() {
  emit('cancel')
}
</script>

<template>
  <div class="bg-white p-6 rounded-lg shadow">
    <h3 class="text-lg font-semibold mb-4">
      {{ modelValue ? '编辑面试阶段' : '添加面试阶段' }}
    </h3>
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          面试阶段 <span class="text-red-500">*</span>
        </label>
        <select
          :value="form.stageType === 'CUSTOM' ? form.customStageId : form.stageType"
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
          面试时间 <span class="text-red-500">*</span>
        </label>
        <input
          v-model="form.date"
          type="datetime-local"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          备注
        </label>
        <textarea
          v-model="form.notes"
          rows="3"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="面试内容、准备事项、面试官信息等"
        ></textarea>
      </div>
      <div class="flex items-center">
        <input
          v-model="form.completed"
          type="checkbox"
          id="completed"
          class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
        />
        <label for="completed" class="ml-2 block text-sm text-gray-700">
          已完成
        </label>
      </div>
      <div v-if="!modelValue" class="space-y-2">
        <p class="text-sm font-medium text-gray-700">提醒设置</p>
        <div class="flex items-center">
          <input
            v-model="form.reminderOneDay"
            type="checkbox"
            id="reminderOneDay"
            class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
          />
          <label for="reminderOneDay" class="ml-2 block text-sm text-gray-700">
            面试前1天提醒
          </label>
        </div>
        <div class="flex items-center">
          <input
            v-model="form.reminderTwoHours"
            type="checkbox"
            id="reminderTwoHours"
            class="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
          />
          <label for="reminderTwoHours" class="ml-2 block text-sm text-gray-700">
            面试前2小时提醒
          </label>
        </div>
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
