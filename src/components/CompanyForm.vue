<script setup lang="ts">
import { ref, watch } from 'vue'
import type { Company } from '../types'

const props = defineProps<{
  modelValue?: Company | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: Company | null): void
  (e: 'submit', value: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>): void
  (e: 'cancel'): void
}>()

const form = ref({
  name: '',
  industry: '',
  website: '',
  contact: '',
  notes: '',
})

watch(
  () => props.modelValue,
  (value) => {
    if (value) {
      form.value = {
        name: value.name,
        industry: value.industry,
        website: value.website,
        contact: value.contact,
        notes: value.notes,
      }
    } else {
      form.value = {
        name: '',
        industry: '',
        website: '',
        contact: '',
        notes: '',
      }
    }
  },
  { immediate: true }
)

function handleSubmit() {
  if (!form.value.name.trim()) {
    alert('公司名称不能为空')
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
      {{ modelValue ? '编辑公司' : '添加公司' }}
    </h3>
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          公司名称 <span class="text-red-500">*</span>
        </label>
        <input
          v-model="form.name"
          type="text"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="请输入公司名称"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          行业
        </label>
        <input
          v-model="form.industry"
          type="text"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="例如：互联网、金融、教育"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          官网地址
        </label>
        <input
          v-model="form.website"
          type="url"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="https://"
        />
      </div>
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          联系方式
        </label>
        <input
          v-model="form.contact"
          type="text"
          class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
          placeholder="HR电话、邮箱等"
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
          placeholder="公司介绍、文化、薪资范围等"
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
