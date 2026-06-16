const fs = require('fs');
const path = require('path');

const progressDir = path.join(__dirname, 'scripts', '.progress');

function checkProgress(file) {
  const filePath = path.join(progressDir, file);
  if (!fs.existsSync(filePath)) {
    console.log(`${file}: 不存在`);
    return { total: 0, comboKeys: 0, scoreRanges: 0, categories: 0 };
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let total = 0;
  const comboKeys = Object.keys(data).length;
  let scoreRanges = new Set();
  let categories = new Set();

  for (const [comboKey, comboData] of Object.entries(data)) {
    for (const [key, texts] of Object.entries(comboData)) {
      if (Array.isArray(texts)) {
        total += texts.length;
        const parts = key.split('_');
        if (parts.length >= 2) {
          scoreRanges.add(parts[0]);
          categories.add(parts[1]);
        }
      }
    }
  }

  console.log(`${file}:`);
  console.log(`  总条数: ${total}`);
  console.log(`  天象组合数: ${comboKeys}`);
  console.log(`  分数段数: ${scoreRanges.size}`);
  console.log(`  类别数: ${categories.size}`);
  console.log(`  分数段: ${Array.from(scoreRanges).join(', ')}`);
  console.log(`  类别: ${Array.from(categories).join(', ')}`);
  
  const expected = comboKeys * scoreRanges.size * categories.size;
  console.log(`  预期条数: ${expected} (假设每个条件1条)`);
  console.log();

  return { total, comboKeys, scoreRanges: scoreRanges.size, categories: categories.size };
}

console.log('=== 进度文件详细检查 ===\n');
checkProgress('weekly.json');
checkProgress('monthly.json');
