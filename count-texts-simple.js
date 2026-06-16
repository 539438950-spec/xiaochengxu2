
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '.');

console.log('📊 文案条数统计：\n');

// 简单方法：直接统计文本中出现的文案模式
function countByPattern(filePath, pattern) {
  if (!fs.existsSync(filePath)) return 0;
  const content = fs.readFileSync(filePath, 'utf-8');
  const matches = content.match(pattern);
  return matches ? matches.length : 0;
}

// 每日运势
const dailyPath = path.join(PROJECT_ROOT, 'server/src/daily-texts.ts');
const weeklyPath = path.join(PROJECT_ROOT, 'server/src/weekly-texts.ts');
const monthlyPath = path.join(PROJECT_ROOT, 'server/src/monthly-texts.ts');
const localPath = path.join(PROJECT_ROOT, 'src/utils/generated-texts.ts');
const mercuryPath = path.join(PROJECT_ROOT, 'server/src/mercury-retrograde-texts.ts');

// 统计方法：统计 "content": 或数组字符串的数量
const textPattern = /"[^"]{50,}"/g; // 匹配较长的字符串（假设文案都超过50字）

const dailyCount = countByPattern(dailyPath, textPattern);
const weeklyCount = countByPattern(weeklyPath, textPattern);
const monthlyCount = countByPattern(monthlyPath, textPattern);
const localCount = countByPattern(localPath, textPattern);
const mercuryCount = countByPattern(mercuryPath, textPattern);

console.log(`  每日运势: ~${dailyCount.toLocaleString()} 条`);
console.log(`  每周运势: ~${weeklyCount.toLocaleString()} 条`);
console.log(`  每月运势: ~${monthlyCount.toLocaleString()} 条`);
console.log(`  本地文案: ~${localCount.toLocaleString()} 条`);
console.log(`  水逆文案: ~${mercuryCount.toLocaleString()} 条`);
console.log(`\n  总计: ~${(dailyCount + weeklyCount + monthlyCount + localCount + mercuryCount).toLocaleString()} 条`);

console.log('\n✅ 统计完成（估算值）');

