// 检查 V2 片段库完整性
const { personalFragments } = require('../server/src/personal-fragments.ts');
const { publicFragments } = require('../server/src/public-fragments.ts');

const EXPECTED_RANGES = ['90-100','80-89','70-79','60-69','50-59','0-49'];
const EXPECTED_TYPES = ['综合运势','爱情运势','事业运势','财运运势','健康运势'];
const EXPECTED_NATAL = ['有利','中性','不利'];

// ===== 个性化片段 =====
console.log('=== V2 个性化片段库 (personal-fragments) ===');
const pSigns = Object.keys(personalFragments).sort();
console.log(`星座覆盖: ${pSigns.length}/12 [${pSigns.join(', ')}]`);

let pTotal = 0, pComplete = 0;
const pIssues = [];

pSigns.forEach(sign => {
  EXPECTED_RANGES.forEach(range => {
    if (!personalFragments[sign] || !personalFragments[sign][range]) {
      pIssues.push(`❌ ${sign}/${range} 整个分段缺失`);
      return;
    }
    EXPECTED_TYPES.forEach(type => {
      if (!personalFragments[sign][range][type]) {
        pIssues.push(`❌ ${sign}/${range}/${type} 类型缺失`);
        return;
      }
      EXPECTED_NATAL.forEach(natal => {
        pTotal++;
        const g = personalFragments[sign][range][type][natal];
        if (!g) { pIssues.push(`❌ ${sign}/${range}/${type}/${natal} 缺失`); return; }
        const s = g.state ? g.state.length : 0;
        const a = g.advice ? g.advice.length : 0;
        if (s >= 8 && a >= 8) pComplete++;
        else pIssues.push(`⚠ ${sign}/${range}/${type}/${natal}: state=${s}/8 advice=${a}/8`);
      });
    });
  });
});

console.log(`总需: 12×6×5×3 = 1080, 完整: ${pComplete}/${pTotal}, 问题: ${pIssues.length}`);
pIssues.forEach(i => console.log(i));
if (pIssues.length === 0) console.log('✅ 全部完整');

// ===== 大众版片段 =====
console.log('\n=== V2 大众版片段库 (public-fragments) ===');
const uSigns = Object.keys(publicFragments).sort();
console.log(`星座覆盖: ${uSigns.length}/12 [${uSigns.join(', ')}]`);

let uTotal = 0, uComplete = 0;
const uIssues = [];

uSigns.forEach(sign => {
  EXPECTED_RANGES.forEach(range => {
    if (!publicFragments[sign] || !publicFragments[sign][range]) {
      uIssues.push(`❌ ${sign}/${range} 整个分段缺失`);
      return;
    }
    EXPECTED_TYPES.forEach(type => {
      if (!publicFragments[sign][range][type]) {
        uIssues.push(`❌ ${sign}/${range}/${type} 类型缺失`);
        return;
      }
      uTotal++;
      const g = publicFragments[sign][range][type];
      const s = g.state ? g.state.length : 0;
      const a = g.advice ? g.advice.length : 0;
      if (s >= 8 && a >= 8) uComplete++;
      else uIssues.push(`⚠ ${sign}/${range}/${type}: state=${s}/8 advice=${a}/8`);
    });
  });
});

console.log(`总需: 12×6×5 = 360, 完整: ${uComplete}/${uTotal}, 问题: ${uIssues.length}`);
uIssues.forEach(i => console.log(i));
if (uIssues.length === 0) console.log('✅ 全部完整');
