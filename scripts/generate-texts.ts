/**
 * 标准化文案库生成脚本
 * 
 * 使用方式：
 *   npx tsx scripts/generate-texts.ts daily       # 只生成日运势
 *   npx tsx scripts/generate-texts.ts weekly       # 只生成周运势
 *   npx tsx scripts/generate-texts.ts monthly      # 只生成月运势
 *   npx tsx scripts/generate-texts.ts natal        # 只生成本命盘
 *   npx tsx scripts/generate-texts.ts ascendant    # 只生成上升星座
 *   npx tsx scripts/generate-texts.ts aspect       # 只生成相位
 *   npx tsx scripts/generate-texts.ts local        # 生成本地文案(本命盘+上升+相位)
 *   npx tsx scripts/generate-texts.ts server       # 生成服务端文案(日+周+月)
 *   npx tsx scripts/generate-texts.ts all          # 生成全部
 * 
 * 强制重新生成（清空已有进度，从零开始）：
 *   npx tsx scripts/generate-texts.ts all --force
 *   npx tsx scripts/generate-texts.ts daily --force
 * 
 * 后台运行：
 *   nohup npx tsx scripts/generate-texts.ts all > /tmp/generate-texts.log 2>&1 &
 *   tail -f /tmp/generate-texts.log
 * 
 * 提示词配置：
 *   编辑 scripts/prompts.json 即可修改所有提示词，改完直接运行脚本
 * 
 * 输出文件（固定路径，后端自动加载）：
 *   server/src/daily-texts.ts       → generatedDailyTexts
 *   server/src/weekly-texts.ts      → generatedWeeklyTexts
 *   server/src/monthly-texts.ts     → generatedMonthlyTexts
 *   src/utils/generated-texts.ts    → generatedNatalTexts + generatedAscendantTexts + generatedAspectTexts
 */

import { LLMClient, Config } from 'coze-coding-dev-sdk';
import * as fs from 'fs';
import * as path from 'path';

// ==================== 参数解析 ====================

const rawArgs = process.argv.slice(2);
const FORCE_REGEN = rawArgs.includes('--force');
const task = rawArgs.find(a => !a.startsWith('--')) || 'all';

if (FORCE_REGEN) {
  console.log('  ⚡ --force 模式：将清空所有已有进度，从零重新生成');
}

// ==================== 配置加载 ====================

const PROJECT_ROOT = path.resolve(__dirname, '..');
const PROMPTS_PATH = path.join(PROJECT_ROOT, 'scripts', 'prompts.json');

function loadConfig() {
  if (!fs.existsSync(PROMPTS_PATH)) {
    console.error('❌ 找不到 scripts/prompts.json 配置文件');
    process.exit(1);
  }
  return JSON.parse(fs.readFileSync(PROMPTS_PATH, 'utf-8'));
}

const config = loadConfig();

// ==================== 常量定义 ====================

const ZODIAC_SIGNS = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];

const SCORE_RANGES = ['90-100', '80-89', '70-79', '60-69', '50-59', '0-49'];

const CATEGORIES = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];

const COMBO_KEYS = [
  // 2024-2035年实际天文组合（木星星座_土星星座_水星状态）
  '双子座_双鱼座_顺行', '双子座_双鱼座_逆行',
  '巨蟹座_双鱼座_顺行', '巨蟹座_双鱼座_逆行',
  '巨蟹座_白羊座_顺行', '巨蟹座_白羊座_逆行',
  '狮子座_白羊座_顺行', '狮子座_白羊座_逆行',
  '处女座_白羊座_顺行', '处女座_白羊座_逆行',
  '处女座_金牛座_顺行', '处女座_金牛座_逆行',
  '天秤座_金牛座_顺行', '天秤座_金牛座_逆行',
  '天蝎座_金牛座_顺行', '天蝎座_金牛座_逆行',
  '天蝎座_双子座_顺行', '天蝎座_双子座_逆行',
  '射手座_双子座_顺行', '射手座_双子座_逆行',
  '摩羯座_双子座_顺行', '摩羯座_双子座_逆行',
  '水瓶座_双子座_顺行', '水瓶座_双子座_逆行',
  '水瓶座_巨蟹座_顺行', '水瓶座_巨蟹座_逆行',
  '双鱼座_巨蟹座_顺行', '双鱼座_巨蟹座_逆行',
  '白羊座_巨蟹座_顺行', '白羊座_巨蟹座_逆行',
  '白羊座_狮子座_顺行', '白羊座_狮子座_逆行',
  '金牛座_狮子座_顺行', '金牛座_狮子座_逆行',
  '双子座_狮子座_顺行', '双子座_狮子座_逆行',
];

const ASPECT_TYPES: Record<string, string> = {
  'conjunction': '合相（0°）— 两颗行星能量融合，力量集中',
  'sextile': '六分相（60°）— 行星间和谐互动，带来机遇',
  'square': '四分相（90°）— 行星间产生张力，推动成长',
  'trine': '三分相（120°）— 行星间流畅协作，天赋所在',
  'opposition': '对分相（180°）— 行星间对立拉扯，需要平衡',
};

const NATAL_DIMENSIONS: Record<string, string> = {
  '性格本质': '天生性格的核心特质，包括优势、盲点、成长方向、关系模式、人生课题、生命使命',
  '情感模式': '感情表达的风格，包括情感表达、感情优势、感情盲点、成长方向、核心需求、感情课题、感情使命',
  '天赋事业': '事业发展的底色，包括事业底色、事业优势、事业盲点、成长节奏、合作模式、事业课题、事业使命',
  '财富格局': '财务管理的倾向，包括财富底色、财富优势、财富盲点、成长修正、财务关系、财务课题、财富使命',
  '健康提示': '身体健康的关注点，包括体质特点、健康优势、常见问题、健康习惯、情绪影响、健康课题、健康使命',
};

const MERCURY_PHASES: Record<string, string> = {
  'pre-shadow': '前阴影期 — 水星开始减速，能量逐渐累积，需要提前准备和调整',
  'retrograde': '正式逆行期 — 水星正式逆行，沟通和思维容易受阻，适合回顾和整理',
  'post-shadow': '后阴影期 — 水星开始加速，能量逐渐恢复，适合逐步推进之前的计划',
};

const PERIOD_TYPES = ['daily', 'weekly', 'monthly'];

// ==================== 辅助函数 ====================

