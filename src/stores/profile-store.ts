/**
 * 用户资料全局状态管理（Zustand）
 * 替代各页面手动 Taro.getStorageSync 操作
 */

import { create } from 'zustand'
import Taro from '@tarojs/taro'
import { withResolvedBirthLocation } from '@/utils/location'

export interface UserProfile {
  id: string
  name: string
  sign: string
  birthDate: string
  birthTime?: string
  birthLocation?: string
  latitude?: number
  longitude?: number
  gender?: string
  createdAt: string
  updatedAt: string
}

function syncLegacyCurrentProfile(profile?: UserProfile | null) {
  if (profile) {
    Taro.setStorageSync('user_profile', profile)
  } else {
    Taro.removeStorageSync('user_profile')
  }
}

interface ProfileState {
  profiles: UserProfile[]
  currentId: string | null

  // Computed
  currentProfile: UserProfile | undefined
  isLoggedIn: boolean

  // Actions
  loadProfiles: () => void
  switchProfile: (id: string) => void
  addProfile: (data: Partial<UserProfile>) => UserProfile
  updateProfile: (id: string, data: Partial<UserProfile>) => UserProfile | null
  deleteProfile: (id: string) => boolean
  clearAll: () => void
}

export const useProfileStore = create<ProfileState>((set, get) => ({
  profiles: [],
  currentId: null,

  get currentProfile() {
    return get().profiles.find(p => p.id === get().currentId)
  },

  get isLoggedIn() {
    return !!get().currentProfile?.sign
  },

  loadProfiles: () => {
    try {
      const profiles: UserProfile[] = Taro.getStorageSync('user_profiles') || []

      // 迁移旧格式数据
      if (profiles.length === 0) {
        const oldProfile = Taro.getStorageSync('user_profile')
        if (oldProfile && oldProfile.name) {
          const migrated: UserProfile = {
            id: 'default_' + Date.now(),
            name: oldProfile.name || '我的资料',
            sign: oldProfile.sign || '',
            birthDate: oldProfile.birthDate || '',
            birthTime: oldProfile.birthTime || '12:00',
            birthLocation: oldProfile.birthLocation || '',
            latitude: oldProfile.latitude || 39.9042,
            longitude: oldProfile.longitude || 116.4074,
            createdAt: oldProfile.createdAt || new Date().toISOString(),
            updatedAt: oldProfile.updatedAt || new Date().toISOString(),
          }
          Taro.setStorageSync('user_profiles', [migrated])
          Taro.setStorageSync('current_profile_id', migrated.id)
          syncLegacyCurrentProfile(migrated)
          set({ profiles: [migrated], currentId: migrated.id })
          return
        }
      }

      const currentId = Taro.getStorageSync('current_profile_id') || (profiles[0]?.id ?? null)
      syncLegacyCurrentProfile(profiles.find(p => p.id === currentId) || profiles[0] || null)
      set({ profiles, currentId })
    } catch (e) {
      console.error('[ProfileStore] loadProfiles error:', e)
    }
  },

  switchProfile: (id: string) => {
    Taro.setStorageSync('current_profile_id', id)
    syncLegacyCurrentProfile(get().profiles.find(p => p.id === id) || null)
    set({ currentId: id })
  },

  addProfile: (data: Partial<UserProfile>): UserProfile => {
    const newProfile: UserProfile = {
      id: 'profile_' + Date.now(),
      name: '新资料',
      sign: '',
      birthDate: '',
      ...withResolvedBirthLocation(data),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
    const profiles = [...get().profiles, newProfile]
    Taro.setStorageSync('user_profiles', profiles)
    Taro.setStorageSync('current_profile_id', newProfile.id)
    syncLegacyCurrentProfile(newProfile)
    set({ profiles, currentId: newProfile.id })
    return newProfile
  },

  updateProfile: (id: string, data: Partial<UserProfile>): UserProfile | null => {
    const normalized = withResolvedBirthLocation(data)
    const profiles = get().profiles.map(p =>
      p.id === id ? { ...p, ...normalized, updatedAt: new Date().toISOString() } : p
    )
    const updated = profiles.find(p => p.id === id) ?? null
    Taro.setStorageSync('user_profiles', profiles)
    if (get().currentId === id) {
      syncLegacyCurrentProfile(updated)
    }
    set({ profiles })
    return updated
  },

  deleteProfile: (id: string): boolean => {
    const filtered = get().profiles.filter(p => p.id !== id)

    if (filtered.length === 0) {
      Taro.removeStorageSync('user_profiles')
      Taro.removeStorageSync('current_profile_id')
      Taro.removeStorageSync('user_profile')
      set({ profiles: [], currentId: null })
    } else if (get().currentId === id) {
      Taro.setStorageSync('current_profile_id', filtered[0].id)
      syncLegacyCurrentProfile(filtered[0])
      set({ profiles: filtered, currentId: filtered[0].id })
    } else {
      Taro.setStorageSync('user_profiles', filtered)
      syncLegacyCurrentProfile(filtered.find(p => p.id === get().currentId) || filtered[0])
      set({ profiles: filtered })
    }

    return true
  },

  clearAll: () => {
    Taro.removeStorageSync('user_profiles')
    Taro.removeStorageSync('current_profile_id')
    Taro.removeStorageSync('user_profile')
    set({ profiles: [], currentId: null })
  },
}))
