// 水逆订阅消息相关工具
import { getMercuryRetrogradePhase, getMercuryRetrogradePhaseName } from './mercury-retrograde-calc';

// 水逆正式期时间表（与 mercury-retrograde-calc.ts 保持同步，仅 phase=2 的记录）
const MERCURY_RETROGRADE_START_DATES: { start: Date; end: Date }[] = [
  { start: new Date('2023-12-13'), end: new Date('2024-01-02') },
  { start: new Date('2024-04-02'), end: new Date('2024-04-25') },
  { start: new Date('2024-08-24'), end: new Date('2024-09-17') },
  { start: new Date('2024-12-13'), end: new Date('2025-01-02') },
  { start: new Date('2025-04-02'), end: new Date('2025-04-25') },
  { start: new Date('2025-08-24'), end: new Date('2025-09-17') },
  { start: new Date('2025-12-13'), end: new Date('2026-01-02') },
  { start: new Date('2026-04-02'), end: new Date('2026-04-25') },
  { start: new Date('2026-08-13'), end: new Date('2026-09-06') },
  { start: new Date('2026-12-13'), end: new Date('2027-01-02') },
];

// 微信小程序订阅消息模板ID
// 需要在微信小程序后台申请，这里先用占位符
export const MERCURY_RETROGRADE_REMINDER_TEMPLATE_ID = 'MERCURY_RETROGRADE_REMINDER_TEMPLATE';

// 水逆订阅记录存储结构
export interface MercuryRetrogradeSubscription {
  openid: string;
  subscribedAt: Date;
  templateId: string;
}

// 内存存储（生产环境应该用数据库）
const subscriptions: Map<string, MercuryRetrogradeSubscription> = new Map();

// 保存用户订阅
export function saveSubscription(openid: string, templateId: string): void {
  subscriptions.set(openid, {
    openid,
    subscribedAt: new Date(),
    templateId
  });
}

// 获取所有订阅用户
export function getAllSubscriptions(): MercuryRetrogradeSubscription[] {
  return Array.from(subscriptions.values());
}

// 检查用户是否已订阅
export function hasSubscribed(openid: string): boolean {
  return subscriptions.has(openid);
}

// 获取即将到来的水逆
export function getUpcomingMercuryRetrograde(date: Date): { start: Date; end: Date } | null {
  const time = date.getTime();
  
  for (const period of MERCURY_RETROGRADE_START_DATES) {
    if (period.start.getTime() > time) {
      return { start: period.start, end: period.end };
    }
  }
  
  return null;
}

// 检查是否需要发送提醒
export function shouldSendReminder(date: Date): {
  shouldSend: boolean;
  type?: '3_days_before' | 'start_day';
  retrogradeStart?: Date;
  retrogradeEnd?: Date;
} {
  const upcoming = getUpcomingMercuryRetrograde(date);
  
  if (!upcoming) {
    return { shouldSend: false };
  }
  
  const timeDiff = upcoming.start.getTime() - date.getTime();
  const daysUntilStart = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  
  // 前3天提醒
  if (daysUntilStart === 3) {
    return {
      shouldSend: true,
      type: '3_days_before',
      retrogradeStart: upcoming.start,
      retrogradeEnd: upcoming.end
    };
  }
  
  // 当天提醒
  if (daysUntilStart === 0) {
    return {
      shouldSend: true,
      type: 'start_day',
      retrogradeStart: upcoming.start,
      retrogradeEnd: upcoming.end
    };
  }
  
  return { shouldSend: false };
}

// 格式化日期
export function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}年${month}月${day}日`;
}