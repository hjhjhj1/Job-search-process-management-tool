<script setup lang="ts">
import { ref, watch } from 'vue'
import { useSettingsStore } from '../stores/settings'
import { usePositionStore } from '../stores/position'
import type { CustomStage } from '../types'
import { notificationService } from '../utils/notification'

const settingsStore = useSettingsStore()
const positionStore = usePositionStore()

const showCustomStageForm = ref(false)
const editingCustomStage = ref<CustomStage | null>(null)
const customStageForm = ref({
  name: '',
  description: '',
})

const notificationPermission = ref<'granted' | 'denied' | 'default'>('default')

watch(
  () => editingCustomStage.value,
  (value) => {
    if (value) {
      customStageForm.value = {
        name: value.name,
        description: value.description,
      }
    } else {
      customStageForm.value = {
        name: '',
        description: '',
      }
    }
  }
)

function checkNotificationPermission() {
  if ('Notification' in window) {
    notificationPermission.value = Notification.permission
  } else {
    notificationPermission.value = 'denied'
  }
}

async function requestNotificationPermission() {
  const result = await notificationService.requestPermission()
  notificationPermission.value = result
  
  if (result === 'granted') {
    settingsStore.toggleNotifications(true)
  } else {
    settingsStore.toggleNotifications(false)
  }
}

function handleAddCustomStageClick() {
  editingCustomStage.value = null
  showCustomStageForm.value = true
}

function handleEditCustomStageClick(stage: CustomStage) {
  editingCustomStage.value = { ...stage }
  showCustomStageForm.value = true
}

function handleDeleteCustomStageClick(stageId: string) {
  const isUsed = positionStore.positions.some(
    p => p.currentCustomStageId === stageId || 
         p.stages.some(s => s.customStageId === stageId)
  )
  
  if (isUsed) {
    alert('该自定义阶段正在使用中，无法删除')
    return
  }
  
  if (confirm('确定要删除这个自定义阶段吗？')) {
    positionStore.deleteCustomStage(stageId)
  }
}

function handleCustomStageSubmit() {
  if (!customStageForm.value.name.trim()) {
    alert('阶段名称不能为空')
    return
  }

  if (editingCustomStage.value) {
    positionStore.updateCustomStage(editingCustomStage.value.id, customStageForm.value)
  } else {
    positionStore.addCustomStage(customStageForm.value.name, customStageForm.value.description)
  }

  showCustomStageForm.value = false
  editingCustomStage.value = null
}

function handleCustomStageCancel() {
  showCustomStageForm.value = false
  editingCustomStage.value = null
}

function clearAllData() {
  if (confirm('确定要清除所有数据吗？此操作不可恢复！')) {
    if (confirm('再次确认：清除所有数据（公司、职位、面试阶段）？')) {
      localStorage.clear()
      window.location.reload()
    }
  }
}

checkNotificationPermission()
</script>

