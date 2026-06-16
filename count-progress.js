const fs = require('fs');
const path = require('path');

const progressDir = path.join(__dirname, 'scripts', '.progress');

function countProgress(file) {
  const filePath = path.join(progressDir, file);
  if (!fs.existsSync(filePath)) {
    console.log(`${file}: 不存在`);
    return 0;
  }

  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  let total = 0;
  let emptyKeys = 0;

  for (const [comboKey, comboData] of Object.entries(data)) {
    for (const [scoreKey, texts] of Object.entries(comboData)) {
      if (Array.isArray(texts)) {
        total += texts.length;
        if (texts.length === 0) {
          emptyKeys++;
        }
      }
    }
  }

  console.log(`${file}: ${total}条文案, ${emptyKeys}个空条件`);
  return total;
}

console.log('=== 已生成文案条数统计 ===\n');
const files = [
  'daily.json',
  'weekly.json', 
  'monthly.json',
  'natal.json',
  'ascendant.json',
  'aspect.json',
  'mercury-retrograde.json'
];

let grandTotal = 0;
files.forEach(file => {
  grandTotal += countProgress(file);
});

console.log(`\n总计: ${grandTotal}条文案`);
