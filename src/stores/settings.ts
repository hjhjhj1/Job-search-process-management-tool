import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { AppSettings } from '../types'
import { localStorageService } from '../utils/localStorage'

export const useSettingsStore = defineStore('settings', () => {
  const settings = ref<AppSettings>(localStorageService.getSettings())

  function loadSettings() {
    settings.value = localStorageService.getSettings()
  }

  function updateSettings(updates: Partial<AppSettings>) {
    settings.value = localStorageService.updateSettings(updates)
  }

  function toggleNotifications(enabled: boolean) {
    updateSettings({ notificationsEnabled: enabled })
  }

  function toggleTheme(theme: 'light' | 'dark') {
    updateSettings({ theme })
    document.documentElement.classList.toggle('dark', theme === 'dark')
  }

  function initTheme() {
    document.documentElement.classList.toggle('dark', settings.value.theme === 'dark')
  }

  return {
    settings,
    loadSettings,
    updateSettings,
    toggleNotifications,
    toggleTheme,
    initTheme,
  }
})
