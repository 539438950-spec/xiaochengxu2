/**
 * profile-store.test.ts — Zustand profile store 单元测试
 */

import { useProfileStore } from '@/stores/profile-store'
import Taro from '@tarojs/taro'

// Mock Taro
const _storage: Record<string, any> = {}
jest.mock('@tarojs/taro', () => ({
  default: {
    getStorageSync: jest.fn((key: string) => _storage[key] || null),
    setStorageSync: jest.fn((key: string, value: any) => { _storage[key] = value }),
    removeStorageSync: jest.fn((key: string) => { delete _storage[key] }),
  },
  getStorageSync: jest.fn((key: string) => _storage[key] || null),
  setStorageSync: jest.fn((key: string, value: any) => { _storage[key] = value }),
  removeStorageSync: jest.fn((key: string) => { delete _storage[key] }),
}))

describe('useProfileStore', () => {
  beforeEach(() => {
    // 重置 store 和 storage
    Object.keys(_storage).forEach(key => delete _storage[key])
    useProfileStore.setState({
      profiles: [],
      currentId: null,
    })
  })

  describe('addProfile', () => {
    it('应正确添加新资料并生成 id', () => {
      const profile = useProfileStore.getState().addProfile({
        name: '测试用户',
        birthDate: '2000-05-15',
        sign: '金牛座',
      })

      expect(profile.id).toMatch(/^profile_/)
      expect(profile.name).toBe('测试用户')
      expect(profile.sign).toBe('金牛座')
      expect(profile.createdAt).toBeDefined()
    })

    it('添加后应自动设为当前选中', () => {
      const profile = useProfileStore.getState().addProfile({
        name: 'A',
        sign: '白羊座',
      })
      expect(useProfileStore.getState().currentId).toBe(profile.id)
    })

    it('应能添加多个资料', () => {
      useProfileStore.getState().addProfile({ name: 'A', sign: '白羊座' })
      useProfileStore.getState().addProfile({ name: 'B', sign: '金牛座' })
      expect(useProfileStore.getState().profiles.length).toBe(2)
    })
  })

  describe('updateProfile', () => {
    it('更新资料后数据应变化', () => {
      const p = useProfileStore.getState().addProfile({ name: '原名', sign: '白羊座' })
      const updated = useProfileStore.getState().updateProfile(p.id, { name: '新名' })
      expect(updated?.name).toBe('新名')
      // 验证 store 中的数据
      const found = useProfileStore.getState().profiles.find(pr => pr.id === p.id)
      expect(found?.name).toBe('新名')
    })
  })

  describe('deleteProfile', () => {
    it('删除最后一个资料时应清除所有数据', () => {
      const p = useProfileStore.getState().addProfile({ name: '唯一', sign: '白羊座' })
      useProfileStore.getState().deleteProfile(p.id)
      expect(useProfileStore.getState().profiles).toEqual([])
      expect(useProfileStore.getState().currentId).toBeNull()
    })

    it('删除当前选中时应自动切换到第一个', () => {
      const p1 = useProfileStore.getState().addProfile({ name: 'A', sign: '白羊座' })
      const p2 = useProfileStore.getState().addProfile({ name: 'B', sign: '金牛座' })
      // p2 是当前选中
      expect(useProfileStore.getState().currentId).toBe(p2.id)
      useProfileStore.getState().deleteProfile(p2.id)
      expect(useProfileStore.getState().currentId).toBe(p1.id)
    })
  })

  describe('switchProfile', () => {
    it('切换后 currentId 应更新', () => {
      const p1 = useProfileStore.getState().addProfile({ name: 'A', sign: '白羊座' })
      const p2 = useProfileStore.getState().addProfile({ name: 'B', sign: '金牛座' })
      useProfileStore.getState().switchProfile(p1.id)
      expect(useProfileStore.getState().currentId).toBe(p1.id)
    })
  })
})
