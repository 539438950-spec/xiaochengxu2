/**
 * 片段文案库进度检查脚本
 * 
 * 使用方式：
 *   node scripts/check-fragment-progress.js
 */

const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const PROGRESS_DIR = path.join(PROJECT_ROOT, 'scripts', '.progress');
const PUBLIC_OUTPUT = path.join(PROJECT_ROOT, 'server', 'src', 'public-fragments.ts');
const PERSONAL_OUTPUT = path.join(PROJECT_ROOT, 'server', 'src', 'personal-fragments.ts');

const ZODIAC_SIGNS = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];
const SCORE_RANGES = ['90-100', '80-89', '70-79', '60-69', '50-59', '0-49'];
const FORTUNE_TYPES = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];
const NATAL_INFLUENCES = ['有利', '中性', '不利'];
const FRAGMENT_TYPES = ['state', 'advice'];

// 大众版总组合数
const PUBLIC_TOTAL = ZODIAC_SIGNS.length * SCORE_RANGES.length * FORTUNE_TYPES.length * FRAGMENT_TYPES.length; // 720
// 个性化版总组合数
const PERSONAL_TOTAL = ZODIAC_SIGNS.length * SCORE_RANGES.length * FORTUNE_TYPES.length * NATAL_INFLUENCES.length * FRAGMENT_TYPES.length; // 2160

function loadProgressFile(type) {
  const p = path.join(PROGRESS_DIR, `fragment-${type}.json`);
  if (!fs.existsSync(p)) return {};
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch {
    return {};
  }
}

function countDataFromFile(filePath) {
  if (!fs.existsSync(filePath)) return 0;
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const match = content.match(/export const \w+\s*=\s*/);
    if (!match) return 0;
    const jsonStr = content.slice(match.index + match[0].length).trim();
    // 去掉末尾的 as Record<...> 类型断言
    let clean = jsonStr;
    const asIdx = clean.lastIndexOf(' as Record');
    if (asIdx > 0) clean = clean.slice(0, asIdx).trim();
    if (clean.endsWith(';')) clean = clean.slice(0, -1).trim();
    const data = JSON.parse(clean);

    let count = 0;
    for (const sign of Object.values(data)) {
      for (const score of Object.values(sign)) {
        for (const fortune of Object.values(score)) {
          if (fortune.state) count += fortune.state.length;
          if (fortune.advice) count += fortune.advice.length;
          // 个性化版多一层
          for (const natal of Object.values(fortune)) {
            if (natal && typeof natal === 'object' && natal.state) {
              count += natal.state.length;
            }
            if (natal && typeof natal === 'object' && natal.advice) {
              count += natal.advice.length;
            }
          }
        }
      }
    }
    return count;
  } catch {
    return 0;
  }
}

function checkPublicProgress() {
  console.log('===== 大众版片段进度 =====\n');

  const progress = loadProgressFile('public');
  const done = Object.values(progress).filter(v => v).length;
  const percent = ((done / PUBLIC_TOTAL) * 100).toFixed(1);

  console.log(`组合进度: ${done}/${PUBLIC_TOTAL} (${percent}%)`);

  // 按星座统计
  console.log('\n按星座统计:');
  for (const sign of ZODIAC_SIGNS) {
    let signDone = 0;
    const signTotal = SCORE_RANGES.length * FORTUNE_TYPES.length * FRAGMENT_TYPES.length;
    for (const sr of SCORE_RANGES) {
      for (const ft of FORTUNE_TYPES) {
        for (const ftype of FRAGMENT_TYPES) {
          const key = `${sign}|${sr}|${ft}|${ftype}`;
          if (progress[key]) signDone++;
        }
      }
    }
    const bar = '█'.repeat(Math.floor(signDone / signTotal * 20)) + '░'.repeat(20 - Math.floor(signDone / signTotal * 20));
    console.log(`  ${sign} [${bar}] ${signDone}/${signTotal}`);
  }

  // 缺失详情（只列前10个）
  const missing = [];
  for (const sign of ZODIAC_SIGNS) {
    for (const sr of SCORE_RANGES) {
      for (const ft of FORTUNE_TYPES) {
        for (const ftype of FRAGMENT_TYPES) {
          const key = `${sign}|${sr}|${ft}|${ftype}`;
          if (!progress[key]) missing.push(key);
        }
      }
    }
  }
  if (missing.length > 0) {
    console.log(`\n缺失组合 (前10):`);
    missing.slice(0, 10).forEach(k => console.log(`  ❌ ${k}`));
    if (missing.length > 10) console.log(`  ... 还有 ${missing.length - 10} 个`);
  }
}

function checkPersonalProgress() {
  console.log('\n===== 个性化版片段进度 =====\n');

  const progress = loadProgressFile('personal');
  const done = Object.values(progress).filter(v => v).length;
  const percent = ((done / PERSONAL_TOTAL) * 100).toFixed(1);

  console.log(`组合进度: ${done}/${PERSONAL_TOTAL} (${percent}%)`);

  // 按星座统计
  console.log('\n按星座统计:');
  for (const sign of ZODIAC_SIGNS) {
    let signDone = 0;
    const signTotal = SCORE_RANGES.length * FORTUNE_TYPES.length * NATAL_INFLUENCES.length * FRAGMENT_TYPES.length;
    for (const sr of SCORE_RANGES) {
      for (const ft of FORTUNE_TYPES) {
        for (const ni of NATAL_INFLUENCES) {
          for (const ftype of FRAGMENT_TYPES) {
            const key = `${sign}|${sr}|${ft}|${ni}|${ftype}`;
            if (progress[key]) signDone++;
          }
        }
      }
    }
    const bar = '█'.repeat(Math.floor(signDone / signTotal * 20)) + '░'.repeat(20 - Math.floor(signDone / signTotal * 20));
    console.log(`  ${sign} [${bar}] ${signDone}/${signTotal}`);
  }

  // 缺失详情（只列前10个）
  const missing = [];
  for (const sign of ZODIAC_SIGNS) {
    for (const sr of SCORE_RANGES) {
      for (const ft of FORTUNE_TYPES) {
        for (const ni of NATAL_INFLUENCES) {
          for (const ftype of FRAGMENT_TYPES) {
            const key = `${sign}|${sr}|${ft}|${ni}|${ftype}`;
            if (!progress[key]) missing.push(key);
          }
        }
      }
    }
  }
  if (missing.length > 0) {
    console.log(`\n缺失组合 (前10):`);
    missing.slice(0, 10).forEach(k => console.log(`  ❌ ${k}`));
    if (missing.length > 10) console.log(`  ... 还有 ${missing.length - 10} 个`);
  }
}

// 主流程
checkPublicProgress();
checkPersonalProgress();

console.log('\n===== 总体汇总 =====');
const pubProgress = loadProgressFile('public');
const perProgress = loadProgressFile('personal');
const pubDone = Object.values(pubProgress).filter(v => v).length;
const perDone = Object.values(perProgress).filter(v => v).length;
const totalDone = pubDone + perDone;
const totalAll = PUBLIC_TOTAL + PERSONAL_TOTAL;

// 片段条数估算
const pubFrags = pubDone * 8;
const perFrags = perDone * 8;
console.log(`大众版: ${pubDone}/${PUBLIC_TOTAL} 组 → ~${pubFrags}/5760 条片段`);
console.log(`个性化版: ${perDone}/${PERSONAL_TOTAL} 组 → ~${perFrags}/17280 条片段`);
console.log(`合计: ${totalDone}/${totalAll} 组 → ~${pubFrags + perFrags}/23040 条片段 (${((totalDone / totalAll) * 100).toFixed(1)}%)`);