function getScoreTone(scoreRange: string): string {
  const avg = scoreRange === '90-100' ? 95 : scoreRange === '80-89' ? 85 : scoreRange === '70-79' ? 75 : scoreRange === '60-69' ? 65 : scoreRange === '50-59' ? 55 : 30;
  if (avg >= 90) return '非常好，能量充沛，好运连连';
  if (avg >= 80) return '很好，积极向上，机会不少';
  if (avg >= 70) return '不错，稳中有进，需要主动';
  if (avg >= 60) return '一般，有些挑战，需要调整';
  if (avg >= 50) return '较低，压力较大，需要耐心';
  return '较差，困难较多，注意休息';
}

function getCategoryDesc(category: string): string {
  const map: Record<string, string> = {
    '综合运势': '整体运势概览，涵盖生活的各个方面',
    '爱情运势': '感情方面的运势，包括单身和有伴侣的情况',
    '事业运势': '工作和事业方面的运势，包括职场表现和发展机会',
    '财运运势': '金钱和财务方面的运势，包括收入和支出',
    '健康运势': '身体和心理健康方面的运势，包括精力状态和养生建议',
  };
  return map[category] || '';
}

function getJupiterInfluence(sign: string): string {
  return `木星在${sign}，带来扩张和机遇的能量`;
}
function getSaturnInfluence(sign: string): string {
  return `土星在${sign}，带来约束和考验的能量`;
}
function getMercuryInfluence(retro: boolean): string {
  return retro ? '水星逆行，沟通和思维可能受阻' : '水星顺行，沟通和思维顺畅';
}

// 填充模板
function fillTemplate(template: string, vars: Record<string, string>): string {
  let result = template;
  for (const [key, value] of Object.entries(vars)) {
    result = result.replaceAll(`{${key}}`, value);
  }
  return result;
}

// ==================== LLM 调用 ====================

const client = new LLMClient(new Config());

async function callLLM(systemPrompt: string, userPrompt: string, modelOverride?: string): Promise<string | null> {
  try {
    const useModel = modelOverride || config.model;
    const response = await client.invoke(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      { model: useModel, temperature: config.temperature },
    );
    const raw = typeof response === 'string' ? response : (response as any).content || '';
    const content = typeof raw === 'string' ? raw.trim() : String(raw).trim();
    return content || null;
  } catch (err: any) {
    console.error('  LLM调用失败:', err.message || err);
    return null;
  }
}

function parseJSON(text: string): any {
  try { return JSON.parse(text); } catch {}
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try { return JSON.parse(jsonMatch[0]); } catch {}
  }
  const objMatch = text.match(/\{[\s\S]*\}/);
  if (objMatch) {
    try { return JSON.parse(objMatch[0]); } catch {}
  }
  return null;
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ==================== 进度管理 ====================

function loadProgress(filePath: string): any {
  if (fs.existsSync(filePath)) {
    return JSON.parse(fs.readFileSync(filePath, 'utf-8'));
  }
  return {};
}

function saveProgress(filePath: string, data: any) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf-8');
}

/**
 * 从已有的 TypeScript 文件中提取数据作为进度
 * 注意：TS文件中的数据可能不是标准JSON（含注释、尾逗号等），这里只做尽力恢复
 */
function extractFromTsFile(tsPath: string, exportName: string): any {
  if (!fs.existsSync(tsPath)) return {};
  try {
    const content = fs.readFileSync(tsPath, 'utf-8');
    // 移除注释行和 @ts-nocheck
    const lines = content.split('\n')
      .filter(line => !line.trim().startsWith('//') && !line.includes('@ts-nocheck'))
      .join('\n');
    
    // 匹配 export const xxx: Type = { 或 export const xxx = {
    const regex = new RegExp(`export\\s+const\\s+${exportName}\\s*[^=]*=\\s*`);
    const match = lines.match(regex);
    if (!match) return {};
    
    const startIdx = lines.indexOf(match[0]) + match[0].length;
    const sliceStart = lines.indexOf('{', startIdx - 1);
    if (sliceStart === -1) return {};
    
    // 找到匹配的大括号
    let depth = 0;
    let endIdx = sliceStart;
    for (let i = sliceStart; i < lines.length; i++) {
      if (lines[i] === '{') depth++;
      if (lines[i] === '}') depth--;
      if (depth === 0) { endIdx = i; break; }
    }
    const jsonStr = lines.slice(sliceStart, endIdx + 1);
    // 尝试解析，移除尾逗号
    const cleaned = jsonStr.replace(/,\s*([}\]])/g, '$1');
    return JSON.parse(cleaned);
  } catch (e: any) {
    return {};
  }
}

/**
 * 将已有的服务端文案数据转为进度格式并保存
 */
function initServerProgress(progressPath: string, tsPath: string, exportName: string): any {
  let progress = loadProgress(progressPath);
  if (Object.keys(progress).length > 0 && !FORCE_REGEN) return progress; // 已有进度且非强制模式
  if (FORCE_REGEN) {
    // 强制模式：清空进度文件，从头开始
    if (fs.existsSync(progressPath)) fs.unlinkSync(progressPath);
    console.log(`  ⚡ 强制重新生成，已清空进度`);
    return {};
  }
  
  // 尝试从 TS 文件提取
  const data = extractFromTsFile(tsPath, exportName);
  if (Object.keys(data).length > 0) {
    progress = data;
    saveProgress(progressPath, progress);
    console.log(`  📂 从已有文件恢复进度: ${Object.keys(progress).length} 个组合`);
  }
  return progress;
}

/**
 * 将已有的本地文案数据转为进度格式并保存
 */
function initLocalProgress(progressPath: string, tsPath: string, exportName: string, keyPrefix: string): any {
  let progress = loadProgress(progressPath);
  if (Object.keys(progress).length > 0 && !FORCE_REGEN) return progress; // 已有进度且非强制模式
  if (FORCE_REGEN) {
    // 强制模式：清空进度文件，从头开始
    if (fs.existsSync(progressPath)) fs.unlinkSync(progressPath);
    console.log(`  ⚡ 强制重新生成，已清空进度`);
    return {};
  }
  
  // 尝试从 TS 文件提取
  const data = extractFromTsFile(tsPath, exportName);
  if (Object.keys(data).length > 0) {
    // 将嵌套结构扁平化为 key → texts 格式
    if (keyPrefix === 'natal') {
      for (const [sign, dims] of Object.entries(data)) {
        for (const [dim, texts] of Object.entries(dims as Record<string, string[]>)) {
          progress[`${sign}_${dim}`] = texts;
        }
      }
    } else if (keyPrefix === 'ascendant') {
      for (const [sign, texts] of Object.entries(data)) {
        progress[`ascendant_${sign}`] = texts;
      }
    } else if (keyPrefix === 'aspect') {
      for (const [type, texts] of Object.entries(data)) {
        progress[`aspect_${type}`] = texts;
      }
    }
    saveProgress(progressPath, progress);
    console.log(`  📂 从已有文件恢复进度: ${Object.keys(progress).length} 个条目`);
  }
  return progress;
}

