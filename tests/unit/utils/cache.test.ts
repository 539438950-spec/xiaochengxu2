/**
 * cache.test.ts — 缓存管理器单元测试
 */

import { cache, CacheManager, CACHE_TTL } from '@/utils/cache'
import Taro from '@tarojs/taro'

// Mock Taro storage
const _storage: Record<string, any> = {}
jest.mock('@tarojs/taro', () => ({
  default: {
    getStorageSync: jest.fn((key: string) => _storage[key] || ''),
    setStorageSync: jest.fn((key: string, value: any) => { _storage[key] = value }),
    removeStorageSync: jest.fn((key: string) => { delete _storage[key] }),
    getStorageInfoSync: jest.fn(() => ({ keys: Object.keys(_storage) })),
  },
  getStorageSync: jest.fn((key: string) => _storage[key] || ''),
  setStorageSync: jest.fn((key: string, value: any) => { _storage[key] = value }),
  removeStorageSync: jest.fn((key: string) => { delete _storage[key] }),
  getStorageInfoSync: jest.fn(() => ({ keys: Object.keys(_storage) })),
}))

describe('CacheManager', () => {
  beforeEach(() => {
    // 清空所有缓存
    Object.keys(_storage).forEach(key => delete _storage[key])
    // 通过 invalidatePattern 清空内存
    cache.invalidatePattern('')
  })

  describe('set / get', () => {
    it('应正确存取数据', () => {
      cache.set('test_key', { value: 42 })
      expect(cache.get('test_key')).toEqual({ value: 42 })
    })

    it('应正确使用自定义 TTL', () => {
      cache.set('test_key', { value: 42 }, CACHE_TTL.HOROSCOPE)
      expect(cache.get('test_key')).toEqual({ value: 42 })
    })

    it('不存在的 key 应返回 null', () => {
      expect(cache.get('nonexistent')).toBeNull()
    })
  })

  describe('remove', () => {
    it('应正确删除缓存', () => {
      cache.set('test_key', { value: 42 })
      cache.remove('test_key')
      expect(cache.get('test_key')).toBeNull()
    })
  })

  describe('has', () => {
    it('已存在的 key 应返回 true', () => {
      cache.set('test_key', { value: 42 })
      expect(cache.has('test_key')).toBe(true)
    })

    it('不存在的 key 应返回 false', () => {
      expect(cache.has('nonexistent')).toBe(false)
    })
  })

  describe('invalidatePattern', () => {
    it('应批量删除匹配的缓存', () => {
      cache.set('horoscope_aries_2024-01-01_daily', { data: {} })
      cache.set('horoscope_aries_2024-01-02_daily', { data: {} })
      cache.set('compatibility_aries_taurus', { data: {} })

      cache.invalidatePattern('horoscope_aries')

      expect(cache.has('horoscope_aries_2024-01-01_daily')).toBe(false)
      expect(cache.has('horoscope_aries_2024-01-02_daily')).toBe(false)
      expect(cache.has('compatibility_aries_taurus')).toBe(true)
    })
  })

  describe('migrateLegacyKeys', () => {
    it('应清理旧版本前缀的缓存 key', () => {
      // 模拟旧版本 key
      _storage['horoscope_cache_v5_白羊座_2024-01-01_daily'] = { data: {} }
      _storage['horoscope_cache_v12_白羊座_2024-01-01_daily'] = { data: {} }
      _storage['birth_chart_cache_白羊座_2000-01-01'] = { data: {} }
      // 模拟新版本 key（不应被删除）
      _storage['hz_v13_horoscope_白羊座_2024-01-01_daily'] = { data: { timestamp: Date.now(), ttl: 3600000, data: {} } }

      cache.migrateLegacyKeys()

      // 旧版本 key 应被删除
      expect(_storage['horoscope_cache_v5_白羊座_2024-01-01_daily']).toBeUndefined()
      expect(_storage['horoscope_cache_v12_白羊座_2024-01-01_daily']).toBeUndefined()
      expect(_storage['birth_chart_cache_白羊座_2000-01-01']).toBeUndefined()
      // 新版本 key 应保留
      expect(_storage['hz_v13_horoscope_白羊座_2024-01-01_daily']).toBeDefined()
    })
  })
})
