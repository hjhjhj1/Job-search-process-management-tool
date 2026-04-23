export interface Company {
  id: string
  name: string
  industry: string
  website: string
  contact: string
  notes: string
  createdAt: string
  updatedAt: string
}

export const StandardStage = {
  RESUME_SUBMISSION: 'RESUME_SUBMISSION',
  HR_SCREENING: 'HR_SCREENING',
  TECHNICAL_INTERVIEW: 'TECHNICAL_INTERVIEW',
  FINAL_INTERVIEW: 'FINAL_INTERVIEW',
  OFFER: 'OFFER',
  REJECTED: 'REJECTED',
  HIRED: 'HIRED',
} as const

export type StandardStageType = typeof StandardStage[keyof typeof StandardStage]

export const STANDARD_STAGE_LABELS: Record<StandardStageType, string> = {
  [StandardStage.RESUME_SUBMISSION]: '简历投递',
  [StandardStage.HR_SCREENING]: 'HR筛选',
  [StandardStage.TECHNICAL_INTERVIEW]: '技术面',
  [StandardStage.FINAL_INTERVIEW]: '终面',
  [StandardStage.OFFER]: 'Offer',
  [StandardStage.REJECTED]: '被拒',
  [StandardStage.HIRED]: '入职',
}

export const STANDARD_STAGE_ORDER: StandardStageType[] = [
  StandardStage.RESUME_SUBMISSION,
  StandardStage.HR_SCREENING,
  StandardStage.TECHNICAL_INTERVIEW,
  StandardStage.FINAL_INTERVIEW,
  StandardStage.OFFER,
  StandardStage.HIRED,
  StandardStage.REJECTED,
]

export interface CustomStage {
  id: string
  name: string
  description: string
  createdAt: string
}

export interface InterviewStage {
  id: string
  positionId: string
  stageType: StandardStageType | 'CUSTOM'
  customStageId?: string
  date: string
  notes: string
  completed: boolean
  reminder: Reminder | null
  createdAt: string
  updatedAt: string
}

export interface Reminder {
  id: string
  interviewStageId: string
  reminderType: 'ONE_DAY_BEFORE' | 'TWO_HOURS_BEFORE'
  reminderTime: string
  sent: boolean
  createdAt: string
}

export interface Position {
  id: string
  companyId: string
  title: string
  department: string
  salary: string
  location: string
  jobDescription: string
  requirements: string
  source: string
  link: string
  currentStage: StandardStageType | 'CUSTOM'
  currentCustomStageId?: string
  stages: InterviewStage[]
  notes: string
  createdAt: string
  updatedAt: string
}

export interface GanttTask {
  id: string
  name: string
  start: string
  end: string
  color: string
  positionId: string
  companyId: string
  stage: string
}

export interface AppSettings {
  notificationsEnabled: boolean
  defaultReminderOneDay: boolean
  defaultReminderTwoHours: boolean
  theme: 'light' | 'dark'
}
