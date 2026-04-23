<script setup lang="ts">
import { ref, computed } from 'vue'
import { useCompanyStore } from '../stores/company'
import { usePositionStore } from '../stores/position'
import type { Company } from '../types'
import CompanyForm from '../components/CompanyForm.vue'

const companyStore = useCompanyStore()
const positionStore = usePositionStore()

const showForm = ref(false)
const editingCompany = ref<Company | null>(null)
const searchTerm = ref('')

const filteredCompanies = computed(() => {
  if (!searchTerm.value) {
    return companyStore.companies
  }
  const term = searchTerm.value.toLowerCase()
  return companyStore.companies.filter(
    c => c.name.toLowerCase().includes(term) || c.industry.toLowerCase().includes(term)
  )
})

function getPositionCount(companyId: string) {
  return positionStore.getPositionsByCompany(companyId).length
}

function handleAddClick() {
  editingCompany.value = null
  showForm.value = true
}

function handleEditClick(company: Company) {
  editingCompany.value = { ...company }
  showForm.value = true
}

function handleDeleteClick(companyId: string) {
  const count = getPositionCount(companyId)
  if (count > 0) {
    alert(`该公司下还有 ${count} 个职位，请先删除这些职位`)
    return
  }
  if (confirm('确定要删除这个公司吗？')) {
    companyStore.deleteCompany(companyId)
  }
}

function handleSubmit(companyData: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) {
  if (editingCompany.value) {
    companyStore.updateCompany(editingCompany.value.id, companyData)
  } else {
    companyStore.addCompany(companyData)
  }
  showForm.value = false
  editingCompany.value = null
}

function handleCancel() {
  showForm.value = false
  editingCompany.value = null
}
</script>

<template>
  <div class="space-y-6">
    <div class="flex justify-between items-center">
      <h2 class="text-2xl font-bold text-gray-800">公司管理</h2>
      <button
        @click="handleAddClick"
        class="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
      >
        添加公司
      </button>
    </div>

    <div class="flex gap-4">
      <input
        v-model="searchTerm"
        type="text"
        placeholder="搜索公司名称或行业..."
        class="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500"
      />
    </div>

    <div v-if="showForm" class="bg-gray-50 p-6 rounded-lg">
      <CompanyForm
        :model-value="editingCompany"
        @submit="handleSubmit"
        @cancel="handleCancel"
      />
    </div>

    <div v-else-if="filteredCompanies.length > 0" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      <div
        v-for="company in filteredCompanies"
        :key="company.id"
        class="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow"
      >
        <div class="flex justify-between items-start mb-4">
          <h3 class="text-lg font-semibold text-gray-800">{{ company.name }}</h3>
          <span class="text-sm text-gray-500">
            {{ getPositionCount(company.id) }} 个职位
          </span>
        </div>
        <div class="space-y-2 text-sm text-gray-600">
          <div v-if="company.industry">
            <span class="font-medium">行业：</span>
            {{ company.industry }}
          </div>
          <div v-if="company.website">
            <span class="font-medium">官网：</span>
            <a :href="company.website" target="_blank" class="text-purple-600 hover:underline">
              {{ company.website }}
            </a>
          </div>
          <div v-if="company.contact">
            <span class="font-medium">联系方式：</span>
            {{ company.contact }}
          </div>
          <div v-if="company.notes">
            <span class="font-medium">备注：</span>
            {{ company.notes }}
          </div>
        </div>
        <div class="flex gap-2 mt-4 pt-4 border-t">
          <button
            @click="handleEditClick(company)"
            class="flex-1 px-3 py-1.5 text-sm text-purple-600 border border-purple-600 rounded hover:bg-purple-50 transition-colors"
          >
            编辑
          </button>
          <button
            @click="handleDeleteClick(company.id)"
            class="flex-1 px-3 py-1.5 text-sm text-red-600 border border-red-600 rounded hover:bg-red-50 transition-colors"
          >
            删除
          </button>
        </div>
      </div>
    </div>

    <div v-else class="bg-white p-12 rounded-lg shadow text-center">
      <p class="text-gray-500 text-lg">暂无公司数据</p>
      <p class="text-gray-400 text-sm mt-2">点击上方按钮添加第一个公司</p>
    </div>
  </div>
</template>
