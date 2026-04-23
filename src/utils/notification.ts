import dayjs from 'dayjs'
import isBetween from 'dayjs/plugin/isBetween'
import type { InterviewStage, Position, Reminder } from '../types'

dayjs.extend(isBetween)

export const notificationService = {
  requestPermission(): Promise<NotificationPermission> {
    if (!('Notification' in window)) {
      return Promise.resolve('denied')
    }
    return Notification.requestPermission()
  },

  hasPermission(): boolean {
    return 'Notification' in window && Notification.permission === 'granted'
  },

  sendNotification(title: string, options?: NotificationOptions): Notification | null {
    if (!this.hasPermission()) return null
    return new Notification(title, {
      ...options,
      icon: '/vite.svg',
    })
  },

  createReminderForInterview(stage: InterviewStage, reminderType: 'ONE_DAY_BEFORE' | 'TWO_HOURS_BEFORE'): Reminder | null {
    const stageDate = dayjs(stage.date)
    const now = dayjs()
    
    let reminderTime: dayjs.Dayjs
    if (reminderType === 'ONE_DAY_BEFORE') {
      reminderTime = stageDate.subtract(1, 'day')
    } else {
      reminderTime = stageDate.subtract(2, 'hour')
    }
    
    if (reminderTime.isBefore(now)) {
      return null
    }
    
    return {
      id: `${stage.id}-${reminderType}`,
      interviewStageId: stage.id,
      reminderType,
      reminderTime: reminderTime.toISOString(),
      sent: false,
      createdAt: now.toISOString(),
    }
  },

  checkAndSendReminders(stages: InterviewStage[], positions: Position[]): void {
    if (!this.hasPermission()) return
    
    const now = dayjs()
    
    for (const stage of stages) {
      if (!stage.reminder || stage.reminder.sent) continue
      
      const reminderTime = dayjs(stage.reminder.reminderTime)
      
      if (now.isBetween(reminderTime.subtract(5, 'minute'), reminderTime.add(5, 'minute'))) {
        const position = positions.find(p => p.id === stage.positionId)
        if (!position) continue
        
        const message = stage.reminder.reminderType === 'ONE_DAY_BEFORE'
          ? `明天有面试：${position.title} - ${position.companyId}`
          : `2小时后有面试：${position.title} - ${position.companyId}`
        
        this.sendNotification('面试提醒', { body: message })
        
        stage.reminder.sent = true
      }
    }
  },

  getUpcomingInterviews(stages: InterviewStage[], positions: Position[]): Array<{ stage: InterviewStage; position: Position }> {
    const now = dayjs()
    const upcoming: Array<{ stage: InterviewStage; position: Position }> = []
    
    for (const stage of stages) {
      if (stage.completed) continue
      
      const stageDate = dayjs(stage.date)
      if (stageDate.isAfter(now)) {
        const position = positions.find(p => p.id === stage.positionId)
        if (position) {
          upcoming.push({ stage, position })
        }
      }
    }
    
    return upcoming.sort((a, b) => 
      dayjs(a.stage.date).valueOf() - dayjs(b.stage.date).valueOf()
    )
  },

  getTimeUntilInterview(stage: { date: string }): string {
    const now = dayjs()
    const stageDate = dayjs(stage.date)
    
    if (stageDate.isBefore(now)) {
      return '已过期'
    }
    
    const days = stageDate.diff(now, 'day')
    const hours = stageDate.diff(now, 'hour') % 24
    const minutes = stageDate.diff(now, 'minute') % 60
    
    if (days > 0) {
      return `${days}天${hours}小时`
    } else if (hours > 0) {
      return `${hours}小时${minutes}分钟`
    } else {
      return `${minutes}分钟`
    }
  },
}
