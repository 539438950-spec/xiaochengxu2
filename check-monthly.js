const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, 'scripts', '.progress', 'monthly.json');
const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

console.log('=== monthly.json 检查 ===\n');

let totalEntries = 0;
let maxTextsPerEntry = 0;
let exampleCombo = null;
let exampleKey = null;

for (const [comboKey, comboData] of Object.entries(data)) {
  for (const [key, texts] of Object.entries(comboData)) {
    if (Array.isArray(texts)) {
      totalEntries++;
      if (texts.length > maxTextsPerEntry) {
        maxTextsPerEntry = texts.length;
        exampleCombo = comboKey;
        exampleKey = key;
      }
    }
  }
}

console.log(`总条目数: ${totalEntries}`);
console.log(`每个条件最多文案数: ${maxTextsPerEntry}`);
console.log();

if (exampleCombo && exampleKey) {
  console.log(`示例: ${exampleCombo} / ${exampleKey}`);
  console.log(`该条件下的文案数: ${data[exampleCombo][exampleKey].length}`);
  console.log();
  console.log('前3条文案:');
  for (let i = 0; i < Math.min(3, data[exampleCombo][exampleKey].length); i++) {
    console.log(`\n${i+1}. ${data[exampleCombo][exampleKey][i].substring(0, 100)}...`);
  }
}
