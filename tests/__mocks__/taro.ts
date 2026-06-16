/**
 * Taro API mock — 用于 Jest 单元测试
 */

const storage: Record<string, any> = {}

export default {
  getStorageSync: jest.fn((key: string) => storage[key] || ''),
  setStorageSync: jest.fn((key: string, value: any) => { storage[key] = value }),
  removeStorageSync: jest.fn((key: string) => { delete storage[key] }),
  getStorageInfoSync: jest.fn(() => ({
    keys: Object.keys(storage),
  })),
  clearStorageSync: jest.fn(() => {
    Object.keys(storage).forEach(key => delete storage[key])
  }),

  request: jest.fn(),
  uploadFile: jest.fn(),
  downloadFile: jest.fn(),
  showLoading: jest.fn(),
  hideLoading: jest.fn(),
  showToast: jest.fn(),
  showModal: jest.fn(),
  showActionSheet: jest.fn(),
  createSelectorQuery: jest.fn(() => ({
    select: jest.fn().mockReturnThis(),
    fields: jest.fn().mockReturnThis(),
    exec: jest.fn((cb) => cb(null)),
  })),
  getSystemInfoSync: jest.fn(() => ({ pixelRatio: 2 })),
  canvasToTempFilePath: jest.fn(),
  redirectTo: jest.fn(),
  switchTab: jest.fn(),
  navigateTo: jest.fn(),
}

// 每次测试前清空 storage
export function __clearStorage() {
  Object.keys(storage).forEach(key => delete storage[key])
}
