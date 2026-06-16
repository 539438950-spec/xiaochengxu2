
import * as fs from 'fs';
import * as path from 'path';

const PROJECT_ROOT = path.resolve(__dirname, '.');

function countInTsFile(tsPath: string, exportName: string): number {
  if (!fs.existsSync(tsPath)) return 0;
  try {
    const content = fs.readFileSync(tsPath, 'utf-8');
    const regex = new RegExp(`export\\s+const\\s+${exportName}\\s*[^=]*=\\s*`);
    const match = content.match(regex);
    if (!match) return 0;
    
    const startIdx = content.indexOf(match[0]) + match[0].length;
    const sliceStart = content.indexOf('{', startIdx - 1);
    if (sliceStart === -1) return 0;
    
    let depth = 0;
    let endIdx = sliceStart;
    for (let i = sliceStart; i &lt; content.length; i++) {
      if (content[i] === '{') depth++;
      if (content[i] === '}') depth--;
      if (depth === 0) { endIdx = i; break; }
    }
    const jsonStr = content.slice(sliceStart, endIdx + 1);
    const cleaned = jsonStr.replace(/,\s*([}\]])/g, '$1');
    const data = JSON.parse(cleaned);
    
    let count = 0;
    function traverse(obj: any): void {
      if (Array.isArray(obj)) {
        count += obj.length;
      } else if (obj &amp;&amp; typeof obj === 'object') {
        for (const val of Object.values(obj)) {
          traverse(val);
        }
      }
    }
    traverse(data);
    return count;
  } catch (e: any) {
    console.error(`Error counting ${exportName}:`, e.message);
    return 0;
  }
}

console.log('📊 文案条数统计：\n');

const daily = countInTsFile(path.join(PROJECT_ROOT, 'server/src/daily-texts.ts'), 'generatedDailyTexts');
const weekly = countInTsFile(path.join(PROJECT_ROOT, 'server/src/weekly-texts.ts'), 'generatedWeeklyTexts');
const monthly = countInTsFile(path.join(PROJECT_ROOT, 'server/src/monthly-texts.ts'), 'generatedMonthlyTexts');

console.log(`  每日运势: ${daily.toLocaleString()} 条`);
console.log(`  每周运势: ${weekly.toLocaleString()} 条`);
console.log(`  每月运势: ${monthly.toLocaleString()} 条`);

console.log('\n  本地文案（本命盘+上升+相位）:');
const natalPath = path.join(PROJECT_ROOT, 'src/utils/generated-texts.ts');
if (fs.existsSync(natalPath)) {
  const content = fs.readFileSync(natalPath, 'utf-8');
  
  // 统计本命盘
  const natalMatch = content.match(/export\s+const\s+generatedNatalTexts[^=]*=\s*(\{[\s\S]*?\n\});/);
  if (natalMatch) {
    try {
      const cleaned = natalMatch[1].replace(/,\s*([}\]])/g, '$1');
      const data = JSON.parse(cleaned);
      let count = 0;
      for (const sign of Object.values(data)) {
        for (const texts of Object.values(sign as any)) {
          count += (texts as string[]).length;
        }
      }
      console.log(`    本命盘: ${count.toLocaleString()} 条`);
    } catch {}
  }
  
  // 统计上升星座
  const ascendantMatch = content.match(/export\s+const\s+generatedAscendantTexts[^=]*=\s*(\{[\s\S]*?\n\});/);
  if (ascendantMatch) {
    try {
      const cleaned = ascendantMatch[1].replace(/,\s*([}\]])/g, '$1');
      const data = JSON.parse(cleaned);
      let count = 0;
      for (const texts of Object.values(data)) {
        count += (texts as string[]).length;
      }
      console.log(`    上升星座: ${count.toLocaleString()} 条`);
    } catch {}
  }
  
  // 统计相位
  const aspectMatch = content.match(/export\s+const\s+generatedAspectTexts[^=]*=\s*(\{[\s\S]*?\n\});/);
  if (aspectMatch) {
    try {
      const cleaned = aspectMatch[1].replace(/,\s*([}\]])/g, '$1');
      const data = JSON.parse(cleaned);
      let count = 0;
      for (const texts of Object.values(data)) {
        count += (texts as string[]).length;
      }
      console.log(`    相位: ${count.toLocaleString()} 条`);
    } catch {}
  }
}

// 统计水逆
const mercuryPath = path.join(PROJECT_ROOT, 'server/src/mercury-retrograde-texts.ts');
if (fs.existsSync(mercuryPath)) {
  console.log('\n  水逆文案:');
  const mercuryMatch = fs.readFileSync(mercuryPath, 'utf-8').match(/export\s+const\s+mercuryRetrogradeTexts[^=]*=\s*(\{[\s\S]*?\n\});/);
  if (mercuryMatch) {
    try {
      const cleaned = mercuryMatch[1].replace(/,\s*([}\]])/g, '$1');
      const data = JSON.parse(cleaned);
      let count = 0;
      function traverse(obj: any): void {
        if (Array.isArray(obj)) {
          count += obj.length;
        } else if (obj &amp;&amp; typeof obj === 'object') {
          for (const val of Object.values(obj)) {
            traverse(val);
          }
        }
      }
      traverse(data);
      console.log(`    水逆: ${count.toLocaleString()} 条`);
    } catch {}
  }
}

console.log('\n✅ 统计完成');