<template>
  <div class="space-y-6">
    <h2 class="text-2xl font-bold text-gray-800">设置</h2>

    <div class="bg-white p-6 rounded-lg shadow">
      <h3 class="text-lg font-semibold mb-4">通知设置</h3>
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-medium text-gray-800">浏览器通知</p>
            <p class="text-sm text-gray-500">面试前1天/2小时发送提醒通知</p>
          </div>
          <div class="flex items-center gap-3">
            <span
              :class="[
                'text-xs px-2 py-1 rounded',
                notificationPermission === 'granted'
                  ? 'bg-green-100 text-green-800'
                  : notificationPermission === 'denied'
                  ? 'bg-red-100 text-red-800'
                  : 'bg-yellow-100 text-yellow-800'
              ]"
            >
              {{ notificationPermission === 'granted' ? '已授权' : notificationPermission === 'denied' ? '已拒绝' : '未授权' }}
            </span>
            <button
              v-if="notificationPermission !== 'granted'"
              @click="requestNotificationPermission"
              class="px-3 py-1.5 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
            >
              请求权限
            </button>
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t">
          <div>
            <p class="font-medium text-gray-800">默认提醒 - 面试前1天</p>
            <p class="text-sm text-gray-500">添加新面试阶段时自动设置</p>
          </div>
          <button
            @click="settingsStore.updateSettings({ defaultReminderOneDay: !settingsStore.settings.defaultReminderOneDay })"
            :class="[
              'w-12 h-6 rounded-full transition-colors',
              settingsStore.settings.defaultReminderOneDay ? 'bg-purple-600' : 'bg-gray-300'
            ]"
          >
            <span
              :class="[
                'inline-block w-5 h-5 bg-white rounded-full transform transition-transform',
                settingsStore.settings.defaultReminderOneDay ? 'translate-x-6' : 'translate-x-0.5'
              ]"
            ></span>
          </button>
        </div>

        <div class="flex items-center justify-between">
          <div>
            <p class="font-medium text-gray-800">默认提醒 - 面试前2小时</p>
            <p class="text-sm text-gray-500">添加新面试阶段时自动设置</p>
          </div>
          <button
            @click="settingsStore.updateSettings({ defaultReminderTwoHours: !settingsStore.settings.defaultReminderTwoHours })"
            :class="[
              'w-12 h-6 rounded-full transition-colors',
              settingsStore.settings.defaultReminderTwoHours ? 'bg-purple-600' : 'bg-gray-300'
            ]"
          >
            <span
              :class="[
                'inline-block w-5 h-5 bg-white rounded-full transform transition-transform',
                settingsStore.settings.defaultReminderTwoHours ? 'translate-x-6' : 'translate-x-0.5'
              ]"
            ></span>
          </button>
        </div>
      </div>
    </div>

    <div class="bg-white p-6 rounded-lg shadow">
      <div class="flex justify-between items-center mb-4">
        <h3 class="text-lg font-semibold">自定义面试阶段</h3>
        <button
          @click="handleAddCustomStageClick"
          class="px-3 py-1.5 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
        >
          添加阶段
        </button>
      </div>

      <div v-if="showCustomStageForm" class="p-4 bg-gray-50 rounded-lg mb-4">
        <h4 class="font-medium text-gray-800 mb-3">
          {{ editingCustomStage ? '编辑阶段' : '添加阶段' }}
        </h4>
        <div class="space-y-3">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              阶段名称 <span class="text-red-500">*</span>
            </label>
            <input
              v-model="customStageForm.name"
              type="text"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="例如：笔试、群面、VP面"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">
              描述
            </label>
            <textarea
              v-model="customStageForm.description"
              rows="2"
              class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
              placeholder="阶段描述（可选）"
            ></textarea>
          </div>
          <div class="flex gap-2">
            <button
              @click="handleCustomStageSubmit"
              class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
            >
              保存
            </button>
            <button
              @click="handleCustomStageCancel"
              class="px-4 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 transition-colors"
            >
              取消
            </button>
          </div>
        </div>
      </div>

      <div v-if="positionStore.customStages.length > 0" class="space-y-2">
        <div
          v-for="stage in positionStore.customStages"
          :key="stage.id"
          class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
        >
          <div>
            <p class="font-medium text-gray-800">{{ stage.name }}</p>
            <p v-if="stage.description" class="text-sm text-gray-500">
              {{ stage.description }}
            </p>
          </div>
          <div class="flex gap-2">
            <button
              @click="handleEditCustomStageClick(stage)"
              class="px-2 py-1 text-xs text-purple-600 border border-purple-600 rounded hover:bg-purple-50 transition-colors"
            >
              编辑
            </button>
            <button
              @click="handleDeleteCustomStageClick(stage.id)"
              class="px-2 py-1 text-xs text-red-600 border border-red-600 rounded hover:bg-red-50 transition-colors"
            >
              删除
            </button>
          </div>
        </div>
      </div>
      <div v-else class="text-center py-8 text-gray-500">
        <p>暂无自定义阶段</p>
        <p class="text-sm mt-1">标准阶段包括：简历投递、HR筛选、技术面、终面、Offer、入职、被拒</p>
      </div>
    </div>

    <div class="bg-white p-6 rounded-lg shadow">
      <h3 class="text-lg font-semibold mb-4">数据管理</h3>
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <div>
            <p class="font-medium text-gray-800">清除所有数据</p>
            <p class="text-sm text-gray-500">清除所有公司、职位、面试阶段数据</p>
          </div>
          <button
            @click="clearAllData"
            class="px-3 py-1.5 text-sm bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
          >
            清除数据
          </button>
        </div>
      </div>
    </div>

    <div class="bg-white p-6 rounded-lg shadow">
      <h3 class="text-lg font-semibold mb-4">关于</h3>
      <div class="text-sm text-gray-600 space-y-2">
        <p>求职全流程管理工具 v1.0.0</p>
        <p>技术栈：Vue 3 + TypeScript + Pinia + Tailwind CSS + ECharts + dayjs</p>
        <p>数据存储：浏览器 LocalStorage（数据仅保存在当前浏览器）</p>
      </div>
    </div>
  </div>
</template>
