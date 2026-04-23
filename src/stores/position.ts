import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import dayjs from 'dayjs'
import type { Position, InterviewStage, CustomStage, StandardStageType } from '../types'
import { localStorageService } from '../utils/localStorage'
import { notificationService } from '../utils/notification'
import { STANDARD_STAGE_ORDER, STANDARD_STAGE_LABELS } from '../types'

export const usePositionStore = defineStore('position', () => {
  const positions = ref<Position[]>(localStorageService.getPositions())
  const customStages = ref<CustomStage[]>(localStorageService.getCustomStages())
  const reminderCheckInterval = ref<number | null>(null)

  const allStages = computed(() => {
    const stages: Array<{ type: 'standard' | 'custom'; value: string; label: string }> = []
    
    STANDARD_STAGE_ORDER.forEach(stage => {
      stages.push({
        type: 'standard',
        value: stage,
        label: STANDARD_STAGE_LABELS[stage],
      })
    })
    
    customStages.value.forEach(stage => {
      stages.push({
        type: 'custom',
        value: stage.id,
        label: stage.name,
      })
    })
    
    return stages
  })

  const activePositions = computed(() => 
    positions.value.filter(p => 
      p.currentStage !== 'REJECTED' && p.currentStage !== 'HIRED'
    )
  )

  const upcomingInterviews = computed(() => {
    const allStages: InterviewStage[] = []
    positions.value.forEach(p => {
      allStages.push(...p.stages)
    })
    return notificationService.getUpcomingInterviews(allStages, positions.value)
  })

  function loadPositions() {
    positions.value = localStorageService.getPositions()
    customStages.value = localStorageService.getCustomStages()
  }

  function getPositionById(id: string) {
    return positions.value.find(p => p.id === id)
  }

  function getPositionsByCompany(companyId: string) {
    return positions.value.filter(p => p.companyId === companyId)
  }

  function addPosition(position: Omit<Position, 'id' | 'stages' | 'createdAt' | 'updatedAt'>) {
    const newPosition = localStorageService.savePosition(position)
    positions.value.push(newPosition)
    return newPosition
  }

  function updatePosition(id: string, updates: Partial<Omit<Position, 'id' | 'createdAt'>>) {
    const updated = localStorageService.updatePosition(id, updates)
    if (updated) {
      const index = positions.value.findIndex(p => p.id === id)
      if (index !== -1) {
        positions.value[index] = updated
      }
    }
    return updated
  }

  function deletePosition(id: string) {
    const success = localStorageService.deletePosition(id)
    if (success) {
      positions.value = positions.value.filter(p => p.id !== id)
    }
    return success
  }

  function addInterviewStage(
    positionId: string,
    stageData: {
      stageType: StandardStageType | 'CUSTOM'
      customStageId?: string
      date: string
      notes: string
      reminderOneDay?: boolean
      reminderTwoHours?: boolean
    }
  ) {
    const position = positions.value.find(p => p.id === positionId)
    if (!position) return null

    const now = dayjs().toISOString()
    const newStage: InterviewStage = {
      id: localStorageService.generateId(),
      positionId,
      stageType: stageData.stageType,
      customStageId: stageData.customStageId,
      date: stageData.date,
      notes: stageData.notes,
      completed: false,
      reminder: null,
      createdAt: now,
      updatedAt: now,
    }

    if (stageData.reminderOneDay) {
      newStage.reminder = notificationService.createReminderForInterview(
        newStage,
        'ONE_DAY_BEFORE'
      )
    }
    if (stageData.reminderTwoHours) {
      const twoHourReminder = notificationService.createReminderForInterview(
        newStage,
        'TWO_HOURS_BEFORE'
      )
      if (!newStage.reminder) {
        newStage.reminder = twoHourReminder
      }
    }

    position.stages.push(newStage)
    
    position.currentStage = stageData.stageType === 'CUSTOM' ? 'CUSTOM' : stageData.stageType
    position.currentCustomStageId = stageData.customStageId
    position.updatedAt = dayjs().toISOString()

    localStorageService.updatePosition(positionId, {
      stages: position.stages,
      currentStage: position.currentStage,
      currentCustomStageId: position.currentCustomStageId,
      updatedAt: position.updatedAt,
    })

    return newStage
  }

  function updateInterviewStage(
    positionId: string,
    stageId: string,
    updates: Partial<Omit<InterviewStage, 'id' | 'positionId' | 'createdAt'>>
  ) {
    const position = positions.value.find(p => p.id === positionId)
    if (!position) return null

    const stageIndex = position.stages.findIndex(s => s.id === stageId)
    if (stageIndex === -1) return null

    position.stages[stageIndex] = {
      ...position.stages[stageIndex],
      ...updates,
      updatedAt: dayjs().toISOString(),
    }

    position.updatedAt = dayjs().toISOString()
    localStorageService.updatePosition(positionId, {
      stages: position.stages,
      updatedAt: position.updatedAt,
    })

    return position.stages[stageIndex]
  }

  function deleteInterviewStage(positionId: string, stageId: string) {
    const position = positions.value.find(p => p.id === positionId)
    if (!position) return false

    const filtered = position.stages.filter(s => s.id !== stageId)
    if (filtered.length === position.stages.length) return false

    position.stages = filtered
    position.updatedAt = dayjs().toISOString()
    
    localStorageService.updatePosition(positionId, {
      stages: position.stages,
      updatedAt: position.updatedAt,
    })

    return true
  }

  function addCustomStage(name: string, description: string) {
    const newStage = localStorageService.saveCustomStage({ name, description })
    customStages.value.push(newStage)
    return newStage
  }

  function updateCustomStage(id: string, updates: Partial<Omit<CustomStage, 'id' | 'createdAt'>>) {
    const updated = localStorageService.updateCustomStage(id, updates)
    if (updated) {
      const index = customStages.value.findIndex(s => s.id === id)
      if (index !== -1) {
        customStages.value[index] = updated
      }
    }
    return updated
  }

  function deleteCustomStage(id: string) {
    const success = localStorageService.deleteCustomStage(id)
    if (success) {
      customStages.value = customStages.value.filter(s => s.id !== id)
    }
    return success
  }

  function startReminderCheck() {
    if (reminderCheckInterval.value) {
      window.clearInterval(reminderCheckInterval.value)
    }
    
    reminderCheckInterval.value = window.setInterval(() => {
      const allStages: InterviewStage[] = []
      positions.value.forEach(p => {
        allStages.push(...p.stages)
      })
      
      notificationService.checkAndSendReminders(allStages, positions.value)
      
      const hasUpdates = allStages.some(s => s.reminder?.sent)
      if (hasUpdates) {
        localStorageService.updatePosition = function(id, updates) {
          const positions = localStorageService.getPositions()
          const index = positions.findIndex(p => p.id === id)
          if (index === -1) return null
          
          positions[index] = {
            ...positions[index],
            ...updates,
            updatedAt: new Date().toISOString(),
          }
          
          return positions[index]
        }
      }
    }, 60000)
  }

  function stopReminderCheck() {
    if (reminderCheckInterval.value) {
      window.clearInterval(reminderCheckInterval.value)
      reminderCheckInterval.value = null
    }
  }

  return {
    positions,
    customStages,
    allStages,
    activePositions,
    upcomingInterviews,
    loadPositions,
    getPositionById,
    getPositionsByCompany,
    addPosition,
    updatePosition,
    deletePosition,
    addInterviewStage,
    updateInterviewStage,
    deleteInterviewStage,
    addCustomStage,
    updateCustomStage,
    deleteCustomStage,
    startReminderCheck,
    stopReminderCheck,
  }
})