// ==================== 生成：日运势 ====================

async function generateDaily() {
  const promptConfig = config.daily;
  console.log('\n🚀 开始生成【日运势】文案库...');
  console.log(`  字数: ${promptConfig.wordCount}, 每条件: ${promptConfig.variantsPerCondition}条`);

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', 'daily.json');
  const tsOutputPath = path.join(PROJECT_ROOT, 'server', 'src', 'daily-texts.ts');

  fs.mkdirSync(path.dirname(progressPath), { recursive: true });
  const progress: Record<string, Record<string, string[]>> = initServerProgress(
    progressPath, tsOutputPath, 'generatedDailyTexts'
  );

  let success = 0, fail = 0;

  for (const comboKey of COMBO_KEYS) {
    const parts = comboKey.split('_');
    const jupiterSign = parts[0];
    const saturnSign = parts[1];
    const mercuryRetro = parts[2] === '逆行';

    for (const scoreRange of SCORE_RANGES) {
      // 检查是否已全部完成
      const comboProgress = progress[comboKey] || {};
      const completedCats = CATEGORIES.filter(cat => {
        const key = `${scoreRange}_${cat}`;
        return comboProgress[key] && comboProgress[key].length >= promptConfig.variantsPerCondition;
      }).length;
      if (completedCats >= CATEGORIES.length) {
        console.log(`  ⏭️  ${comboKey}/${scoreRange} 已完成`);
        continue;
      }

      console.log(`  🔄 ${comboKey} / ${scoreRange} ...`);

      for (const category of CATEGORIES) {
        const key = `${scoreRange}_${category}`;
        if (comboProgress[key] && comboProgress[key].length >= promptConfig.variantsPerCondition) continue;

        const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
          jupiterSign,
          jupiterInfluence: getJupiterInfluence(jupiterSign),
          saturnSign,
          saturnInfluence: getSaturnInfluence(saturnSign),
          mercuryRetroLabel: mercuryRetro ? '逆行' : '顺行',
          mercuryInfluence: getMercuryInfluence(mercuryRetro),
          scoreRange,
          scoreTone: getScoreTone(scoreRange),
          category,
          categoryDesc: getCategoryDesc(category),
        });

        const result = await callLLM(promptConfig.systemPrompt, userPrompt);
        if (result) {
          const parsed = parseJSON(result);
          if (parsed && Array.isArray(parsed) && parsed.length >= promptConfig.variantsPerCondition) {
            const texts = parsed.slice(0, promptConfig.variantsPerCondition).map((item: any) => item.content || item);
            if (!progress[comboKey]) progress[comboKey] = {};
            progress[comboKey][key] = texts;
            success++;
          } else {
            fail++;
            console.log(`    ❌ ${category} 解析失败`);
          }
        } else {
          fail++;
          console.log(`    ❌ ${category} LLM调用失败`);
        }

        await sleep(config.delayMs);
      }

      saveProgress(progressPath, progress);
      console.log(`  ✅ ${comboKey}/${scoreRange} 完成 (成功:${success} 失败:${fail})`);
    }
  }

  // 输出 TS 文件
  writeServerTextTS(tsOutputPath, 'generatedDailyTexts', '今日运势文案库', progress);
  console.log(`\n✅ 日运势文案库完成！成功:${success} 失败:${fail}`);
}

// ==================== 生成：周/月运势 ====================

async function generatePeriod(periodType: 'weekly' | 'monthly') {
  const promptConfig = config[periodType];
  const periodLabel = periodType === 'weekly' ? '本周' : '本月';
  const className = periodType === 'weekly' ? 'Weekly' : 'Monthly';
  const fileLabel = periodType === 'weekly' ? '本周运势' : '本月运势';

  console.log(`\n🚀 开始生成【${periodLabel}运势】文案库...`);
  console.log(`  字数: ${promptConfig.wordCount}, 每条件: ${promptConfig.variantsPerCondition}条`);

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', `${periodType}.json`);
  const tsOutputPath = path.join(PROJECT_ROOT, 'server', 'src', `${periodType}-texts.ts`);

  fs.mkdirSync(path.dirname(progressPath), { recursive: true });
  const progress: Record<string, Record<string, string[]>> = initServerProgress(
    progressPath, tsOutputPath, `generated${className}Texts`
  );

  let success = 0, fail = 0;

  for (const comboKey of COMBO_KEYS) {
    const parts = comboKey.split('_');
    const jupiterSign = parts[0];
    const saturnSign = parts[1];
    const mercuryRetro = parts[2] === '逆行';

    for (const scoreRange of SCORE_RANGES) {
      const comboProgress = progress[comboKey] || {};
      const completedCats = CATEGORIES.filter(cat => {
        const key = `${scoreRange}_${cat}`;
        return comboProgress[key] && comboProgress[key].length >= 1;
      }).length;
      if (completedCats >= CATEGORIES.length) {
        console.log(`  ⏭️  ${comboKey}/${scoreRange} 已完成`);
        continue;
      }

      console.log(`  🔄 ${comboKey} / ${scoreRange} ...`);

      const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
        jupiterSign,
        jupiterInfluence: getJupiterInfluence(jupiterSign),
        saturnSign,
        saturnInfluence: getSaturnInfluence(saturnSign),
        mercuryRetroLabel: mercuryRetro ? '逆行' : '顺行',
        mercuryInfluence: getMercuryInfluence(mercuryRetro),
        scoreRange,
        scoreTone: getScoreTone(scoreRange),
      });

      const result = await callLLM(promptConfig.systemPrompt, userPrompt);
      if (result) {
        const parsed = parseJSON(result);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          if (!progress[comboKey]) progress[comboKey] = {};
          for (const cat of CATEGORIES) {
            const text = parsed[cat];
            if (text && typeof text === 'string') {
              progress[comboKey][`${scoreRange}_${cat}`] = [text];
            }
          }
          success++;
        } else {
          fail++;
          console.log(`    ❌ 解析失败`);
        }
      } else {
        fail++;
        console.log(`    ❌ LLM调用失败`);
      }

      saveProgress(progressPath, progress);
      console.log(`  ✅ ${comboKey}/${scoreRange} 完成 (成功:${success} 失败:${fail})`);

      await sleep(config.delayMs);
    }
  }

  writeServerTextTS(tsOutputPath, `generated${className}Texts`, `${fileLabel}文案库`, progress, 'Record<string, Record<string, Record<string, string[]>>>');
  console.log(`\n✅ ${periodLabel}运势文案库完成！成功:${success} 失败:${fail}`);
}

