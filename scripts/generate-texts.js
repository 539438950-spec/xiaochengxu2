// 批量生成文案脚本
// 使用方法: node scripts/generate-texts.js
// 会调用本地后端API生成文案，并将结果写入 src/utils/generated-texts.json

const http = require('http');

function fetchTexts(params) {
  return new Promise((resolve, reject) => {
    const qs = Object.entries(params)
      .filter(([_, v]) => v !== undefined && v !== null && v !== '')
      .map(([k, v]) => `${k}=${encodeURIComponent(v)}`)
      .join('&');
    
    const url = `http://localhost:3000/api/generate-texts?${qs}`;
    console.log(`  请求: ${params.type} ${params.fortuneType || params.dimension || params.aspectType || ''} ${params.scoreRange || ''}`);
    
    http.get(url, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          const json = JSON.parse(data);
          if (json.status === 'success' && Array.isArray(json.data)) {
            resolve(json.data.map(item => item.content));
          } else {
            console.error(`  ❌ 返回异常:`, JSON.stringify(json).slice(0, 200));
            resolve(null);
          }
        } catch (e) {
          console.error(`  ❌ 解析失败:`, data.slice(0, 200));
          resolve(null);
        }
      });
    }).on('error', (e) => {
      console.error(`  ❌ 请求失败:`, e.message);
      resolve(null);
    });
  });
}

async function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

async function retryFetch(params, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const result = await fetchTexts(params);
    if (result && result.length >= 7) return result;
    console.log(`  重试 ${i + 1}/${maxRetries}...`);
    await sleep(2000);
  }
  return null;
}

async function main() {
  const results = {
    daily: {},      // key: "木星_土星_水星_分段_类型" -> string[7]
    natal: {},      // key: "星座_维度" -> string[7]
    ascendant: {},  // key: "星座" -> string[7]
    aspect: {},     // key: "相位类型" -> string[7]
  };

  // ==================== 1. 相位文案库 (5种 × 7条 = 35条) ====================
  console.log('\n=== 1. 相位文案库 ===');
  const aspectTypes = [
    { key: 'conjunction', label: '合相' },
    { key: 'sextile', label: '六分相' },
    { key: 'square', label: '四分相' },
    { key: 'trine', label: '三分相' },
    { key: 'opposition', label: '对分相' },
  ];
  for (const at of aspectTypes) {
    const texts = await retryFetch({ type: 'aspect', aspectType: at.label });
    if (texts) {
      results.aspect[at.key] = texts;
      console.log(`  ✅ ${at.label}: ${texts.length}条`);
    } else {
      console.log(`  ❌ ${at.label}: 失败`);
    }
    await sleep(1000);
  }

  // ==================== 2. 上升星座文案库 (12星座 × 7条 = 84条) ====================
  console.log('\n=== 2. 上升星座文案库 ===');
  const signs = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];
  for (const sign of signs) {
    const texts = await retryFetch({ type: 'ascendant', sign });
    if (texts) {
      results.ascendant[sign] = texts;
      console.log(`  ✅ ${sign}: ${texts.length}条`);
    } else {
      console.log(`  ❌ ${sign}: 失败`);
    }
    await sleep(1000);
  }

  // ==================== 3. 本命盘文案库 (12星座 × 5维度 × 7条 = 420条) ====================
  console.log('\n=== 3. 本命盘文案库 ===');
  const dimensions = ['性格本质', '情感模式', '天赋事业', '财富格局', '健康提示'];
  for (const sign of signs) {
    for (const dim of dimensions) {
      const texts = await retryFetch({ type: 'natal', sign, dimension: dim });
      const key = `${sign}_${dim}`;
      if (texts) {
        results.natal[key] = texts;
        console.log(`  ✅ ${sign} ${dim}: ${texts.length}条`);
      } else {
        console.log(`  ❌ ${sign} ${dim}: 失败`);
      }
      await sleep(800);
    }
  }

  // ==================== 4. 今日运势文案库 (12子组合 × 6分段 × 5类型 × 7条 = 2520条) ====================
  console.log('\n=== 4. 今日运势文案库 ===');
  const celestialCombos = [
    { jupiter: '双子座', saturn: '双鱼座' },
    { jupiter: '双子座', saturn: '白羊座' },
    { jupiter: '巨蟹座', saturn: '双鱼座' },
    { jupiter: '巨蟹座', saturn: '白羊座' },
    { jupiter: '狮子座', saturn: '白羊座' },
    { jupiter: '狮子座', saturn: '金牛座' },
  ];
  const mercuryStates = [false, true];
  const scoreRanges = ['90-100', '80-89', '70-79', '60-69', '50-59', '0-49'];
  const fortuneTypes = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];
  
  let dailyCount = 0;
  let dailyTotal = celestialCombos.length * mercuryStates.length * scoreRanges.length * fortuneTypes.length;
  console.log(`  总计: ${dailyTotal} 组，预计需要 ${Math.ceil(dailyTotal * 1.8 / 60)} 分钟`);
  
  for (const combo of celestialCombos) {
    for (const mr of mercuryStates) {
      for (const sr of scoreRanges) {
        for (const ft of fortuneTypes) {
          dailyCount++;
          const key = `${combo.jupiter}_${combo.saturn}_${mr ? '逆行' : '顺行'}_${sr}_${ft}`;
          if (dailyCount % 10 === 0) {
            console.log(`  进度: ${dailyCount}/${dailyTotal}`);
          }
          
          const texts = await retryFetch({
            type: 'daily',
            jupiterSign: combo.jupiter,
            saturnSign: combo.saturn,
            mercuryRetrograde: String(mr),
            scoreRange: sr,
            fortuneType: ft,
          });
          
          if (texts) {
            results.daily[key] = texts;
          } else {
            console.log(`  ❌ ${key}: 失败`);
          }
          await sleep(800);
        }
      }
    }
  }

  // 保存结果
  const fs = require('fs');
  const outputPath = './src/utils/generated-texts.json';
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2), 'utf-8');
  
  const dailySuccess = Object.keys(results.daily).length;
  const natalSuccess = Object.keys(results.natal).length;
  const ascSuccess = Object.keys(results.ascendant).length;
  const aspectSuccess = Object.keys(results.aspect).length;
  
  console.log('\n=== 生成完成 ===');
  console.log(`今日运势: ${dailySuccess}/${dailyTotal} 组 × 7条 = ${dailySuccess * 7}条`);
  console.log(`本命盘: ${natalSuccess}/60 组 × 7条 = ${natalSuccess * 7}条`);
  console.log(`上升星座: ${ascSuccess}/12 组 × 7条 = ${ascSuccess * 7}条`);
  console.log(`相位: ${aspectSuccess}/5 组 × 7条 = ${aspectSuccess * 7}条`);
  console.log(`总计: ${dailySuccess * 7 + natalSuccess * 7 + ascSuccess * 7 + aspectSuccess * 7}条`);
  console.log(`\n输出文件: ${outputPath}`);
}

main().catch(console.error);
