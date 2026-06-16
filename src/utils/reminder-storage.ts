import Taro from '@tarojs/taro';
import { MercuryRetrogradeReminderType } from './mercury-retrograde';

const STORAGE_KEY_PREFIX = 'mercury_retrograde_reminder_';

// 获取提醒存储的key
function getReminderStorageKey(type: MercuryRetrogradeReminderType, year: number, month: number): string {
  return `${STORAGE_KEY_PREFIX}${type}_${year}_${month}`;
}

// 检查是否已经显示过某个提醒
export function hasShownReminder(type: MercuryRetrogradeReminderType, date: Date): boolean {
  try {
    const key = getReminderStorageKey(type, date.getFullYear(), date.getMonth() + 1);
    const value = Taro.getStorageSync(key);
    return value === true;
  } catch (error) {
    console.error('检查提醒状态失败:', error);
    return false;
  }
}

// 标记提醒已经显示过
export function markReminderAsShown(type: MercuryRetrogradeReminderType, date: Date): void {
  try {
    const key = getReminderStorageKey(type, date.getFullYear(), date.getMonth() + 1);
    Taro.setStorageSync(key, true);
  } catch (error) {
    console.error('保存提醒状态失败:', error);
  }
}

// 清除所有提醒状态（调试用）
export function clearAllReminderStates(): void {
  try {
    const info = Taro.getStorageInfoSync();
    const keys = info.keys.filter(key => key.startsWith(STORAGE_KEY_PREFIX));
    keys.forEach(key => {
      Taro.removeStorageSync(key);
    });
  } catch (error) {
    console.error('清除提醒状态失败:', error);
  }
}