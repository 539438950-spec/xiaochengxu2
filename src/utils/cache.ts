/**
 * 统一缓存管理器
 * 替代 app-service.ts 中的散落缓存函数，提供 TTL 过期、旧版本清理、统一前缀管理
 */

import Taro from '@tarojs/taro'

// v13：统一缓存版本前缀，一次性替代 v1~v12
const CACHE_PREFIX = 'hz_v13_'

// 缓存 TTL 配置（毫秒）
export const CACHE_TTL = {
  HOROSCOPE: 60 * 60 * 1000,           // 运势缓存 1小时
  BIRTH_CHART: 24 * 60 * 60 * 1000,    // 本命盘 24小时
  NATAL_HOROSCOPE: 12 * 60 * 60 * 1000, // 本命运势 12小时
  COMPATIBILITY: 24 * 60 * 60 * 1000,   // 配对 24小时
  AI_HOROSCOPE: 60 * 60 * 1000,        // AI 运势 1小时
  DEFAULT: 30 * 60 * 1000,              // 默认 30分钟
}

interface CacheEntry<T = any> {
  data: T
  timestamp: number
  ttl: number
}

class CacheManager {
  private memoryCache: Map<string, CacheEntry> = new Map()

  /**
   * 启动时一次性清理所有旧版本缓存 key（v1~v12 及无版本号前缀）
   * 在 app.tsx 启动时调用一次即可
   */
  migrateLegacyKeys(): void {
    const oldPrefixes = [
      'horoscope_cache_',          // v1 无版本号
      'horoscope_cache_v2_',
      'horoscope_cache_v3_',
      'horoscope_cache_v4_',
      'horoscope_cache_v5_',
      'horoscope_cache_v6_',
      'horoscope_cache_v7_',
      'horoscope_cache_v8_',
      'horoscope_cache_v9_',
      'horoscope_cache_v10_',
      'horoscope_cache_v11_',
      'horoscope_cache_v12_',
      'birth_chart_cache_',
      'compatibility_cache_',
      'natal_horoscope_cache_',
      'horoscope_',                 // 更早的无版本号格式
    ]

    try {
      const res = Taro.getStorageInfoSync()
      const keys = res.keys || res.keys || []
      for (const key of keys) {
        // 跳过新版本 key
        if (key.startsWith(CACHE_PREFIX)) continue
        // 匹配旧前缀就删除
        for (const prefix of oldPrefixes) {
          if (key.startsWith(prefix)) {
            Taro.removeStorageSync(key)
            break
          }
        }
      }
    } catch (e) {
      // Storage 不可用时静默失败
    }
  }

  /**
   * 读取缓存，先查内存再查 Storage，自动过期
   */
  get<T = any>(key: string): T | null {
    const fullKey = CACHE_PREFIX + key

    // 内存缓存
    const memEntry = this.memoryCache.get(fullKey)
    if (memEntry) {
      if (Date.now() - memEntry.timestamp < memEntry.ttl) {
        return memEntry.data as T
      }
      this.memoryCache.delete(fullKey)
    }

    // Storage 缓存
    try {
      const stored = Taro.getStorageSync(fullKey)
      if (stored && stored.timestamp) {
        if (Date.now() - stored.timestamp < stored.ttl) {
          // 回填内存
          this.memoryCache.set(fullKey, stored)
          return stored.data as T
        }
        // 过期则删除
        Taro.removeStorageSync(fullKey)
      }
    } catch (e) {}

    return null
  }

  /**
   * 写入缓存，同时写内存和 Storage
   */
  set(key: string, data: any, ttl: number = CACHE_TTL.DEFAULT): void {
    const fullKey = CACHE_PREFIX + key
    const entry: CacheEntry = { data, timestamp: Date.now(), ttl }

    this.memoryCache.set(fullKey, entry)
    try {
      Taro.setStorageSync(fullKey, entry)
    } catch (e) {}
  }

  /**
   * 删除指定 key 的缓存
   */
  remove(key: string): void {
    const fullKey = CACHE_PREFIX + key
    this.memoryCache.delete(fullKey)
    try {
      Taro.removeStorageSync(fullKey)
    } catch (e) {}
  }

  /**
   * 批量删除匹配模式的所有缓存
   */
  invalidatePattern(pattern: string): void {
    for (const key of this.memoryCache.keys()) {
      if (key.includes(pattern)) {
        this.memoryCache.delete(key)
      }
    }
    try {
      const res = Taro.getStorageInfoSync()
      const keys = res.keys || []
      for (const key of keys) {
        if (key.startsWith(CACHE_PREFIX) && key.includes(pattern)) {
          Taro.removeStorageSync(key)
        }
      }
    } catch (e) {}
  }

  /**
   * 检查指定 key 是否存在且未过期
   */
  has(key: string): boolean {
    return this.get(key) !== null
  }

  /**
   * 获取缓存元信息（用于调试）
   */
  getStats(): { memorySize: number; prefix: string } {
    return {
      memorySize: this.memoryCache.size,
      prefix: CACHE_PREFIX,
    }
  }
}

export const cache = new CacheManager()
export default cache
