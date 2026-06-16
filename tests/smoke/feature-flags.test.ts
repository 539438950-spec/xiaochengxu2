/**
 * Smoke Test - Feature Flags
 * 
 * 用途：验证 Feature Flag 系统是否正常工作
 * 这些测试不会影响现有功能，只测试新基础设施
 */

import { FeatureFlags, FeatureFlag, isFeatureEnabled } from '@/utils/feature-flags';

describe('Feature Flags System (Smoke Test)', () => {
  beforeEach(() => {
    // 重置所有 Feature Flag 到默认状态
    FeatureFlags.reset();
  });

  describe('FeatureFlags Manager', () => {
    it('should have all flags disabled by default', () => {
      const allFlags = FeatureFlags.getAll();
      
      Object.values(FeatureFlag).forEach((flag) => {
        expect(allFlags[flag]).toBe(false);
      });
    });

    it('should enable a flag dynamically', () => {
      FeatureFlags.enable(FeatureFlag.USE_API_CLIENT);
      expect(FeatureFlags.isEnabled(FeatureFlag.USE_API_CLIENT)).toBe(true);
    });

    it('should disable a flag dynamically', () => {
      FeatureFlags.enable(FeatureFlag.USE_API_CLIENT);
      expect(FeatureFlags.isEnabled(FeatureFlag.USE_API_CLIENT)).toBe(true);
      
      FeatureFlags.disable(FeatureFlag.USE_API_CLIENT);
      expect(FeatureFlags.isEnabled(FeatureFlag.USE_API_CLIENT)).toBe(false);
    });

    it('should return all flags for debugging', () => {
      const allFlags = FeatureFlags.getAll();
      expect(typeof allFlags).toBe('object');
      expect(allFlags).toHaveProperty(FeatureFlag.USE_API_CLIENT);
    });

    it('should reset to defaults', () => {
      FeatureFlags.enable(FeatureFlag.USE_ZUSTAND_STORE);
      FeatureFlags.reset();
      
      expect(FeatureFlags.isEnabled(FeatureFlag.USE_ZUSTAND_STORE)).toBe(false);
    });
  });

  describe('Convenience Functions', () => {
    it('should export isFeatureEnabled function', () => {
      expect(typeof isFeatureEnabled).toBe('function');
    });

    it('should isFeatureEnabled return correct value', () => {
      expect(isFeatureEnabled(FeatureFlag.NEW_HOROSCOPE_MODULE)).toBe(false);
      
      FeatureFlags.enable(FeatureFlag.NEW_HOROSCOPE_MODULE);
      expect(isFeatureEnabled(FeatureFlag.NEW_HOROSCOPE_MODULE)).toBe(true);
    });
  });

  describe('Backward Compatibility', () => {
    it('should not throw errors when checking flags', () => {
      expect(() => {
        FeatureFlags.isEnabled(FeatureFlag.NEW_HOROSCOPE_MODULE);
        FeatureFlags.isEnabled(FeatureFlag.USE_API_CLIENT);
        FeatureFlags.isEnabled(FeatureFlag.ENABLE_MONITORING);
      }).not.toThrow();
    });

    it('should allow enabling/disabling without side effects', () => {
      FeatureFlags.enable(FeatureFlag.NEW_HOROSCOPE_MODULE);
      expect(FeatureFlags.isEnabled(FeatureFlag.NEW_HOROSCOPE_MODULE)).toBe(true);
      expect(FeatureFlags.isEnabled(FeatureFlag.USE_API_CLIENT)).toBe(false);
    });
  });
});
