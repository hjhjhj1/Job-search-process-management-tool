<script setup lang="ts">
import { computed } from 'vue'
import { usePositionStore } from '../stores/position'

const positionStore = usePositionStore()

const props = defineProps<{
  activePage?: string
}>()

const emit = defineEmits<{
  (e: 'navigate', page: string): void
}>()

const upcomingCount = computed(() => positionStore.upcomingInterviews.length)

function handleNav(page: string) {
  emit('navigate', page)
}
</script>

<template>
  <nav class="bg-white shadow-lg sticky top-0 z-50">
    <div class="max-w-7xl mx-auto px-4">
      <div class="flex justify-between items-center h-16">
        <div class="flex items-center">
          <span class="text-xl font-bold text-purple-600">求职管理</span>
        </div>
        <div class="flex space-x-4">
          <button
            @click="handleNav('dashboard')"
            :class="[
              'px-3 py-2 rounded-md text-sm font-medium transition-colors',
              activePage === 'dashboard'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            ]"
          >
            仪表盘
          </button>
          <button
            @click="handleNav('companies')"
            :class="[
              'px-3 py-2 rounded-md text-sm font-medium transition-colors',
              activePage === 'companies'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            ]"
          >
            公司管理
          </button>
          <button
            @click="handleNav('positions')"
            :class="[
              'px-3 py-2 rounded-md text-sm font-medium transition-colors',
              activePage === 'positions'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            ]"
          >
            职位追踪
          </button>
          <button
            @click="handleNav('schedule')"
            :class="[
              'px-3 py-2 rounded-md text-sm font-medium transition-colors relative',
              activePage === 'schedule'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            ]"
          >
            面试安排
            <span
              v-if="upcomingCount > 0"
              class="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center"
            >
              {{ upcomingCount }}
            </span>
          </button>
          <button
            @click="handleNav('settings')"
            :class="[
              'px-3 py-2 rounded-md text-sm font-medium transition-colors',
              activePage === 'settings'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            ]"
          >
            设置
          </button>
        </div>
      </div>
    </div>
  </nav>
</template>
