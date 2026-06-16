// 服务端水逆周期查表 + 阶段判断
// 与前端 src/utils/mercury-retrograde.ts 保持同步

export type MercuryRetrogradePhase = 0 | 1 | 2 | 3;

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
  { phase: 3, start: new Date('2027-01-03'), end: new Date('2027-01-20') },
];

// 根据日期获取水逆阶段
export function getMercuryRetrogradePhase(date: Date): MercuryRetrogradePhase {
  const time = date.getTime();
  for (const period of MERCURY_RETROGRADE_PERIODS) {
    if (time >= period.start.getTime() && time <= period.end.getTime()) {
      return period.phase;
    }
  }
  return 0;
}

// 获取水逆阶段名称
export function getMercuryRetrogradePhaseName(phase: MercuryRetrogradePhase): string {
  switch (phase) {
    case 1: return '水逆前阴影期';
    case 2: return '水逆正式期';
    case 3: return '水逆后阴影期';
    default: return '';
  }
}

// 获取水逆阶段标签颜色
export function getMercuryRetrogradePhaseColor(phase: MercuryRetrogradePhase): string {
  switch (phase) {
    case 1: return '#F59E0B'; // 橙色
    case 2: return '#EF4444'; // 红色
    case 3: return '#3B82F6'; // 蓝色
    default: return '';
  }
}

// 获取水逆阶段标签图标
export function getMercuryRetrogradePhaseIcon(phase: MercuryRetrogradePhase): string {
  switch (phase) {
    case 1: return '☁️';
    case 2: return '🔴';
    case 3: return '🌤️';
    default: return '';
  }
}

// 获取完整水逆信息
export function getMercuryRetrogradeInfo(date: Date): {
  phase: MercuryRetrogradePhase;
  phaseName: string;
  phaseColor: string;
  phaseIcon: string;
  affectedAreas: string[];
  unaffectedAreas: string[];
} | null {
  const phase = getMercuryRetrogradePhase(date);
  if (phase === 0) return null;

  return {
    phase,
    phaseName: getMercuryRetrogradePhaseName(phase),
    phaseColor: getMercuryRetrogradePhaseColor(phase),
    phaseIcon: getMercuryRetrogradePhaseIcon(phase),
    affectedAreas: ['综合运势', '事业运势', '财运运势'],
    unaffectedAreas: ['爱情运势', '健康运势'],
  };
}

// 获取日期范围内的水逆时间段（用于周运/月运）
// 返回该范围内所有水逆时间段的列表，每个时间段包含阶段、起止日期
export function getMercuryRetrogradeRangesInRange(rangeStart: Date, rangeEnd: Date): {
  phase: MercuryRetrogradePhase;
  phaseName: string;
  phaseColor: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
}[] {
  const results: {
    phase: MercuryRetrogradePhase;
    phaseName: string;
    phaseColor: string;
    startDate: string;
    endDate: string;
  }[] = [];

  const rangeStartMs = rangeStart.getTime();
  const rangeEndMs = rangeEnd.getTime();

  for (const period of MERCURY_RETROGRADE_PERIODS) {
    const periodStartMs = period.start.getTime();
    const periodEndMs = period.end.getTime();

    // 判断该水逆时间段是否与查询范围有交集
    const overlapStart = Math.max(rangeStartMs, periodStartMs);
    const overlapEnd = Math.min(rangeEndMs, periodEndMs);

    if (overlapStart <= overlapEnd) {
      // 有交集，计算实际显示的日期范围（取交集）
      const displayStart = new Date(overlapStart);
      const displayEnd = new Date(overlapEnd);

      const formatD = (d: Date) => {
        const mm = d.getMonth() + 1;
        const dd = d.getDate();
        return `${d.getFullYear()}-${mm < 10 ? '0' : ''}${mm}-${dd < 10 ? '0' : ''}${dd}`;
      };

      results.push({
        phase: period.phase,
        phaseName: getMercuryRetrogradePhaseName(period.phase),
        phaseColor: getMercuryRetrogradePhaseColor(period.phase),
        startDate: formatD(displayStart),
        endDate: formatD(displayEnd),
      });
    }
  }

  return results;
}