// ==================== 生成：本命盘 ====================

async function generateNatal(): Promise<Record<string, string[]>> {
  const promptConfig = config.natal;
  console.log('\n🚀 开始生成【本命盘】文案库...');

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', 'natal.json');
  fs.mkdirSync(path.dirname(progressPath), { recursive: true });
  const progress: Record<string, string[]> = initLocalProgress(
    progressPath,
    path.join(PROJECT_ROOT, 'src', 'utils', 'generated-texts.ts'),
    'generatedNatalTexts',
    'natal'
  );

  let success = 0, fail = 0;

  for (const sign of ZODIAC_SIGNS) {
    for (const [dimension, desc] of Object.entries(NATAL_DIMENSIONS)) {
      const key = `${sign}_${dimension}`;
      if (progress[key] && progress[key].length >= promptConfig.variantsPerCondition) {
        console.log(`  ⏭️  ${key} 已完成`);
        continue;
      }

      console.log(`  🔄 ${key} ...`);

      const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
        sign,
        dimension,
        dimensionDesc: desc,
      });

      const result = await callLLM(promptConfig.systemPrompt, userPrompt);
      if (result) {
        const parsed = parseJSON(result);
        if (parsed && Array.isArray(parsed) && parsed.length >= promptConfig.variantsPerCondition) {
          progress[key] = parsed.slice(0, promptConfig.variantsPerCondition).map((item: any) => item.content || item);
          success++;
        } else {
          fail++;
          console.log(`    ❌ 解析失败`);
        }
      } else {
        fail++;
        console.log(`    ❌ LLM调用失败`);
      }

      saveProgress(progressPath, progress);
      await sleep(config.delayMs);
    }
  }

  console.log(`✅ 本命盘文案完成！成功:${success} 失败:${fail}`);
  return progress;
}

// ==================== 生成：上升星座 ====================

async function generateAscendant(): Promise<Record<string, string[]>> {
  const promptConfig = config.ascendant;
  console.log('\n🚀 开始生成【上升星座】文案库...');

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', 'ascendant.json');
  fs.mkdirSync(path.dirname(progressPath), { recursive: true });
  const progress: Record<string, string[]> = initLocalProgress(
    progressPath,
    path.join(PROJECT_ROOT, 'src', 'utils', 'generated-texts.ts'),
    'generatedAscendantTexts',
    'ascendant'
  );

  let success = 0, fail = 0;

  for (const sign of ZODIAC_SIGNS) {
    const key = `ascendant_${sign}`;
    if (progress[key] && progress[key].length >= promptConfig.variantsPerCondition) {
      console.log(`  ⏭️  ${key} 已完成`);
      continue;
    }

    console.log(`  🔄 ${key} ...`);

    const userPrompt = fillTemplate(promptConfig.userPromptTemplate, { sign });

    const result = await callLLM(promptConfig.systemPrompt, userPrompt);
    if (result) {
      const parsed = parseJSON(result);
      if (parsed && Array.isArray(parsed) && parsed.length >= promptConfig.variantsPerCondition) {
        progress[key] = parsed.slice(0, promptConfig.variantsPerCondition).map((item: any) => item.content || item);
        success++;
      } else {
        fail++;
        console.log(`    ❌ 解析失败`);
      }
    } else {
      fail++;
      console.log(`    ❌ LLM调用失败`);
    }

    saveProgress(progressPath, progress);
    await sleep(config.delayMs);
  }

  console.log(`✅ 上升星座文案完成！成功:${success} 失败:${fail}`);
  return progress;
}

// ==================== 生成：相位 ====================

async function generateAspect(): Promise<Record<string, string[]>> {
  const promptConfig = config.aspect;
  console.log('\n🚀 开始生成【相位】文案库...');

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', 'aspect.json');
  fs.mkdirSync(path.dirname(progressPath), { recursive: true });
  const progress: Record<string, string[]> = initLocalProgress(
    progressPath,
    path.join(PROJECT_ROOT, 'src', 'utils', 'generated-texts.ts'),
    'generatedAspectTexts',
    'aspect'
  );

  let success = 0, fail = 0;

  for (const [aspectType, aspectDesc] of Object.entries(ASPECT_TYPES)) {
    const key = `aspect_${aspectType}`;
    if (progress[key] && progress[key].length >= promptConfig.variantsPerCondition) {
      console.log(`  ⏭️  ${key} 已完成`);
      continue;
    }

    console.log(`  🔄 ${key} ...`);

    const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
      aspectType,
      aspectDesc,
    });

    const result = await callLLM(promptConfig.systemPrompt, userPrompt);
    if (result) {
      const parsed = parseJSON(result);
      if (parsed && Array.isArray(parsed) && parsed.length >= promptConfig.variantsPerCondition) {
        progress[key] = parsed.slice(0, promptConfig.variantsPerCondition).map((item: any) => item.content || item);
        success++;
      } else {
        fail++;
        console.log(`    ❌ 解析失败`);
      }
    } else {
      fail++;
      console.log(`    ❌ LLM调用失败`);
    }

    saveProgress(progressPath, progress);
    await sleep(config.delayMs);
  }

  console.log(`✅ 相位文案完成！成功:${success} 失败:${fail}`);
  return progress;
}

// ==================== 生成：水逆文案库 ====================

