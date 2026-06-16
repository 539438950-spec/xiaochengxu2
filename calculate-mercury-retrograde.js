// 预生成2024-2026年的水逆时间表
const MERCURY_RETROGRADE_PERIODS = [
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
];

// 判断某个日期是否在水逆期
function isMercuryRetrograde(date) {
  const time = date.getTime();
  for (const period of MERCURY_RETROGRADE_PERIODS) {
    if (time >= period.start.getTime() && time <= period.end.getTime()) {
      return period.phase;
    }
  }
  return 0;
}

// 计算一年的水逆天数
function calculateYearlyMercuryRetrograde(year) {
  const startDate = new Date(year, 0, 1);
  const endDate = new Date(year, 11, 31, 23, 59, 59);

  let totalDays = 0;
  let totalWeeks = new Set();
  let totalMonths = new Set();

  const currentDate = new Date(startDate);

  while (currentDate <= endDate) {
    const phase = isMercuryRetrograde(currentDate);
    if (phase > 0) {
      totalDays++;

      // 计算自然周（周一为一周开始）
      const weekStart = new Date(currentDate);
      const day = weekStart.getDay();
      const diff = weekStart.getDate() - day + (day === 0 ? -6 : 1);
      weekStart.setDate(diff);
      const weekKey = `${year}-${weekStart.getMonth() + 1}-${weekStart.getDate()}`;
      totalWeeks.add(weekKey);

      // 计算自然月
      const monthKey = `${year}-${currentDate.getMonth() + 1}`;
      totalMonths.add(monthKey);
    }

    currentDate.setDate(currentDate.getDate() + 1);
  }

  return {
    year,
    totalDays,
    totalWeeks: totalWeeks.size,
    totalMonths: totalMonths.size,
  };
}

// 计算2024年
const result2024 = calculateYearlyMercuryRetrograde(2024);
console.log('=== 2024年水逆统计 ===');
console.log(`水逆天数: ${result2024.totalDays}天`);
console.log(`涉及自然周: ${result2024.totalWeeks}周`);
console.log(`涉及自然月: ${result2024.totalMonths}月`);
console.log();

// 计算2025年
const result2025 = calculateYearlyMercuryRetrograde(2025);
console.log('=== 2025年水逆统计 ===');
console.log(`水逆天数: ${result2025.totalDays}天`);
console.log(`涉及自然周: ${result2025.totalWeeks}周`);
console.log(`涉及自然月: ${result2025.totalMonths}月`);
