import type { Company, Position, CustomStage, AppSettings } from '../types'

const KEY_PREFIX = 'job_search_'

const keys = {
  companies: `${KEY_PREFIX}companies`,
  positions: `${KEY_PREFIX}positions`,
  customStages: `${KEY_PREFIX}custom_stages`,
  settings: `${KEY_PREFIX}settings`,
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function getItem<T>(key: string, defaultValue: T): T {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch {
    return defaultValue
  }
}

function setItem<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (error) {
    console.error('Error saving to localStorage:', error)
  }
}

function removeItem(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.error('Error removing from localStorage:', error)
  }
}

export const localStorageService = {
  generateId,

  getCompanies(): Company[] {
    return getItem<Company[]>(keys.companies, [])
  },

  getCompanyById(id: string): Company | undefined {
    return this.getCompanies().find(c => c.id === id)
  },

  saveCompany(company: Omit<Company, 'id' | 'createdAt' | 'updatedAt'>): Company {
    const companies = this.getCompanies()
    const now = new Date().toISOString()
    const newCompany: Company = {
      ...company,
      id: generateId(),
      createdAt: now,
      updatedAt: now,
    }
    companies.push(newCompany)
    setItem(keys.companies, companies)
    return newCompany
  },

  updateCompany(id: string, updates: Partial<Omit<Company, 'id' | 'createdAt'>>): Company | null {
    const companies = this.getCompanies()
    const index = companies.findIndex(c => c.id === id)
    if (index === -1) return null
    
    companies[index] = {
      ...companies[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    setItem(keys.companies, companies)
    return companies[index]
  },

  deleteCompany(id: string): boolean {
    const companies = this.getCompanies()
    const filtered = companies.filter(c => c.id !== id)
    if (filtered.length === companies.length) return false
    setItem(keys.companies, filtered)
    return true
  },

  getPositions(): Position[] {
    return getItem<Position[]>(keys.positions, [])
  },

  getPositionById(id: string): Position | undefined {
    return this.getPositions().find(p => p.id === id)
  },

  getPositionsByCompany(companyId: string): Position[] {
    return this.getPositions().filter(p => p.companyId === companyId)
  },

  savePosition(position: Omit<Position, 'id' | 'stages' | 'createdAt' | 'updatedAt'>): Position {
    const positions = this.getPositions()
    const now = new Date().toISOString()
    const newPosition: Position = {
      ...position,
      id: generateId(),
      stages: [],
      createdAt: now,
      updatedAt: now,
    }
    positions.push(newPosition)
    setItem(keys.positions, positions)
    return newPosition
  },

  updatePosition(id: string, updates: Partial<Omit<Position, 'id' | 'createdAt'>>): Position | null {
    const positions = this.getPositions()
    const index = positions.findIndex(p => p.id === id)
    if (index === -1) return null
    
    positions[index] = {
      ...positions[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    }
    setItem(keys.positions, positions)
    return positions[index]
  },

  deletePosition(id: string): boolean {
    const positions = this.getPositions()
    const filtered = positions.filter(p => p.id !== id)
    if (filtered.length === positions.length) return false
    setItem(keys.positions, filtered)
    return true
  },

  getCustomStages(): CustomStage[] {
    return getItem<CustomStage[]>(keys.customStages, [])
  },

  getCustomStageById(id: string): CustomStage | undefined {
    return this.getCustomStages().find(s => s.id === id)
  },

  saveCustomStage(stage: Omit<CustomStage, 'id' | 'createdAt'>): CustomStage {
    const stages = this.getCustomStages()
    const now = new Date().toISOString()
    const newStage: CustomStage = {
      ...stage,
      id: generateId(),
      createdAt: now,
    }
    stages.push(newStage)
    setItem(keys.customStages, stages)
    return newStage
  },

  updateCustomStage(id: string, updates: Partial<Omit<CustomStage, 'id' | 'createdAt'>>): CustomStage | null {
    const stages = this.getCustomStages()
    const index = stages.findIndex(s => s.id === id)
    if (index === -1) return null
    
    stages[index] = {
      ...stages[index],
      ...updates,
    }
    setItem(keys.customStages, stages)
    return stages[index]
  },

  deleteCustomStage(id: string): boolean {
    const stages = this.getCustomStages()
    const filtered = stages.filter(s => s.id !== id)
    if (filtered.length === stages.length) return false
    setItem(keys.customStages, filtered)
    return true
  },

  getSettings(): AppSettings {
    return getItem<AppSettings>(keys.settings, {
      notificationsEnabled: true,
      defaultReminderOneDay: true,
      defaultReminderTwoHours: true,
      theme: 'light',
    })
  },

  updateSettings(updates: Partial<AppSettings>): AppSettings {
    const settings = this.getSettings()
    const updated = { ...settings, ...updates }
    setItem(keys.settings, updated)
    return updated
  },

  clearAll(): void {
    Object.values(keys).forEach(key => removeItem(key))
  },
}
