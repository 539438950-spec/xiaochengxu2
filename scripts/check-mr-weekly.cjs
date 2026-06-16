// 检查 V2 水逆 + 常规周月文案库
const { generatedMercuryRetrogradeDailyTexts, generatedMercuryRetrogradeWeeklyTexts, generatedMercuryRetrogradeMonthlyTexts, getAllMercuryRetrogradeKeys } = require('../server/src/mercury-retrograde-texts-v2.ts');

const PHASES = ['1','2','3'];
const PERIODS = ['daily', 'weekly', 'monthly'];
const SCORES = ['90-100','80-89','70-79','60-69','50-59','0-49'];
const TYPES = ['综合运势','爱情运势','事业运势','财运运势','健康运势'];

console.log('=== V2 水逆文案库 ===');
const keys = getAllMercuryRetrogradeKeys();
console.log('阶段:', keys.phases);
console.log('分段:', keys.scoreRanges);
console.log('类型:', keys.fortuneTypes);

const srcs = {
  daily: generatedMercuryRetrogradeDailyTexts,
  weekly: generatedMercuryRetrogradeWeeklyTexts,
  monthly: generatedMercuryRetrogradeMonthlyTexts,
};

let totalIssues = 0;
PERIODS.forEach(period => {
  let need = 0, have = 0;
  PHASES.forEach(phase => {
    const lib = srcs[period];
    if (!lib[phase]) { console.log(`❌ MR ${period} 阶段${phase} 缺失`); totalIssues++; return; }
    SCORES.forEach(score => {
      TYPES.forEach(type => {
        const key = `${score}_${type}`;
        need++;
        if (lib[phase][key] && lib[phase][key].length > 0) {
          have++;
          // weekly/monthly should have 1, daily should have 7
          const expectedCount = period === 'daily' ? 7 : 1;
          if (lib[phase][key].length < expectedCount) {
            console.log(`⚠ MR ${period} ${phase}/${key}: ${lib[phase][key].length}/${expectedCount} texts`);
            totalIssues++;
          }
        } else {
          console.log(`❌ MR ${period} ${phase}/${key} 缺失`);
          totalIssues++;
        }
      });
    });
  });
  const total = PHASES.length * SCORES.length * TYPES.length;
  console.log(`MR ${period}: ${have}/${total} 项完整`);
});

if (totalIssues === 0) console.log('✅ 水逆文案库全部完整');
console.log('');

// 检查新模块月周文案（如果存在）
console.log('=== V2 常规周/月文案库 ===');
try {
  const { generatedWeeklyTexts } = require('../server/src/weekly-texts.ts');
  console.log('weekly-texts 组合数:', Object.keys(generatedWeeklyTexts).length);
} catch(e) { console.log('weekly-texts.ts 不可用:', e.message?.substring(0,50)); }
try {
  const { generatedMonthlyTexts } = require('../server/src/monthly-texts.ts');
  console.log('monthly-texts 组合数:', Object.keys(generatedMonthlyTexts).length);
} catch(e) { console.log('monthly-texts.ts 不可用:', e.message?.substring(0,50)); }

console.log('\n=== 检查 public 周月文案 ===');
try {
  const { generatedPublicWeeklyTexts } = require('../server/src/public-weekly-texts.ts');
  console.log('public-weekly 组合数:', Object.keys(generatedPublicWeeklyTexts).length);
} catch(e) { console.log('public-weekly-texts.ts 不可用:', e.message?.substring(0,50)); }
try {
  const { generatedPublicMonthlyTexts } = require('../server/src/public-monthly-texts.ts');
  console.log('public-monthly 组合数:', Object.keys(generatedPublicMonthlyTexts).length);
} catch(e) { console.log('public-monthly-texts.ts 不可用:', e.message?.substring(0,50)); }
