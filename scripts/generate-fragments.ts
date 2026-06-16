/**
 * 片段文案库自动生成脚本
 * 
 * 使用方式：
 *   npx tsx scripts/generate-fragments.ts public       # 只生成大众版片段
 *   npx tsx scripts/generate-fragments.ts personal     # 只生成个性化版片段
 *   npx tsx scripts/generate-fragments.ts all          # 生成全部
 * 
 * 强制重新生成：
 *   npx tsx scripts/generate-fragments.ts all --force
 * 
 * 后台运行：
 *   nohup npx tsx scripts/generate-fragments.ts all > scripts/fragment-gen.log 2>&1 &
 *   tail -f scripts/fragment-gen.log
 * 
 * 进度检查：
 *   node scripts/check-fragment-progress.js
 * 
 * 输出文件：
 *   server/src/public-fragments.ts      → publicFragments  (大众版)
 *   server/src/personal-fragments.ts    → personalFragments (个性化版)
 * 
 * 数据结构：
 *   大众版: { [sign]: { [scoreRange]: { [fortuneType]: { state: string[], advice: string[] } } } }
 *   个性化版: { [sign]: { [scoreRange]: { [fortuneType]: { [natalInfluence]: { state: string[], advice: string[] } } } } }
 * 
 * 片段总量：
 *   大众版: 12星座 × 6分数段 × 5运势 × 2类型 × 8条 = 5,760条
 *   个性化版: 12星座 × 6分数段 × 5运势 × 3本命盘 × 2类型 × 8条 = 17,280条
 *   合计: 23,040条
 */

import * as https from 'https';
import * as http from 'http';
import * as fs from 'fs';
import * as path from 'path';

// ==================== 参数解析 ====================

const rawArgs = process.argv.slice(2);
const FORCE_REGEN = rawArgs.includes('--force');
const task = rawArgs.find(a => !a.startsWith('--')) || 'all';

if (FORCE_REGEN) {
  console.log('⚡ --force 模式：将清空所有已有进度，从零重新生成');
}

// ==================== 常量 ====================

const PROJECT_ROOT = path.resolve(__dirname, '..');
const PROMPTS_PATH = path.join(PROJECT_ROOT, 'scripts', 'fragment-prompts.json');
const PROGRESS_DIR = path.join(PROJECT_ROOT, 'scripts', '.progress');
const PUBLIC_OUTPUT = path.join(PROJECT_ROOT, 'server', 'src', 'public-fragments.ts');
const PERSONAL_OUTPUT = path.join(PROJECT_ROOT, 'server', 'src', 'personal-fragments.ts');

const ZODIAC_SIGNS = [
  '白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座',
  '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座',
];

const SCORE_RANGES = ['90-100', '80-89', '70-79', '60-69', '50-59', '0-49'];

const FORTUNE_TYPES = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];

const NATAL_INFLUENCES = ['有利', '中性', '不利'];

const FRAGMENT_TYPES = ['state', 'advice'] as const;

// 每种片段生成的条数
const FRAGMENTS_PER_CALL = 8;

// LLM 并发限制
const CONCURRENCY = 3;

// 单次调用失败重试次数
const MAX_RETRIES = 3;

// 重试间隔（毫秒）
const RETRY_DELAY = 5000;

// ==================== LLM 客户端（DeepSeek API） ====================

const DEEPSEEK_KEY = process.env.DEEPSEEK_API_KEY || '';
const DEEPSEEK_BASE = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const API_TIMEOUT = 120000;

