/**
 * 应用设置全局状态管理（Zustand）
 */

import { create } from 'zustand'
import Taro from '@tarojs/taro'

interface SettingsState {
  dailyPush: boolean
  eventReminder: boolean
  darkMode: boolean

  toggleDailyPush: () => void
  toggleEventReminder: () => void
  toggleDarkMode: () => void
  initSettings: () => void
}

export const useSettingsStore = create<SettingsState>((set) => ({
  dailyPush: false,
  eventReminder: false,
  darkMode: false,

  toggleDailyPush: () => {
    const next = !useSettingsStore.getState().dailyPush
    Taro.setStorageSync('setting_dailyPush', next)
    set({ dailyPush: next })
  },

  toggleEventReminder: () => {
    const next = !useSettingsStore.getState().eventReminder
    Taro.setStorageSync('setting_eventReminder', next)
    set({ eventReminder: next })
  },

  toggleDarkMode: () => {
    const next = !useSettingsStore.getState().darkMode
    Taro.setStorageSync('setting_darkMode', next)
    set({ darkMode: next })
  },

  initSettings: () => {
    set({
      dailyPush: !!Taro.getStorageSync('setting_dailyPush'),
      eventReminder: !!Taro.getStorageSync('setting_eventReminder'),
      darkMode: !!Taro.getStorageSync('setting_darkMode'),
    })
  },
}))