async function generateMercuryRetrograde() {
  const promptConfig = config['mercury-retrograde'];
  console.log('\n🚀 开始生成【水逆】文案库...');
  console.log(`  字数: ${promptConfig.wordCount}, 每条件: ${promptConfig.variantsPerCondition}条`);

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', 'mercury-retrograde.json');
  const tsOutputPath = path.join(PROJECT_ROOT, 'server', 'src', 'mercury-retrograde-texts-v2.ts');

  fs.mkdirSync(path.dirname(progressPath), { recursive: true });
  let progress: Record<string, Record<string, Record<string, string[]>>> = {};

  // 加载已有进度
  if (fs.existsSync(progressPath) && !FORCE_REGEN) {
    progress = JSON.parse(fs.readFileSync(progressPath, 'utf-8'));
    console.log(`  📂 从已有文件恢复进度`);
  }
  if (FORCE_REGEN) {
    if (fs.existsSync(progressPath)) fs.unlinkSync(progressPath);
    console.log(`  ⚡ 强制重新生成，已清空进度`);
  }

  let success = 0, fail = 0;

  // 水逆文案库结构：
  // period → phase → scoreRange_category → texts[]
  // 日运：每条件7条，周/月：每条件1条

  for (const period of PERIOD_TYPES) {
    if (!progress[period]) progress[period] = {};

    for (const [phaseKey, phaseDesc] of Object.entries(MERCURY_PHASES)) {
      if (!progress[period][phaseKey]) progress[period][phaseKey] = {};

      for (const scoreRange of SCORE_RANGES) {
        for (const category of CATEGORIES) {
          const key = `${scoreRange}_${category}`;
          const variantsNeeded = period === 'daily' ? promptConfig.variantsPerCondition : 1;

          if (progress[period][phaseKey][key] && progress[period][phaseKey][key].length >= variantsNeeded) {
            continue;
          }

          console.log(`  🔄 ${period} / ${phaseKey} / ${scoreRange} / ${category} ...`);

          const periodLabel = period === 'daily' ? '今日' : period === 'weekly' ? '本周' : '本月';
          const phaseName = phaseKey === 'pre-shadow' ? '前阴影期' : phaseKey === 'retrograde' ? '正式逆行期' : '后阴影期';

          const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
            phaseName,
            phaseDesc,
            scoreRange,
            scoreTone: getScoreTone(scoreRange),
            category,
            categoryDesc: getCategoryDesc(category),
            period: periodLabel,
          });

          const result = await callLLM(promptConfig.systemPrompt, userPrompt);
          if (result) {
            const parsed = parseJSON(result);
            if (parsed && Array.isArray(parsed) && parsed.length >= variantsNeeded) {
              const texts = parsed.slice(0, variantsNeeded).map((item: any) => item.content || item);
              progress[period][phaseKey][key] = texts;
              success++;
            } else {
              fail++;
              console.log(`    ❌ 解析失败`);
            }
          } else {
            fail++;
            console.log(`    ❌ LLM调用失败`);
          }

          saveProgress(progressPath, progress);
          await sleep(config.delayMs);
        }
      }
    }
  }

  // 输出 TS 文件
  writeMercuryRetrogradeTS(tsOutputPath, progress);
  console.log(`\n✅ 水逆文案库完成！成功:${success} 失败:${fail}`);
}

function writeMercuryRetrogradeTS(tsPath: string, data: any) {
  // 将 pre-shadow/retrograde/post-shadow 映射为 1/2/3
  const phaseMap: Record<string, string> = {
    'pre-shadow': '1',
    'retrograde': '2',
    'post-shadow': '3',
  };

  // 新数据结构: { period: { phase: { scoreRange: { category: [text] } } } }
  // V2 输出结构: { phase_num: { scoreRange_category: [text] } } (2层)
  const dailyData: Record<string, Record<string, string[]>> = { '1': {}, '2': {}, '3': {} };
  const weeklyData: Record<string, Record<string, string[]>> = { '1': {}, '2': {}, '3': {} };
  const monthlyData: Record<string, Record<string, string[]>> = { '1': {}, '2': {}, '3': {} };

  for (const period of ['daily', 'weekly', 'monthly']) {
    const target = period === 'daily' ? dailyData : period === 'weekly' ? weeklyData : monthlyData;
    const periodData = data[period] || {};
    for (const [phaseKey, phaseObj] of Object.entries(periodData)) {
      const numKey = phaseMap[phaseKey] || phaseKey;
      if (!target[numKey]) target[numKey] = {};
      const phaseData = phaseObj as Record<string, any>;
      for (const [scoreRange, scoreObj] of Object.entries(phaseData)) {
        // 检查是3层嵌套（新格式：scoreRange → category → texts[]）
        // 还是2层嵌套（旧格式：scoreRange_category → texts[]）
        const firstValue = Object.values(scoreObj as Record<string, any>)[0];
        if (Array.isArray(firstValue)) {
          // 旧格式: scoreRange_category → texts[]
          Object.assign(target[numKey], scoreObj);
        } else {
          // 新格式: scoreRange → category → texts[]
          for (const [category, texts] of Object.entries(scoreObj as Record<string, string[]>)) {
            const key = `${scoreRange}_${category}`;
            target[numKey][key] = texts;
          }
        }
      }
    }
  }

  // 读取 V2 文件中的模板兜底部分（FORTUNE_TEMPLATES 及之后的代码）
  const existingContent = fs.existsSync(tsPath) ? fs.readFileSync(tsPath, 'utf-8') : '';
  const templateStart = '// ============================================================\n// 模板化兜底文案生成系统';
  const templateIdx = existingContent.indexOf(templateStart);
  const templateSection = templateIdx >= 0 ? existingContent.substring(templateIdx) : '';

  const content = `// 水星逆行阶段专属文案库 - 完全版 V2
// 结构：3阶段 × 6分数段 × 5运势类型 × (日运7条/周月1条)
// 总计：630(日) + 90(周) + 90(月) = 810条
//
// 阶段: 1=前阴影期, 2=正式逆行期, 3=后阴影期
// 分数段: 90-100, 80-89, 70-79, 60-69, 50-59, 0-49
// 运势类型: 综合运势, 爱情运势, 事业运势, 财运运势, 健康运势

// ============================================================
// 日运势水逆专属文案库（630条，7天轮转）
// LLM生成后存储于此，未生成的位置为null，运行时用模板兜底
// ============================================================
export const generatedMercuryRetrogradeDailyTexts: Record<string, Record<string, string[]>> = ${JSON.stringify(dailyData, null, 2)};

// ============================================================
// 周运势水逆专属文案库（90条，每组合1条）
// ============================================================
export const generatedMercuryRetrogradeWeeklyTexts: Record<string, Record<string, string[]>> = ${JSON.stringify(weeklyData, null, 2)};

// ============================================================
// 月运势水逆专属文案库（90条，每组合1条）
// ============================================================
export const generatedMercuryRetrogradeMonthlyTexts: Record<string, Record<string, string[]>> = ${JSON.stringify(monthlyData, null, 2)};

${templateSection || '// 模板兜底文案未找到，请手动补充'}
`;
  fs.writeFileSync(tsPath, content, 'utf-8');
  console.log(`  📄 已写入 ${tsPath} (V2格式，phase key=1/2/3)`);
}

