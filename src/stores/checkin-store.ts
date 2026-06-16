/**
 * 每日签到系统（Zustand）
 * 连续签到 + 签到奖励
 */

import { create } from 'zustand'
import Taro from '@tarojs/taro'
import { format, subDays, isAfter, startOfDay, differenceInCalendarDays } from 'date-fns'

/** 单日签到记录 */
export interface CheckinRecord {
  date: string // yyyy-MM-dd
  timestamp: number
}

/** 签到奖励配置 */
export interface CheckinReward {
  day: number
  title: string
  icon: string
  unlocked: boolean
}

/** 签到状态 */
interface CheckinState {
  records: CheckinRecord[]
  totalCheckins: number
  streak: number
  todayChecked: boolean
  rewards: CheckinReward[]

  // Actions
  initCheckin: () => void
  checkin: () => boolean // returns true if first checkin today
  getWeekRecords: (referenceDate?: string) => CheckinRecord[]
  getMonthRecords: (yearMonth?: string) => CheckinRecord[] // yyyy-MM
}

/** 奖励配置：连续签到奖励 */
const REWARD_CONFIG: Omit<CheckinReward, 'unlocked'>[] = [
  { day: 3, title: '运势祝福', icon: '⭐' },
  { day: 7, title: '月相运势解读', icon: '🌙' },
  { day: 14, title: '深度星盘分析', icon: '🔮' },
  { day: 30, title: '命运先知体验卡', icon: '👑' },
]

function calculateStreak(records: CheckinRecord[]): number {
  if (records.length === 0) return 0
  const sorted = [...records]
    .sort((a, b) => b.timestamp - a.timestamp)
    .map(r => startOfDay(new Date(r.date)))

  let streak = 1
  for (let i = 0; i < sorted.length - 1; i++) {
    const diff = differenceInCalendarDays(sorted[i], sorted[i + 1])
    if (diff === 1) {
      streak++
    } else {
      break
    }
  }
  return streak
}

const STORAGE_KEY = 'user_checkin_data'

export const useCheckinStore = create<CheckinState>((set, get) => ({
  records: [],
  totalCheckins: 0,
  streak: 0,
  todayChecked: false,
  rewards: [],

  initCheckin: () => {
    try {
      const data = Taro.getStorageSync(STORAGE_KEY)
      if (data) {
        const records: CheckinRecord[] = data.records || []
        const today = format(new Date(), 'yyyy-MM-dd')
        const todayChecked = records.some(r => r.date === today)
        const streak = calculateStreak(records)

        // 计算奖励解锁状态
        const rewards = REWARD_CONFIG.map(r => ({
          ...r,
          unlocked: streak >= r.day,
        }))

        set({
          records,
          totalCheckins: records.length,
          streak,
          todayChecked,
          rewards,
        })
      } else {
        set({ rewards: REWARD_CONFIG.map(r => ({ ...r, unlocked: false })) })
      }
    } catch (e) {
      console.error('[CheckinStore] initCheckin error:', e)
    }
  },

  checkin: (): boolean => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const records = get().records

    // 已签到
    if (records.some(r => r.date === today)) return false

    const newRecord: CheckinRecord = {
      date: today,
      timestamp: Date.now(),
    }
    const newRecords = [...records, newRecord]
    const streak = calculateStreak(newRecords)
    const rewards = REWARD_CONFIG.map(r => ({
      ...r,
      unlocked: streak >= r.day,
    }))

    const updates = {
      records: newRecords,
      totalCheckins: newRecords.length,
      streak,
      todayChecked: true,
      rewards,
    }

    set(updates)
    Taro.setStorageSync(STORAGE_KEY, { records: newRecords })
    return true
  },

  getWeekRecords: (referenceDate?: string): CheckinRecord[] => {
    const ref = referenceDate ? new Date(referenceDate) : new Date()
    const weekStart = subDays(ref, ref.getDay())
    return get().records.filter(r => {
      const d = new Date(r.date)
      return isAfter(d, subDays(weekStart, 1)) && !isAfter(d, new Date(weekStart.getTime() + 7 * 86400000))
    })
  },

  getMonthRecords: (yearMonth?: string): CheckinRecord[] => {
    const prefix = yearMonth || format(new Date(), 'yyyy-MM')
    return get().records.filter(r => r.date.startsWith(prefix))
  },
}))
