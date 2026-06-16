/**
 * 测试环境设置
 * 
 * 此文件在每次测试前执行，用于初始化测试环境
 */

// Mock Taro API
jest.mock('@tarojs/taro', () => ({
  request: jest.fn(),
  showToast: jest.fn(),
  showLoading: jest.fn(),
  hideLoading: jest.fn(),
  navigateTo: jest.fn(),
  redirectTo: jest.fn(),
  getCurrentInstance: jest.fn(),
}));

// Mock React
global.React = require('react');

// 设置测试超时时间
jest.setTimeout(10000);

// 清理所有 mock 后的回调
afterEach(() => {
  jest.clearAllMocks();
});