// ==================== 输出：服务端文案 TS 文件 ====================

function writeServerTextTS(tsPath: string, exportName: string, label: string, data: any, typeDecl?: string) {
  if (Object.keys(data).length === 0) {
    console.log(`  ⚠️  ${label}数据为空，跳过写入（请先运行完整生成）`);
    return;
  }
  const decl = typeDecl || 'Record<string, Record<string, string[]>>';
  const content = `// ${label} - 由LLM生成，请勿手动编辑\n// 修改提示词请编辑 scripts/prompts.json，然后运行 npx tsx scripts/generate-texts.ts\nexport const ${exportName}: ${decl} = ${JSON.stringify(data, null, 2)};\n`;
  fs.writeFileSync(tsPath, content, 'utf-8');
  console.log(`  📄 已写入 ${tsPath}`);
}

// ==================== 输出：本地文案 TS 文件 ====================

function writeLocalTextsTS(natal: Record<string, string[]>, ascendant: Record<string, string[]>, aspect: Record<string, string[]>) {
  const tsPath = path.join(PROJECT_ROOT, 'src', 'utils', 'generated-texts.ts');

  // 转换本命盘格式：{ "白羊座_性格本质": [...] } → { "白羊座": { "性格本质": [...] } }
  const natalObj: Record<string, Record<string, string[]>> = {};
  for (const [key, texts] of Object.entries(natal)) {
    const [sign, ...dimParts] = key.split('_');
    const dimension = dimParts.join('_');
    if (!natalObj[sign]) natalObj[sign] = {};
    natalObj[sign][dimension] = texts;
  }

  // 转换上升星座格式
  const ascendantObj: Record<string, string[]> = {};
  for (const [key, texts] of Object.entries(ascendant)) {
    const sign = key.replace('ascendant_', '');
    ascendantObj[sign] = texts;
  }

  // 转换相位格式
  const aspectObj: Record<string, string[]> = {};
  for (const [key, texts] of Object.entries(aspect)) {
    const type = key.replace('aspect_', '');
    aspectObj[type] = texts;
  }

  // 数据为空时警告但仍然写入（因为可能只重新生成了某一部分）
  const hasNatal = Object.keys(natalObj).length > 0;
  const hasAscendant = Object.keys(ascendantObj).length > 0;
  const hasAspect = Object.keys(aspectObj).length > 0;
  
  if (!hasNatal) console.log('  ⚠️  本命盘数据为空，将输出空对象');
  if (!hasAscendant) console.log('  ⚠️  上升星座数据为空，将输出空对象');
  if (!hasAspect) console.log('  ⚠️  相位数据为空，将输出空对象');

  const content = `// 本地文案库 - 由LLM生成，请勿手动编辑
// 修改提示词请编辑 scripts/prompts.json，然后运行 npx tsx scripts/generate-texts.ts
export const generatedNatalTexts: Record<string, Record<string, string[]>> = ${JSON.stringify(natalObj, null, 2)};

export const generatedAscendantTexts: Record<string, string[]> = ${JSON.stringify(ascendantObj, null, 2)};

export const generatedAspectTexts: Record<string, string[]> = ${JSON.stringify(aspectObj, null, 2)};
`;

  fs.writeFileSync(tsPath, content, 'utf-8');
  console.log(`  📄 已写入 ${tsPath}`);
}

// ==================== 生成：大众版日运势文案 ====================

async function generatePublicDaily() {
  const promptConfig = config['public-daily'];
  const pubModel = promptConfig.model || config.model;
  console.log('\n🚀 开始生成【大众版日运势】文案库...');
  console.log(`  模型: ${pubModel}`);

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', 'public-daily.json');
  const tsOutputPath = path.join(PROJECT_ROOT, 'server', 'src', 'public-daily-texts.ts');
  fs.mkdirSync(path.dirname(progressPath), { recursive: true });

  let progress: Record<string, Record<string, string[]>> = {};
  if (fs.existsSync(progressPath) && !FORCE_REGEN) {
    progress = JSON.parse(fs.readFileSync(progressPath, 'utf-8'));
    console.log(`  📂 从已有文件恢复进度`);
  }
  if (FORCE_REGEN && fs.existsSync(progressPath)) {
    fs.unlinkSync(progressPath);
    console.log(`  ⚡ 强制重新生成，已清空进度`);
  }

  let success = 0, fail = 0;

  for (const comboKey of COMBO_KEYS) {
    if (!progress[comboKey]) progress[comboKey] = {};

    for (const scoreRange of SCORE_RANGES) {
      if (progress[comboKey][scoreRange] && progress[comboKey][scoreRange].length >= promptConfig.variantsPerCondition) {
        console.log(`  ⏭️  ${comboKey}/${scoreRange} 已完成`);
        continue;
      }

      console.log(`  🔄 ${comboKey}/${scoreRange} ...`);
      const [jupiterSign, saturnSign, mercuryLabel] = comboKey.split('_');
      const mercuryRetro = mercuryLabel === '逆行';

      const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
        jupiterSign,
        jupiterInfluence: getJupiterInfluence(jupiterSign),
        saturnSign,
        saturnInfluence: getSaturnInfluence(saturnSign),
        mercuryRetroLabel: mercuryRetro ? '逆行' : '顺行',
        mercuryInfluence: getMercuryInfluence(mercuryRetro),
        scoreRange,
        scoreTone: getScoreTone(scoreRange),
      });

      const result = await callLLM(promptConfig.systemPrompt, userPrompt, pubModel);
      if (result) {
        const parsed = parseJSON(result);
        if (parsed && Array.isArray(parsed) && parsed.length >= promptConfig.variantsPerCondition) {
          progress[comboKey][scoreRange] = parsed.slice(0, promptConfig.variantsPerCondition).map((item: any) => item.content || item);
          success++;
        } else {
          fail++;
          console.log(`    ❌ 解析失败`);
        }
      } else {
        fail++;
        console.log(`    ❌ LLM调用失败`);
      }

      saveProgress(progressPath, progress);
      await sleep(config.delayMs);
    }
  }

  writeServerTextTS(tsOutputPath, 'generatedPublicDailyTexts', '大众版日运势文案库', progress);
  console.log(`\n✅ 大众版日运势文案库完成！成功:${success} 失败:${fail}`);
}

