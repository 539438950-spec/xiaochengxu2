/**
 * 用户成长等级系统（Zustand）
 * XP 经验值 + 等级徽章 + 成长路径
 */

import { create } from 'zustand'
import Taro from '@tarojs/taro'
import { format } from 'date-fns'

/** 等级定义 */
export interface LevelDef {
  level: number
  name: string
  icon: string
  xpRequired: number
  description: string
}

/** XP 获取来源类型 */
export type XPSource = 'checkin' | 'tarot' | 'share' | 'compatibility' | 'calendar_view'

/** XP 获取记录 */
export interface XPRecord {
  source: XPSource
  xp: number
  date: string
  timestamp: number
}

/** 等级系统状态 */
interface LevelState {
  xp: number
  history: XPRecord[]
  lastCheckinDate: string | null
  lastTarotDate: string | null
  lastShareDate: string | null
  lastCompatDate: string | null

  // Computed
  currentLevel: LevelDef
  nextLevel: LevelDef | null
  xpProgress: number // 0-100
  xpToNext: number
  totalDaysActive: number

  // Actions
  initLevel: () => void
  addXP: (source: XPSource, xp?: number) => boolean // returns true if leveled up
  resetLevel: () => void
  getTodayEarnedXP: () => number
}

/** 等级配置表 */
export const LEVELS: LevelDef[] = [
  { level: 1, name: '观星者', icon: '🌟', xpRequired: 0, description: '基础运势 + 星盘' },
  { level: 2, name: '星空学徒', icon: '✨', xpRequired: 200, description: '塔罗抽牌 + 配对' },
  { level: 3, name: '占星达人', icon: '🔮', xpRequired: 500, description: '运势日历 + 深度解读' },
  { level: 4, name: '星象大师', icon: '💫', xpRequired: 1000, description: '月相专属运势解读' },
  { level: 5, name: '命运先知', icon: '👑', xpRequired: 2000, description: '专属星盘主题 + 优先体验' },
]

/** XP 配置 */
export const XP_CONFIG: Record<XPSource, { xp: number; label: string; dailyLimit: number }> = {
  checkin: { xp: 10, label: '每日签到', dailyLimit: 1 },
  tarot: { xp: 20, label: '塔罗抽牌', dailyLimit: 3 },
  share: { xp: 15, label: '分享给好友', dailyLimit: 5 },
  compatibility: { xp: 10, label: '配对查询', dailyLimit: 3 },
  calendar_view: { xp: 5, label: '浏览运势日历', dailyLimit: 1 },
}

const STORAGE_KEY = 'user_level_data'

function getLevel(xp: number): { current: LevelDef; next: LevelDef | null } {
  let current = LEVELS[0]
  let next: LevelDef | null = null
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].xpRequired) {
      current = LEVELS[i]
      next = i < LEVELS.length - 1 ? LEVELS[i + 1] : null
      break
    }
  }
  return { current, next }
}

export const useLevelStore = create<LevelState>((set, get) => ({
  xp: 0,
  history: [],
  lastCheckinDate: null,
  lastTarotDate: null,
  lastShareDate: null,
  lastCompatDate: null,

  get currentLevel() {
    return getLevel(get().xp).current
  },
  get nextLevel() {
    return getLevel(get().xp).next
  },
  get xpProgress() {
    const { xp } = get()
    const { current, next } = getLevel(xp)
    if (!next) return 100
    const range = next.xpRequired - current.xpRequired
    return Math.round(((xp - current.xpRequired) / range) * 100)
  },
  get xpToNext() {
    const { xp } = get()
    const { next } = getLevel(xp)
    return next ? next.xpRequired - xp : 0
  },
  get totalDaysActive() {
    const history = get().history
    const uniqueDays = new Set(history.map(r => r.date))
    return uniqueDays.size
  },

  initLevel: () => {
    try {
      const data = Taro.getStorageSync(STORAGE_KEY)
      if (data) {
        set({
          xp: data.xp || 0,
          history: data.history || [],
          lastCheckinDate: data.lastCheckinDate || null,
          lastTarotDate: data.lastTarotDate || null,
          lastShareDate: data.lastShareDate || null,
          lastCompatDate: data.lastCompatDate || null,
        })
      }
    } catch (e) {
      console.error('[LevelStore] initLevel error:', e)
    }
  },

  addXP: (source: XPSource, xp?: number): boolean => {
    const today = format(new Date(), 'yyyy-MM-dd')
    const config = XP_CONFIG[source]
    const earnedXP = xp ?? config.xp

    // 检查每日上限
    const todayCount = get().history.filter(
      r => r.source === source && r.date === today
    ).length
    if (todayCount >= config.dailyLimit) return false

    const oldLevel = get().currentLevel.level
    const newXP = get().xp + earnedXP
    const record: XPRecord = {
      source,
      xp: earnedXP,
      date: today,
      timestamp: Date.now(),
    }
    const history = [...get().history, record]
    // 只保留最近 200 条记录
    const trimmedHistory = history.length > 200 ? history.slice(-200) : history

    // 更新 lastXxxDate
    const updates: Partial<LevelState> = { xp: newXP, history: trimmedHistory }
    switch (source) {
      case 'checkin': updates.lastCheckinDate = today; break
      case 'tarot': updates.lastTarotDate = today; break
      case 'share': updates.lastShareDate = today; break
      case 'compatibility': updates.lastCompatDate = today; break
    }

    set(updates)
    Taro.setStorageSync(STORAGE_KEY, { ...get(), ...updates })

    const newLevel = get().currentLevel.level
    return newLevel > oldLevel // leveled up
  },

  resetLevel: () => {
    set({
      xp: 0,
      history: [],
      lastCheckinDate: null,
      lastTarotDate: null,
      lastShareDate: null,
      lastCompatDate: null,
    })
    Taro.removeStorageSync(STORAGE_KEY)
  },

  getTodayEarnedXP: () => {
    const today = format(new Date(), 'yyyy-MM-dd')
    return get().history
      .filter(r => r.date === today)
      .reduce((sum, r) => sum + r.xp, 0)
  },
}))
