const fs = require('fs');
const path = require('path');

const basePath = __dirname;
const files = {
  publicDaily: path.join(basePath, 'server/src/public-daily-texts.ts'),
  publicWeekly: path.join(basePath, 'server/src/public-weekly-texts.ts'),
  publicMonthly: path.join(basePath, 'server/src/public-monthly-texts.ts'),
  publicMercury: path.join(basePath, 'server/src/public-mercury-retrograde-texts.ts')
};

// 预期总量
const EXPECTED = {
  publicDaily: 2520, // 60 combos × 7 scores × 6 types
  publicWeekly: 360,  // 60 combos × 6 scores × 5 types
  publicMonthly: 360, // 60 combos × 6 scores × 5 types
  publicMercury: 810  // 9 periods × 3 phases × 6 scores × 5 types
};

function countByRegex(file) {
  try {
    if (!fs.existsSync(file)) return 0;
    const content = fs.readFileSync(file, 'utf8');
    // 匹配文案字符串（中文或英文，带引号）
    const matches = content.match(/["\'][^"\']{20,}["\']/g) || [];
    return matches.length;
  } catch (e) {
    return 0;
  }
}

function countCombos(file) {
  try {
    if (!fs.existsSync(file)) return 0;
    const content = fs.readFileSync(file, 'utf8');
    // 匹配 combo key（如"双子座_双鱼座_顺行"）
    const matches = content.match(/"[A-Za-z\u4e00-\u9fff]+_[A-Za-z\u4e00-\u9fff]+_(顺行|逆行)"/g) || [];
    return new Set(matches).size;
  } catch (e) {
    return 0;
  }
}

console.log('📊 大众版文案生成进度统计');
console.log('='.repeat(60));

const dailyCount = countByRegex(files.publicDaily);
const dailyCombos = countCombos(files.publicDaily);
console.log('📅 日运 (public-daily):');
console.log(`   完成文案数: ${dailyCount}`);
console.log(`   已生成组合: ${dailyCombos}/60`);
console.log(`   预估进度: ${Math.round((dailyCombos / 60) * 100)}%`);

const weeklyCount = countByRegex(files.publicWeekly);
const weeklyCombos = countCombos(files.publicWeekly);
console.log('📆 周运 (public-weekly):');
console.log(`   完成文案数: ${weeklyCount}`);
console.log(`   已生成组合: ${weeklyCombos}/60`);
console.log(`   预估进度: ${Math.round((weeklyCombos / 60) * 100)}%`);

const monthlyCount = countByRegex(files.publicMonthly);
const monthlyCombos = countCombos(files.publicMonthly);
console.log('🗓️  月运 (public-monthly):');
console.log(`   完成文案数: ${monthlyCount}`);
console.log(`   已生成组合: ${monthlyCombos}/60`);
console.log(`   预估进度: ${Math.round((monthlyCombos / 60) * 100)}%`);

const mercuryCount = countByRegex(files.publicMercury);
console.log('🌊 水逆 (public-mercury-retrograde):');
console.log(`   完成文案数: ${mercuryCount}`);
console.log(`   预估进度: ${Math.round((mercuryCount / EXPECTED.publicMercury) * 100)}%`);

console.log('='.repeat(60));
console.log('📍 提示: 生成状态为 idle（当前未在后台运行）');