// ==================== 生成：大众版周/月运势文案 ====================

async function generatePublicPeriod(period: 'weekly' | 'monthly') {
  const configKey = `public-${period}`;
  const promptConfig = config[configKey];
  const pubModel = promptConfig.model || config.model;
  const periodLabel = period === 'weekly' ? '周运势' : '月运势';
  const className = period === 'weekly' ? 'PublicWeekly' : 'PublicMonthly';
  const fileLabel = `大众版${periodLabel}`;
  const fileName = `public-${period}-texts.ts`;
  console.log(`\n🚀 开始生成【大众版${periodLabel}】文案库...`);
  console.log(`  模型: ${pubModel}`);

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', `public-${period}.json`);
  const tsOutputPath = path.join(PROJECT_ROOT, 'server', 'src', fileName);
  fs.mkdirSync(path.dirname(progressPath), { recursive: true });

  // 大众版周/月运：每个 comboKey/scoreRange 一次LLM调用生成5个维度
  // 结构: { comboKey: { scoreRange: { 综合: [...], 爱情: [...], ... } } }
  let progress: Record<string, Record<string, Record<string, string[]>>> = {};
  if (fs.existsSync(progressPath) && !FORCE_REGEN) {
    progress = JSON.parse(fs.readFileSync(progressPath, 'utf-8'));
    console.log(`  📂 从已有文件恢复进度`);
  }
  if (FORCE_REGEN && fs.existsSync(progressPath)) {
    fs.unlinkSync(progressPath);
    console.log(`  ⚡ 强制重新生成，已清空进度`);
  }

  let success = 0, fail = 0;

  for (const comboKey of COMBO_KEYS) {
    if (!progress[comboKey]) progress[comboKey] = {};

    for (const scoreRange of SCORE_RANGES) {
      // 检查该 comboKey/scoreRange 是否已生成完5个维度
      const existing = progress[comboKey]?.[scoreRange];
      const allDone = existing && CATEGORIES.every(cat => existing[cat] && existing[cat].length >= 1);
      if (allDone) continue;

      console.log(`  🔄 ${comboKey}/${scoreRange} ...`);
      const [jupiterSign, saturnSign, mercuryLabel] = comboKey.split('_');
      const mercuryRetro = mercuryLabel === '逆行';

      const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
        jupiterSign,
        jupiterInfluence: getJupiterInfluence(jupiterSign),
        saturnSign,
        saturnInfluence: getSaturnInfluence(saturnSign),
        mercuryRetroLabel: mercuryRetro ? '逆行' : '顺行',
        mercuryInfluence: getMercuryInfluence(mercuryRetro),
        scoreRange,
        scoreTone: getScoreTone(scoreRange),
      });

      const result = await callLLM(promptConfig.systemPrompt, userPrompt, pubModel);
      if (result) {
        const parsed = parseJSON(result);
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          if (!progress[comboKey][scoreRange]) progress[comboKey][scoreRange] = {};
          let catSuccess = 0;
          for (const cat of CATEGORIES) {
            const text = parsed[cat];
            if (text && typeof text === 'string') {
              progress[comboKey][scoreRange][cat] = [text];
              catSuccess++;
            }
          }
          if (catSuccess > 0) {
            success += catSuccess;
          } else {
            fail++;
            console.log(`    ❌ 缺少所有维度字段`);
          }
        } else {
          fail++;
          console.log(`    ❌ 解析失败`);
        }
      } else {
        fail++;
        console.log(`    ❌ LLM调用失败`);
      }

      saveProgress(progressPath, progress);
      await sleep(config.delayMs);
    }
  }

  writeServerTextTS(tsOutputPath, `generated${className}Texts`, `${fileLabel}文案库`, progress);
  console.log(`\n✅ ${fileLabel}文案库完成！成功:${success} 失败:${fail}`);
}

// ==================== 生成：大众版水逆文案 ====================

async function generatePublicMercuryRetrograde() {
  const promptConfig = config['public-mercury-retrograde'];
  const pubModel = promptConfig.model || config.model;
  console.log('\n🚀 开始生成【大众版水逆】文案库...');
  console.log(`  模型: ${pubModel}`);

  const progressPath = path.join(PROJECT_ROOT, 'scripts', '.progress', 'public-mercury-retrograde.json');
  const tsOutputPath = path.join(PROJECT_ROOT, 'server', 'src', 'public-mercury-retrograde-texts.ts');
  fs.mkdirSync(path.dirname(progressPath), { recursive: true });

  // 大众版水逆：1次LLM调用生成5个维度
  // 结构: { period: { phase: { scoreRange: { category: [text] } } } }
  let progress: Record<string, Record<string, Record<string, Record<string, string[]>>>> = {};
  if (fs.existsSync(progressPath) && !FORCE_REGEN) {
    progress = JSON.parse(fs.readFileSync(progressPath, 'utf-8'));
    console.log(`  📂 从已有文件恢复进度`);
  }
  if (FORCE_REGEN && fs.existsSync(progressPath)) {
    fs.unlinkSync(progressPath);
    console.log(`  ⚡ 强制重新生成，已清空进度`);
  }

  let success = 0, fail = 0;

  for (const period of PERIOD_TYPES) {
    if (!progress[period]) progress[period] = {};

    for (const [phaseKey, phaseDesc] of Object.entries(MERCURY_PHASES)) {
      if (!progress[period][phaseKey]) progress[period][phaseKey] = {};

      for (const scoreRange of SCORE_RANGES) {
        // 检查该 period/phase/scoreRange 是否已生成完5个维度
        const existing = progress[period]?.[phaseKey]?.[scoreRange];
        const allDone = existing && CATEGORIES.every(cat => existing[cat] && existing[cat].length >= 1);
        if (allDone) {
          console.log(`  ⏭️  ${period}/${phaseKey}/${scoreRange} 已完成`);
          continue;
        }

        console.log(`  🔄 ${period}/${phaseKey}/${scoreRange} ...`);
        const periodLabel = period === 'daily' ? '今日' : period === 'weekly' ? '本周' : '本月';
        const phaseName = phaseKey === 'pre-shadow' ? '前阴影期' : phaseKey === 'retrograde' ? '正式逆行期' : '后阴影期';

        const userPrompt = fillTemplate(promptConfig.userPromptTemplate, {
          phaseName,
          phaseDesc,
          scoreRange,
          scoreTone: getScoreTone(scoreRange),
          period: periodLabel,
        });

        const result = await callLLM(promptConfig.systemPrompt, userPrompt, pubModel);
        if (result) {
          const parsed = parseJSON(result);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            if (!progress[period][phaseKey][scoreRange]) progress[period][phaseKey][scoreRange] = {};
            let catSuccess = 0;
            for (const cat of CATEGORIES) {
              const text = parsed[cat];
              if (text && typeof text === 'string') {
                progress[period][phaseKey][scoreRange][cat] = [text];
                catSuccess++;
              }
            }
            if (catSuccess > 0) {
              success += catSuccess;
            } else {
              fail++;
              console.log(`    ❌ 缺少所有维度字段`);
            }
          } else {
            fail++;
            console.log(`    ❌ 解析失败`);
          }
        } else {
          fail++;
          console.log(`    ❌ LLM调用失败`);
        }

        saveProgress(progressPath, progress);
        await sleep(config.delayMs);
      }
    }
  }

  // 用和周/月运相同的3层写入方式（period → phase → scoreRange → category → texts）
  // 但水逆多了period层，需要自定义写入
  writeMercuryRetrogradeTS(tsOutputPath, progress);
  console.log(`\n✅ 大众版水逆文案库完成！成功:${success} 失败:${fail}`);
}

