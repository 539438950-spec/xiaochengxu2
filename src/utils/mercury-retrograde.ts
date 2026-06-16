// 水星逆行周期查表配置
// 预生成2024-2026年的水逆时间表
// phase: 0=非水逆期, 1=前阴影期, 2=正式逆行期, 3=后阴影期

type MercuryRetrogradePhase = 0 | 1 | 2 | 3;

interface MercuryRetrogradePeriod {
  phase: MercuryRetrogradePhase;
  start: Date;
  end: Date;
}

// 预生成2024-2026年的水逆时间表
const MERCURY_RETROGRADE_PERIODS: MercuryRetrogradePeriod[] = [
  // 2024年
  { phase: 1, start: new Date('2023-11-25'), end: new Date('2023-12-12') },
  { phase: 2, start: new Date('2023-12-13'), end: new Date('2024-01-02') },
  { phase: 3, start: new Date('2024-01-03'), end: new Date('2024-01-20') },
  
  { phase: 1, start: new Date('2024-03-19'), end: new Date('2024-04-01') },
  { phase: 2, start: new Date('2024-04-02'), end: new Date('2024-04-25') },
  { phase: 3, start: new Date('2024-04-26'), end: new Date('2024-05-15') },
  
  { phase: 1, start: new Date('2024-08-04'), end: new Date('2024-08-23') },
  { phase: 2, start: new Date('2024-08-24'), end: new Date('2024-09-17') },
  { phase: 3, start: new Date('2024-09-18'), end: new Date('2024-10-06') },
  
  { phase: 1, start: new Date('2024-11-25'), end: new Date('2024-12-12') },
  { phase: 2, start: new Date('2024-12-13'), end: new Date('2025-01-02') },
  { phase: 3, start: new Date('2025-01-03'), end: new Date('2025-01-20') },
  
  // 2025年
  { phase: 1, start: new Date('2025-03-19'), end: new Date('2025-04-01') },
  { phase: 2, start: new Date('2025-04-02'), end: new Date('2025-04-25') },
  { phase: 3, start: new Date('2025-04-26'), end: new Date('2025-05-15') },
  
  { phase: 1, start: new Date('2025-08-04'), end: new Date('2025-08-23') },
  { phase: 2, start: new Date('2025-08-24'), end: new Date('2025-09-17') },
  { phase: 3, start: new Date('2025-09-18'), end: new Date('2025-10-06') },
  
  { phase: 1, start: new Date('2025-12-01'), end: new Date('2025-12-12') },
  { phase: 2, start: new Date('2025-12-13'), end: new Date('2026-01-02') },
  { phase: 3, start: new Date('2026-01-03'), end: new Date('2026-01-20') },
  
  // 2026年
  { phase: 1, start: new Date('2026-03-19'), end: new Date('2026-04-01') },
  { phase: 2, start: new Date('2026-04-02'), end: new Date('2026-04-25') },
  { phase: 3, start: new Date('2026-04-26'), end: new Date('2026-05-15') },
  
  { phase: 1, start: new Date('2026-07-25'), end: new Date('2026-08-12') },
  { phase: 2, start: new Date('2026-08-13'), end: new Date('2026-09-06') },
  { phase: 3, start: new Date('2026-09-07'), end: new Date('2026-09-25') },
  
  { phase: 1, start: new Date('2026-11-25'), end: new Date('2026-12-12') },
  { phase: 2, start: new Date('2026-12-13'), end: new Date('2027-01-02') },
  { phase: 3, start: new Date('2027-01-03'), end: new Date('2027-01-20') }
];

// 根据日期获取水逆阶段
export function getMercuryRetrogradePhase(date: Date): MercuryRetrogradePhase {
  const time = date.getTime();
  
  for (const period of MERCURY_RETROGRADE_PERIODS) {
    if (time >= period.start.getTime() && time <= period.end.getTime()) {
      return period.phase;
    }
  }
  
  return 0; // 非水逆期
}

// 获取水逆阶段名称（用于展示）
export function getMercuryRetrogradePhaseName(phase: MercuryRetrogradePhase): string {
  switch (phase) {
    case 1:
      return '水逆前阴影期';
    case 2:
      return '水逆正式期';
    case 3:
      return '水逆后阴影期';
    default:
      return '';
  }
}

// 受水逆直接影响的运势类型
export const MERCURY_AFFECTED_FORTUNES = new Set(['事业运势', '财运运势']);

// 完全不受水逆影响的运势类型
export const MERCURY_UNAFFECTED_FORTUNES = new Set(['爱情运势', '健康运势']);

// 水逆提醒类型
export type MercuryRetrogradeReminderType = '3_days_before' | 'start_day';

// 获取即将到来的水逆正式期
export function getUpcomingMercuryRetrograde(date: Date): { start: Date; end: Date } | null {
  const time = date.getTime();
  
  for (const period of MERCURY_RETROGRADE_PERIODS) {
    if (period.phase === 2 && period.start.getTime() > time) {
      return { start: period.start, end: period.end };
    }
  }
  
  return null;
}

// 判断是否需要显示水逆提醒
export function shouldShowMercuryRetrogradeReminder(date: Date): {
  shouldShow: boolean;
  type?: MercuryRetrogradeReminderType;
  daysUntilStart?: number;
  retrogradeStart?: Date;
  retrogradeEnd?: Date;
} {
  const upcoming = getUpcomingMercuryRetrograde(date);
  
  if (!upcoming) {
    return { shouldShow: false };
  }
  
  const timeDiff = upcoming.start.getTime() - date.getTime();
  const daysUntilStart = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
  
  // 前3天提醒
  if (daysUntilStart === 3) {
    return {
      shouldShow: true,
      type: '3_days_before',
      daysUntilStart,
      retrogradeStart: upcoming.start,
      retrogradeEnd: upcoming.end
    };
  }
  
  // 当天提醒
  if (daysUntilStart === 0) {
    return {
      shouldShow: true,
      type: 'start_day',
      daysUntilStart: 0,
      retrogradeStart: upcoming.start,
      retrogradeEnd: upcoming.end
    };
  }
  
  return { shouldShow: false };
}

// 格式化日期显示
export function formatMercuryRetrogradeDate(date: Date): string {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  return `${month}月${day}日`;
}
