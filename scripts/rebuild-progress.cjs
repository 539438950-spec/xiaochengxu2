// 根据实际数据重建进度文件，确保只补真正缺失的
const fs = require('fs');
const path = require('path');

const PROJECT_ROOT = path.resolve(__dirname, '..');
const PROGRESS_DIR = path.join(PROJECT_ROOT, 'scripts', '.progress');
const PUBLIC = path.join(PROJECT_ROOT, 'server', 'src', 'public-fragments.ts');
const PERSONAL = path.join(PROJECT_ROOT, 'server', 'src', 'personal-fragments.ts');

function rebuildPublic() {
  const content = fs.readFileSync(PUBLIC, 'utf-8');
  const match = content.match(/export const publicFragments\s*=\s*/);
  if (!match) { console.log('❌ 无法解析 public-fragments.ts'); return; }
  let jsonStr = content.slice(match.index + match[0].length).trim();
  const asIdx = jsonStr.lastIndexOf(' as Record');
  if (asIdx > 0) jsonStr = jsonStr.slice(0, asIdx).trim();
  if (jsonStr.endsWith(';')) jsonStr = jsonStr.slice(0, -1).trim();
  const data = JSON.parse(jsonStr);

  const progress = {};
  let count = 0;
  for (const sign of Object.keys(data)) {
    for (const scoreRange of Object.keys(data[sign])) {
      for (const fortuneType of Object.keys(data[sign][scoreRange])) {
        const group = data[sign][scoreRange][fortuneType];
        if (group.state && group.state.length >= 8) {
          progress[`${sign}|${scoreRange}|${fortuneType}|state`] = true;
          count++;
        }
        if (group.advice && group.advice.length >= 8) {
          progress[`${sign}|${scoreRange}|${fortuneType}|advice`] = true;
          count++;
        }
      }
    }
  }

  const outPath = path.join(PROGRESS_DIR, 'fragment-public.json');
  if (!fs.existsSync(PROGRESS_DIR)) fs.mkdirSync(PROGRESS_DIR, { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(progress, null, 2));
  console.log(`✅ 大众版进度: ${Object.keys(progress).length} 组`);
}

function rebuildPersonal() {
  const content = fs.readFileSync(PERSONAL, 'utf-8');
  const match = content.match(/export const personalFragments\s*=\s*/);
  if (!match) { console.log('❌ 无法解析 personal-fragments.ts'); return; }
  let jsonStr = content.slice(match.index + match[0].length).trim();
  const asIdx = jsonStr.lastIndexOf(' as Record');
  if (asIdx > 0) jsonStr = jsonStr.slice(0, asIdx).trim();
  if (jsonStr.endsWith(';')) jsonStr = jsonStr.slice(0, -1).trim();
  const data = JSON.parse(jsonStr);

  const progress = {};
  let count = 0;
  for (const sign of Object.keys(data)) {
    for (const scoreRange of Object.keys(data[sign])) {
      for (const fortuneType of Object.keys(data[sign][scoreRange])) {
        for (const natalInfluence of Object.keys(data[sign][scoreRange][fortuneType])) {
          const group = data[sign][scoreRange][fortuneType][natalInfluence];
          if (group.state && group.state.length >= 8) {
            progress[`${sign}|${scoreRange}|${fortuneType}|${natalInfluence}|state`] = true;
            count++;
          }
          if (group.advice && group.advice.length >= 8) {
            progress[`${sign}|${scoreRange}|${fortuneType}|${natalInfluence}|advice`] = true;
            count++;
          }
        }
      }
    }
  }

  const outPath = path.join(PROGRESS_DIR, 'fragment-personal.json');
  fs.writeFileSync(outPath, JSON.stringify(progress, null, 2));
  console.log(`✅ 个性化版进度: ${Object.keys(progress).length} 组`);
}

rebuildPublic();
rebuildPersonal();