// ==================== 主函数 ====================

async function main() {
  const task = process.argv[2];

  console.log('═══════════════════════════════════════════');
  console.log('  标准化文案库生成脚本');
  console.log('  配置文件: scripts/prompts.json');
  console.log(`  模型: ${config.model} | 温度: ${config.temperature}`);
  console.log('═══════════════════════════════════════════');
  console.log(`  任务: ${task}`);
  console.log(`  强制重新生成: ${FORCE_REGEN ? '是' : '否'}`);
  console.log(`  开始时间: ${new Date().toLocaleString()}`);
  console.log('');

  switch (task) {    case 'daily':
      await generateDaily();
      break;
    case 'weekly':
      await generatePeriod('weekly');
      break;
    case 'monthly':
      await generatePeriod('monthly');
      break;
    case 'natal': {
      const natal = await generateNatal();
      const asc = loadProgress(path.join(PROJECT_ROOT, 'scripts', '.progress', 'ascendant.json'));
      const asp = loadProgress(path.join(PROJECT_ROOT, 'scripts', '.progress', 'aspect.json'));
      writeLocalTextsTS(natal, asc, asp);
      break;
    }
    case 'ascendant': {
      const natal = loadProgress(path.join(PROJECT_ROOT, 'scripts', '.progress', 'natal.json'));
      const asc = await generateAscendant();
      const asp = loadProgress(path.join(PROJECT_ROOT, 'scripts', '.progress', 'aspect.json'));
      writeLocalTextsTS(natal, asc, asp);
      break;
    }
    case 'aspect': {
      const natal = loadProgress(path.join(PROJECT_ROOT, 'scripts', '.progress', 'natal.json'));
      const asc = loadProgress(path.join(PROJECT_ROOT, 'scripts', '.progress', 'ascendant.json'));
      const asp = await generateAspect();
      writeLocalTextsTS(natal, asc, asp);
      break;
    }
    case 'local': {
      const natal = await generateNatal();
      const asc = await generateAscendant();
      const asp = await generateAspect();
      writeLocalTextsTS(natal, asc, asp);
      break;
    }
    case 'mercury-retrograde':
      await generateMercuryRetrograde();
      break;
    case 'public-daily':
      await generatePublicDaily();
      break;
    case 'public-weekly':
      await generatePublicPeriod('weekly');
      break;
    case 'public-monthly':
      await generatePublicPeriod('monthly');
      break;
    case 'public-mercury-retrograde':
      await generatePublicMercuryRetrograde();
      break;
    case 'public':
      await generatePublicDaily();
      await generatePublicPeriod('weekly');
      await generatePublicPeriod('monthly');
      await generatePublicMercuryRetrograde();
      break;
    case 'server':
      await generateDaily();
      await generatePeriod('weekly');
      await generatePeriod('monthly');
      break;
    case 'all': {
      await generateDaily();
      await generatePeriod('weekly');
      await generatePeriod('monthly');
      await generateMercuryRetrograde();
      const natal = await generateNatal();
      const asc = await generateAscendant();
      const asp = await generateAspect();
      writeLocalTextsTS(natal, asc, asp);
      break;
    }
    default:
      console.log('用法: npx tsx scripts/generate-texts.ts <task> [--force]');
      console.log('');
      console.log('  daily            - 只生成日运势文案库（个性化版）');
      console.log('  weekly           - 只生成周运势文案库（个性化版）');
      console.log('  monthly          - 只生成月运势文案库（个性化版）');
      console.log('  mercury-retrograde - 只生成水逆文案库（个性化版）');
      console.log('  natal            - 只生成本命盘文案库');
      console.log('  ascendant        - 只生成上升星座文案库');
      console.log('  aspect           - 只生成相位文案库');
      console.log('  local            - 生成本地文案库（本命盘+上升+相位）');
      console.log('  server           - 生成服务端文案库（日+周+月）');
      console.log('  all              - 生成全部文案库（个性化版）');
      console.log('');
      console.log('  public-daily     - 生成大众版日运势文案库');
      console.log('  public-weekly    - 生成大众版周运势文案库');
      console.log('  public-monthly   - 生成大众版月运势文案库');
      console.log('  public-mercury-retrograde - 生成大众版水逆文案库');
      console.log('  public           - 生成全部大众版文案库（日+周+月+水逆）');
      console.log('');
      console.log('  --force    - 清空已有进度，从零重新生成（修改提示词后使用）');
      console.log('');
      console.log('  后台运行: nohup npx tsx scripts/generate-texts.ts all > /tmp/generate-texts.log 2>&1 &');
      console.log('  查看进度: tail -f /tmp/generate-texts.log');
      console.log('');
      console.log('  修改提示词: 编辑 scripts/prompts.json，改完加 --force 重新生成');
  }

  console.log(`\n🏁 完成！结束时间: ${new Date().toLocaleString()}`);
}

main().catch(err => {
  console.error('Fatal error:', err);
  process.exit(1);
});