function deepseekChat(messages: Array<{role: string; content: string}>, model: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const postData = JSON.stringify({ model, messages, temperature: 0.9, max_tokens: 4000 });
    const url = new URL('/v1/chat/completions', DEEPSEEK_BASE);
    const isHttps = url.protocol === 'https:';
    const transport = isHttps ? https : http;

    const options = {
      hostname: url.hostname,
      port: url.port || (isHttps ? 443 : 80),
      path: url.pathname + url.search,
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${DEEPSEEK_KEY}`,
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData),
      },
      timeout: API_TIMEOUT,
    };

    const req = transport.request(options, (res: any) => {
      let data = '';
      res.on('data', (chunk: Buffer) => data += chunk.toString());
      res.on('end', () => {
        try {
          const result = JSON.parse(data);
          if (result.choices && result.choices[0]?.message?.content) {
            resolve(result.choices[0].message.content);
          } else if (result.error) {
            reject(new Error(`DeepSeek error: ${result.error.message || JSON.stringify(result.error)}`));
          } else {
            reject(new Error(`Unexpected response: ${data.substring(0, 200)}`));
          }
        } catch (e) {
          reject(new Error(`Parse error: ${(e as Error).message}`));
        }
      });
    });

    req.on('timeout', () => { req.destroy(); reject(new Error('Request timed out')); });
    req.on('error', (e: Error) => reject(new Error(`Network: ${e.message}`)));
    req.write(postData);
    req.end();
  });
}

// ==================== 提示词加载 ====================

interface PromptConfig {
  model: string;
  systemPrompt: string;
  userPromptTemplate: string;
}

const promptsConfig: Record<string, PromptConfig> = JSON.parse(
  fs.readFileSync(PROMPTS_PATH, 'utf-8')
);

// ==================== 进度管理 ====================

interface ProgressData {
  public: Record<string, boolean>;   // key: "sign|scoreRange|fortuneType|fragmentType"
  personal: Record<string, boolean>; // key: "sign|scoreRange|fortuneType|natalInfluence|fragmentType"
}

function progressPath(type: 'public' | 'personal'): string {
  return path.join(PROGRESS_DIR, `fragment-${type}.json`);
}

function loadProgress(type: 'public' | 'personal'): Record<string, boolean> {
  const p = progressPath(type);
  if (FORCE_REGEN) {
    if (fs.existsSync(p)) fs.unlinkSync(p);
    return {};
  }
  if (!fs.existsSync(p)) return {};
  try {
    return JSON.parse(fs.readFileSync(p, 'utf-8'));
  } catch {
    return {};
  }
}

function saveProgress(type: 'public' | 'personal', data: Record<string, boolean>) {
  if (!fs.existsSync(PROGRESS_DIR)) fs.mkdirSync(PROGRESS_DIR, { recursive: true });
  fs.writeFileSync(progressPath(type), JSON.stringify(data, null, 2));
}

// ==================== 数据存储 ====================

type FragmentGroup = { state: string[]; advice: string[] };
type PublicSignData = Record<string, FragmentGroup>;
type PublicScoreData = Record<string, PublicSignData>;
type PublicData = Record<string, PublicScoreData>;

type PersonalNatalData = Record<string, FragmentGroup>;
type PersonalFortuneData = Record<string, PersonalNatalData>;
type PersonalScoreData = Record<string, PersonalFortuneData>;
type PersonalData = Record<string, PersonalScoreData>;

let publicData: PublicData = {};
let personalData: PersonalData = {};

function loadExistingData() {
  // 加载大众版
  if (fs.existsSync(PUBLIC_OUTPUT) && !FORCE_REGEN) {
    try {
      const content = fs.readFileSync(PUBLIC_OUTPUT, 'utf-8');
      // 提取 export const 之后的 JSON
      const match = content.match(/export const publicFragments\s*=\s*/);
      if (match) {
        let jsonStr = content.slice(match.index! + match[0].length).trim();
        // 去掉末尾的 as Record<...> 类型断言
        const asIdx = jsonStr.lastIndexOf(' as Record');
        if (asIdx > 0) jsonStr = jsonStr.slice(0, asIdx).trim();
        // 去掉末尾分号
        if (jsonStr.endsWith(';')) jsonStr = jsonStr.slice(0, -1).trim();
        publicData = JSON.parse(jsonStr);
        console.log(`📂 已加载大众版数据：${countPublicFragments(publicData)} 条片段`);
      }
    } catch (e: any) {
      console.log(`⚠️ 加载大众版数据失败: ${e.message}，将从空数据开始`);
      publicData = {};
    }
  }

  // 加载个性化版
  if (fs.existsSync(PERSONAL_OUTPUT) && !FORCE_REGEN) {
    try {
      const content = fs.readFileSync(PERSONAL_OUTPUT, 'utf-8');
      const match = content.match(/export const personalFragments\s*=\s*/);
      if (match) {
        let jsonStr = content.slice(match.index! + match[0].length).trim();
        // 去掉末尾的 as Record<...> 类型断言
        const asIdx = jsonStr.lastIndexOf(' as Record');
        if (asIdx > 0) jsonStr = jsonStr.slice(0, asIdx).trim();
        if (jsonStr.endsWith(';')) jsonStr = jsonStr.slice(0, -1).trim();
        personalData = JSON.parse(jsonStr);
        console.log(`📂 已加载个性化版数据：${countPersonalFragments(personalData)} 条片段`);
      }
    } catch (e: any) {
      console.log(`⚠️ 加载个性化版数据失败: ${e.message}，将从空数据开始`);
      personalData = {};
    }
  }
}

function countPublicFragments(data: typeof publicData): number {
  let count = 0;
  for (const sign of Object.values(data)) {
    for (const score of Object.values(sign)) {
      for (const fortune of Object.values(score)) {
        count += (fortune.state?.length || 0) + (fortune.advice?.length || 0);
      }
    }
  }
  return count;
}

function countPersonalFragments(data: typeof personalData): number {
  let count = 0;
  for (const sign of Object.values(data)) {
    for (const score of Object.values(sign)) {
      for (const fortune of Object.values(score)) {
        for (const natal of Object.values(fortune)) {
          count += (natal.state?.length || 0) + (natal.advice?.length || 0);
        }
      }
    }
  }
  return count;
}

// ==================== LLM 调用 ====================

async function callLLM(promptKey: string, params: Record<string, string>): Promise<string[] | null> {
  const p = promptsConfig[promptKey];
  if (!p) {
    console.error(`❌ 找不到提示词配置: ${promptKey}`);
    return null;
  }

  let userPrompt = p.userPromptTemplate;
  for (const [k, v] of Object.entries(params)) {
    userPrompt = userPrompt.replace(new RegExp(`\\{${k}\\}`, 'g'), v);
  }

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      const raw = await deepseekChat(
        [
          { role: 'system', content: p.systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        'deepseek-v4-flash',
      );

      const content = (typeof raw === 'string' ? raw : String(raw)).trim();

      if (!content) {
        console.error(`  ⚠️ LLM返回空内容 (尝试 ${attempt}/${MAX_RETRIES})`);
        if (attempt < MAX_RETRIES) await sleep(RETRY_DELAY);
        continue;
      }

      // 解析 JSON
      const parsed = parseJSON(content);
      if (!parsed || !Array.isArray(parsed)) {
        console.error(`  ⚠️ LLM返回非JSON数组 (尝试 ${attempt}/${MAX_RETRIES})`);
        console.error(`  内容预览: ${content.slice(0, 200)}`);
        if (attempt < MAX_RETRIES) await sleep(RETRY_DELAY);
        continue;
      }

      const texts = parsed
        .filter((item: any) => item && typeof item.text === 'string')
        .map((item: any) => item.text as string);

      if (texts.length < FRAGMENTS_PER_CALL - 2) {
        // 允许少2条，但再少就不行
        console.error(`  ⚠️ 片段数量不足: ${texts.length}/${FRAGMENTS_PER_CALL} (尝试 ${attempt}/${MAX_RETRIES})`);
        if (attempt < MAX_RETRIES) await sleep(RETRY_DELAY);
        continue;
      }

      return texts;
    } catch (err: any) {
      console.error(`  ❌ LLM调用失败 (尝试 ${attempt}/${MAX_RETRIES}): ${err.message}`);
      if (attempt < MAX_RETRIES) await sleep(RETRY_DELAY * attempt);
    }
  }

  return null;
}

function parseJSON(text: string): any {
  try { return JSON.parse(text); } catch {}
  const jsonMatch = text.match(/\[[\s\S]*\]/);
  if (jsonMatch) {
    try { return JSON.parse(jsonMatch[0]); } catch {}
  }
  return null;
}

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// ==================== 并发控制 ====================

async function runWithConcurrency<T>(
  tasks: (() => Promise<T>)[],
  concurrency: number
): Promise<T[]> {
  const results: T[] = [];
  let index = 0;

  async function worker() {
    while (index < tasks.length) {
      const i = index++;
      if (i < tasks.length) {
        results[i] = await tasks[i]();
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, tasks.length) }, () => worker());
  await Promise.all(workers);
  return results;
}

// ==================== 大众版生成 ====================

async function generatePublic() {
  console.log('\n===== 开始生成大众版片段 =====\n');

  const progress = loadProgress('public');
  let completedCount = Object.keys(progress).filter(k => progress[k]).length;
  const totalCount = ZODIAC_SIGNS.length * SCORE_RANGES.length * FORTUNE_TYPES.length * FRAGMENT_TYPES.length;

  console.log(`📊 大众版进度: ${completedCount}/${totalCount} 组已完成`);

  // 构建任务列表
  interface PublicTask {
    sign: string;
    scoreRange: string;
    fortuneType: string;
    fragmentType: 'state' | 'advice';
    progressKey: string;
  }

  const tasks: PublicTask[] = [];
  for (const sign of ZODIAC_SIGNS) {
    for (const scoreRange of SCORE_RANGES) {
      for (const fortuneType of FORTUNE_TYPES) {
        for (const fragmentType of FRAGMENT_TYPES) {
          const progressKey = `${sign}|${scoreRange}|${fortuneType}|${fragmentType}`;
          if (!progress[progressKey]) {
            tasks.push({ sign, scoreRange, fortuneType, fragmentType, progressKey });
          }
        }
      }
    }
  }

  if (tasks.length === 0) {
    console.log('✅ 大众版全部完成，无需生成');
    return;
  }

  console.log(`📋 待生成: ${tasks.length} 组\n`);

  let processed = 0;
  let failed = 0;

  // 分批处理，每批 CONCURRENCY 个
  const batchSize = CONCURRENCY;
  for (let i = 0; i < tasks.length; i += batchSize) {
    const batch = tasks.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (task) => {
        const promptKey = `public-fragment-${task.fragmentType}`;
        const params: Record<string, string> = {
          sign: task.sign,
          scoreRange: `${task.scoreRange}分`,
          fortuneType: task.fortuneType,
        };

        const fragments = await callLLM(promptKey, params);

        if (fragments) {
          // 写入数据
          if (!publicData[task.sign]) publicData[task.sign] = {};
          if (!publicData[task.sign][task.scoreRange]) publicData[task.sign][task.scoreRange] = {};
          if (!publicData[task.sign][task.scoreRange][task.fortuneType]) {
            publicData[task.sign][task.scoreRange][task.fortuneType] = { state: [], advice: [] };
          }
          publicData[task.sign][task.scoreRange][task.fortuneType][task.fragmentType] = fragments;

          // 更新进度
          progress[task.progressKey] = true;
          saveProgress('public', progress);

          processed++;
          return true;
        } else {
          failed++;
          processed++;
          return false;
        }
      })
    );

    completedCount += batchResults.filter(r => r).length;
    console.log(`  进度: ${completedCount}/${totalCount} (失败: ${failed})`);

    // 每个批次完成后都保存，防止进程被杀丢数据
    writePublicFile();

    // 批次间短暂等待，避免请求过快
    if (i + batchSize < tasks.length) {
      await sleep(1000);
    }
  }

  writePublicFile();
  console.log(`\n✅ 大众版生成完成: ${completedCount}/${totalCount} (失败: ${failed})`);
}

// ==================== 个性化版生成 ====================

async function generatePersonal() {
  console.log('\n===== 开始生成个性化版片段 =====\n');

  const progress = loadProgress('personal');
  let completedCount = Object.keys(progress).filter(k => progress[k]).length;
  const totalCount = ZODIAC_SIGNS.length * SCORE_RANGES.length * FORTUNE_TYPES.length * NATAL_INFLUENCES.length * FRAGMENT_TYPES.length;

  console.log(`📊 个性化版进度: ${completedCount}/${totalCount} 组已完成`);

  interface PersonalTask {
    sign: string;
    scoreRange: string;
    fortuneType: string;
    natalInfluence: string;
    fragmentType: 'state' | 'advice';
    progressKey: string;
  }

  const tasks: PersonalTask[] = [];
  for (const sign of ZODIAC_SIGNS) {
    for (const scoreRange of SCORE_RANGES) {
      for (const fortuneType of FORTUNE_TYPES) {
        for (const natalInfluence of NATAL_INFLUENCES) {
          for (const fragmentType of FRAGMENT_TYPES) {
            const progressKey = `${sign}|${scoreRange}|${fortuneType}|${natalInfluence}|${fragmentType}`;
            if (!progress[progressKey]) {
              tasks.push({ sign, scoreRange, fortuneType, natalInfluence, fragmentType, progressKey });
            }
          }
        }
      }
    }
  }

  if (tasks.length === 0) {
    console.log('✅ 个性化版全部完成，无需生成');
    return;
  }

  console.log(`📋 待生成: ${tasks.length} 组\n`);

  let processed = 0;
  let failed = 0;

  const batchSize = CONCURRENCY;
  for (let i = 0; i < tasks.length; i += batchSize) {
    const batch = tasks.slice(i, i + batchSize);

    const batchResults = await Promise.all(
      batch.map(async (task) => {
        const promptKey = `personal-fragment-${task.fragmentType}`;
        const params: Record<string, string> = {
          sign: task.sign,
          scoreRange: `${task.scoreRange}分`,
          fortuneType: task.fortuneType,
          natalInfluence: task.natalInfluence,
        };

        const fragments = await callLLM(promptKey, params);

        if (fragments) {
          if (!personalData[task.sign]) personalData[task.sign] = {};
          if (!personalData[task.sign][task.scoreRange]) personalData[task.sign][task.scoreRange] = {};
          if (!personalData[task.sign][task.scoreRange][task.fortuneType]) {
            personalData[task.sign][task.scoreRange][task.fortuneType] = {};
          }
          if (!personalData[task.sign][task.scoreRange][task.fortuneType][task.natalInfluence]) {
            personalData[task.sign][task.scoreRange][task.fortuneType][task.natalInfluence] = { state: [], advice: [] };
          }
          personalData[task.sign][task.scoreRange][task.fortuneType][task.natalInfluence][task.fragmentType] = fragments;

          progress[task.progressKey] = true;
          saveProgress('personal', progress);

          processed++;
          return true;
        } else {
          failed++;
          processed++;
          return false;
        }
      })
    );

    completedCount += batchResults.filter(r => r).length;
    console.log(`  进度: ${completedCount}/${totalCount} (失败: ${failed})`);

    // 每个批次完成后都保存，防止进程被杀丢数据
    writePersonalFile();

    if (i + batchSize < tasks.length) {
      await sleep(1000);
    }
  }

  writePersonalFile();
  console.log(`\n✅ 个性化版生成完成: ${completedCount}/${totalCount} (失败: ${failed})`);
}

// ==================== 文件输出 ====================

function writePublicFile() {
  const content = `// @ts-nocheck
// 大众版片段文案库 - 自动生成，请勿手动编辑
// 生成时间: ${new Date().toISOString()}
// 片段总量: ${countPublicFragments(publicData)}
// 结构: { [星座]: { [分数段]: { [运势类型]: { state: string[], advice: string[] } } } }

export const publicFragments = ${JSON.stringify(publicData, null, 2)} as Record<string, Record<string, Record<string, { state: string[]; advice: string[] }>>>;
`;
  fs.writeFileSync(PUBLIC_OUTPUT, content, 'utf-8');
  console.log(`💾 大众版数据已写入: ${PUBLIC_OUTPUT}`);
}

function writePersonalFile() {
  const content = `// @ts-nocheck
// 个性化版片段文案库 - 自动生成，请勿手动编辑
// 生成时间: ${new Date().toISOString()}
// 片段总量: ${countPersonalFragments(personalData)}
// 结构: { [星座]: { [分数段]: { [运势类型]: { [本命盘影响]: { state: string[], advice: string[] } } } } }

export const personalFragments = ${JSON.stringify(personalData, null, 2)} as Record<string, Record<string, Record<string, Record<string, { state: string[]; advice: string[] }>>>>;
`;
  fs.writeFileSync(PERSONAL_OUTPUT, content, 'utf-8');
  console.log(`💾 个性化版数据已写入: ${PERSONAL_OUTPUT}`);
}

// ==================== 主流程 ====================

async function main() {
  console.log('🚀 片段文案库生成脚本启动');
  console.log(`📋 任务: ${task}`);
  console.log(`⚡ 强制重新生成: ${FORCE_REGEN}`);

  // 确保进度目录存在
  if (!fs.existsSync(PROGRESS_DIR)) fs.mkdirSync(PROGRESS_DIR, { recursive: true });

  // 加载已有数据
  loadExistingData();

  // 执行生成
  if (task === 'public' || task === 'all') {
    await generatePublic();
  }
  if (task === 'personal' || task === 'all') {
    await generatePersonal();
  }

  console.log('\n🎉 全部生成任务完成！');

  // 最终统计
  const pubCount = countPublicFragments(publicData);
  const perCount = countPersonalFragments(personalData);
  console.log(`📊 大众版片段: ${pubCount}/5760`);
  console.log(`📊 个性化版片段: ${perCount}/17280`);
  console.log(`📊 合计: ${pubCount + perCount}/23040`);
}

main().catch(err => {
  console.error('💥 脚本异常:', err);
  process.exit(1);
});
