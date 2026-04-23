import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Company } from '../types'
import { localStorageService } from '../utils/localStorage'

export const useCompanyStore = defineStore('company', () => {
  const companies = ref<Company[]>(localStorageService.getCompanies())

  const companyOptions = computed(() => 
    companies.value.map(c => ({ value: c.id, label: c.name }))
  )

  function loadCompanies() {
    companies.value = localStorageService.getCompanies()
  }

  function getCompanyById(id: string) {
    return companies.value.find(c => c.id === id)
  }

  function addCompany(company: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>) {
    const newCompany = localStorageService.saveCompany(company)
    companies.value.push(newCompany)
    return newCompany
  }

  function updateCompany(id: string, updates: Partial<Omit<Company, 'id' | 'createdAt'>>) {
    const updated = localStorageService.updateCompany(id, updates)
    if (updated) {
      const index = companies.value.findIndex(c => c.id === id)
      if (index !== -1) {
        companies.value[index] = updated
      }
    }
    return updated
  }

  function deleteCompany(id: string) {
    const success = localStorageService.deleteCompany(id)
    if (success) {
      companies.value = companies.value.filter(c => c.id !== id)
    }
    return success
  }

  return {
    companies,
    companyOptions,
    loadCompanies,
    getCompanyById,
    addCompany,
    updateCompany,
    deleteCompany,
  }
})
