// 检查 V2 片段库完整性
import { personalFragments } from '../server/src/personal-fragments.ts' with { type: 'module' };
// 注意：TS 文件需要 tsx 运行，这里用 createRequire
import { createRequire } from 'module';
const require = createRequire(import.meta.url);

const pf = require('../server/src/personal-fragments.ts');
const pub = require('../server/src/public-fragments.ts');

const EXPECTED_RANGES = ['90-100','80-89','70-79','60-69','50-59','0-49'];
const EXPECTED_TYPES = ['综合运势','爱情运势','事业运势','财运运势','健康运势'];
const EXPECTED_NATAL = ['有利','中性','不利'];

function checkPersonal() {
  const signs = Object.keys(pf.personalFragments);
  const issues = [];
  let totalGroups = 0, completeGroups = 0;

  signs.sort().forEach(sign => {
    const ranges = Object.keys(pf.personalFragments[sign]);
    EXPECTED_RANGES.forEach(range => {
      if (!pf.personalFragments[sign][range]) {
        issues.push(`❌ ${sign} 缺少分段 ${range}`);
        return;
      }
      EXPECTED_TYPES.forEach(type => {
        if (!pf.personalFragments[sign][range][type]) {
          issues.push(`❌ ${sign}/${range}/${type} 缺失`);
          return;
        }
        EXPECTED_NATAL.forEach(natal => {
          totalGroups++;
          const g = pf.personalFragments[sign][range][type][natal];
          if (!g) {
            issues.push(`❌ ${sign}/${range}/${type}/${natal} 缺失`);
            return;
          }
          const stateOk = g.state && g.state.length >= 8;
          const adviceOk = g.advice && g.advice.length >= 8;
          if (stateOk && adviceOk) {
            completeGroups++;
          } else {
            issues.push(`⚠ ${sign}/${range}/${type}/${natal}: state=${g.state?.length||0}/8, advice=${g.advice?.length||0}/8`);
          }
        });
      });
    });
  });

  console.log('=== V2 个性化片段库 (personal-fragments) ===');
  console.log(`星座覆盖: ${signs.length}/12`);
  console.log(`总需: 12×6×5×3 = 1080 组, 完整: ${completeGroups}, 缺失: ${1080-completeGroups}`);
  if (issues.length === 0) console.log('✅ 全部完整\n');
  else issues.forEach(i => console.log(i));
}

function checkPublic() {
  const signs = Object.keys(pub.publicFragments);
  const issues = [];
  let totalGroups = 0, completeGroups = 0;

  signs.sort().forEach(sign => {
    const ranges = Object.keys(pub.publicFragments[sign]);
    EXPECTED_RANGES.forEach(range => {
      if (!pub.publicFragments[sign][range]) {
        // Don't flag if sign only has partial ranges by design - just count
        return;
      }
      EXPECTED_TYPES.forEach(type => {
        if (!pub.publicFragments[sign][range][type]) {
          issues.push(`❌ ${sign}/${range}/${type} 缺失`);
          return;
        }
        totalGroups++;
        const g = pub.publicFragments[sign][range][type];
        const stateOk = g.state && g.state.length >= 8;
        const adviceOk = g.advice && g.advice.length >= 8;
        if (stateOk && adviceOk) {
          completeGroups++;
        } else {
          issues.push(`⚠ ${sign}/${range}/${type}: state=${g.state?.length||0}/8, advice=${g.advice?.length||0}/8`);
        }
      });
    });
  });

  // Check which signs are missing which ranges
  signs.sort().forEach(sign => {
    const ranges = Object.keys(pub.publicFragments[sign]);
    const missingRanges = EXPECTED_RANGES.filter(r => !ranges.includes(r));
    if (missingRanges.length > 0) {
      issues.push(`❌ ${sign}: 缺分段 [${missingRanges.join(', ')}]`);
    }
  });

  console.log('=== V2 大众版片段库 (public-fragments) ===');
  console.log(`星座覆盖: ${signs.length}/12`);
  console.log(`总需: 12×6×5 = 360 组, 完整: ${completeGroups}, 缺失: ${360-completeGroups}`);
  if (issues.length === 0) console.log('✅ 全部完整\n');
  else issues.forEach(i => console.log(i));
}

checkPersonal();
checkPublic();
