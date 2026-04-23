<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useCompanyStore } from './stores/company'
import { usePositionStore } from './stores/position'
import { useSettingsStore } from './stores/settings'
import { notificationService } from './utils/notification'
import NavBar from './components/NavBar.vue'
import DashboardPage from './pages/DashboardPage.vue'
import CompaniesPage from './pages/CompaniesPage.vue'
import PositionsPage from './pages/PositionsPage.vue'
import SchedulePage from './pages/SchedulePage.vue'
import SettingsPage from './pages/SettingsPage.vue'

const companyStore = useCompanyStore()
const positionStore = usePositionStore()
const settingsStore = useSettingsStore()

const activePage = ref('dashboard')

function handleNavigate(page: string) {
  activePage.value = page
}

onMounted(() => {
  companyStore.loadCompanies()
  positionStore.loadPositions()
  settingsStore.loadSettings()
  settingsStore.initTheme()

  if (settingsStore.settings.notificationsEnabled) {
    notificationService.requestPermission().then(() => {
      positionStore.startReminderCheck()
    })
  }
})

onUnmounted(() => {
  positionStore.stopReminderCheck()
})
</script>

<template>
  <div class="min-h-screen bg-gray-100">
    <NavBar :active-page="activePage" @navigate="handleNavigate" />

    <main class="max-w-7xl mx-auto px-4 py-8">
      <DashboardPage v-if="activePage === 'dashboard'" />
      <CompaniesPage v-else-if="activePage === 'companies'" />
      <PositionsPage v-else-if="activePage === 'positions'" />
      <SchedulePage v-else-if="activePage === 'schedule'" />
      <SettingsPage v-else-if="activePage === 'settings'" />
    </main>
  </div>
</template>
