/**
 * 星象描述代码模板
 * 
 * 根据当日天象数据，动态拼装星象描述文案。
 * 这是纯代码模板，不调用LLM，保证描述与实际天象一致。
 */

// ===== 星座相关工具 =====

const SIGN_NAMES = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];

function getSignByLongitude(longitude: number): string {
  const normalized = ((longitude % 360) + 360) % 360;
  const idx = Math.floor(normalized / 30);
  return SIGN_NAMES[idx] || '白羊座';
}

function getSignIndex(sign: string): number {
  return SIGN_NAMES.indexOf(sign);
}

// ===== 相位类型中文映射 =====

const ASPECT_LABELS: Record<string, { name: string; tone: string }> = {
  conjunction: { name: '合相', tone: '融合' },
  sextile: { name: '六分相', tone: '助力' },
  square: { name: '刑克相位', tone: '压力' },
  trine: { name: '三合相位', tone: '和谐' },
  opposition: { name: '对冲相位', tone: '张力' },
};

// ===== 行星中文映射 =====

const PLANET_LABELS: Record<string, { name: string; domain: string; quality: string }> = {
  '太阳': { name: '太阳', domain: '自我与活力', quality: '核心能量' },
  '月亮': { name: '月亮', domain: '情绪与直觉', quality: '内在感受' },
  '水星': { name: '水星', domain: '沟通与思维', quality: '心智活跃' },
  '金星': { name: '金星', domain: '爱情与审美', quality: '情感共鸣' },
  '火星': { name: '火星', domain: '行动与欲望', quality: '冲劲' },
  '木星': { name: '木星', domain: '扩张与机遇', quality: '成长能量' },
  '土星': { name: '土星', domain: '责任与限制', quality: '考验' },
  '天王星': { name: '天王星', domain: '变革与突破', quality: '意外' },
  '海王星': { name: '海王星', domain: '梦幻与灵感', quality: '迷雾' },
  '冥王星': { name: '冥王星', domain: '深层转化', quality: '蜕变' },
  '北交点': { name: '北交点', domain: '灵魂方向', quality: '命运牵引' },
};

// ===== 天象描述模板 =====

// 关键行星入座描述
const PLANET_IN_SIGN_TEMPLATES: Record<string, string[]> = {
  '木星': [
    '木星目前停留在{sign}，{effect}',
    '木星在{sign}运行，{effect}',
  ],
  '土星': [
    '土星目前停留在{sign}，{effect}',
    '土星在{sign}运行，{effect}',
  ],
  '金星': [
    '金星进入{sign}，{effect}',
    '金星在{sign}，{effect}',
  ],
  '水星': [
    '水星在{sign}{retroState}，{effect}',
  ],
  '火星': [
    '火星在{sign}，{effect}',
  ],
};

const PLANET_SIGN_EFFECTS: Record<string, Record<string, string[]>> = {
  '木星': {
    '白羊座': ['带来开拓性的扩张能量', '注入冒险与进取的动能', '推动新的开始'],
    '金牛座': ['带来稳健的财富增长机遇', '物质层面的丰盈能量增强', '让务实与收获成为主旋律'],
    '双子座': ['激活沟通与学习的扩张力', '信息流通与社交活跃度提升', '思维领域迎来开阔期'],
    '巨蟹座': ['家庭与情感领域的丰盛能量', '内在安全感得到滋养与扩展', '家庭与归属感成为关注焦点'],
    '狮子座': ['创造力与表达力的爆发期', '个人魅力与自信大幅提升', '舞台与展现自我的机会增多'],
    '处女座': ['效率与细节领域的优化能量', '健康与秩序的改善力量', '精益求精的专注力增强'],
    '天秤座': ['关系与美感领域的扩展', '社交与合作机会增多', '和谐与平衡的能量增强'],
    '天蝎座': ['深层转化与洞察力增强', '隐藏资源被激活', '深度连接与变革的能量涌动'],
    '射手座': ['自由与探索的极致扩张', '远行与哲思的能量大增', '冒险精神被彻底点燃'],
    '摩羯座': ['事业与责任的重大进展', '长期目标迎来突破契机', '权威与结构领域的强化'],
    '水瓶座': ['创新与突破的变革能量', '社群与理想主义的扩展', '超前思维与独立精神被激活'],
    '双鱼座': ['灵性与直觉的极致流动', '梦想与创造力的丰盛期', '内在世界的深度拓展'],
  },
  '土星': {
    '白羊座': ['行动力受到现实考验', '自我主张需要更多耐心', '冲动行为容易碰壁'],
    '金牛座': ['物质安全感需要重新审视', '财务规划需更谨慎', '舒适区被挑战'],
    '双子座': ['沟通需更加严谨', '学习节奏放缓但更扎实', '信息过载需要筛选'],
    '巨蟹座': ['家庭责任加重', '情感表达受到约束', '安全感需要重新构建'],
    '狮子座': ['自我表达需要更多自律', '创造力的考验期', '被看见之前需要先证明自己'],
    '处女座': ['对完美的追求达到极致', '健康与作息需要更严格的纪律', '细节把控力增强但压力也大'],
    '天秤座': ['关系中的责任与承诺被强调', '合作需要更务实的态度', '平衡的艺术更加考验人'],
    '天蝎座': ['深层恐惧需要直面', '权力与控制的课题浮现', '放手与掌控之间的拉扯'],
    '射手座': ['自由被现实制约', '理想与实际的碰撞', '乐观需要更多行动力支撑'],
    '摩羯座': ['责任与压力达到峰值', '但这也是真正的磨砺期', '长期耕耘开始显现成果'],
    '水瓶座': ['独立与规则的矛盾', '改革需要更务实的方式推进', '群体责任与个人自由的平衡'],
    '双鱼座': ['梦想需要落地', '灵性追求与现实需求的碰撞', '边界感需要加强'],
  },
  '金星': {
    '白羊座': ['感情表达更加直接热烈', '吸引力带有冲劲与新鲜感', '爱的方式更勇敢'],
    '金牛座': ['情感进入稳定享受期', '物质与感官的愉悦增强', '对美好事物的追求更执着'],
    '双子座': ['沟通式的恋爱增多', '感情中好奇心被激发', '社交与调情的能量上升'],
    '巨蟹座': ['情感更加细腻温柔', '家庭与亲密感的需求增强', '爱的方式更体贴入微'],
    '狮子座': ['恋爱中的表现欲增强', '感情中的浪漫与戏剧性上升', '魅力与自信成为吸引力的核心'],
    '处女座': ['感情中的细节关注提升', '服务与付出成为爱的语言', '择偶标准更加明确'],
    '天秤座': ['爱情进入最美的和谐期', '审美与社交能力达到巅峰', '关系中的平衡感极佳'],
    '天蝎座': ['情感深度与占有欲增强', '爱的方式更加深沉热烈', '灵魂层面的连接被唤醒'],
    '射手座': ['感情中的自由空间增大', '异地恋与冒险式恋爱增多', '对爱更加坦率乐观'],
    '摩羯座': ['感情进入务实考量期', '责任感与承诺被看重', '成熟稳定的关系更有吸引力'],
    '水瓶座': ['感情中的独立性增强', '非传统的关系模式出现', '友爱与精神共鸣更重要'],
    '双鱼座': ['浪漫与梦幻的能量达到顶峰', '直觉式恋爱被激活', '爱里充满了温柔与幻想'],
  },
};

// 水星逆行描述
const MERCURY_RETRO_TEMPLATES = [
  '水星逆行期间，沟通与出行容易出纰漏，重要决策建议延后',
  '水星逆行中，旧事容易回潮，信息传递需反复确认',
  '水星逆行，思维与表达容易混乱，合同签署需格外谨慎',
];

const MERCURY_DIRECT_TEMPLATES = [
  '水星顺行中，沟通与思维流通顺畅',
  '水星运行正常，信息传递与判断力较为清晰',
];

// ===== 与目标星座的相位关系描述 =====

const ASPECT_TO_SIGN_TEMPLATES: Record<string, string[]> = {
  conjunction: [
    '{planet}正停留在{sign}，能量直接作用于你',
    '{planet}与{sign}合相，影响力最为集中',
  ],
  sextile: [
    '与{sign}形成六分相，{planet}带来适度的助力',
    '{planet}与{sign}呈六分格局，机遇之门微微开启',
  ],
  square: [
    '与{sign}形成刑克相位，{planet}带来压力与挑战',
    '{planet}刑克{sign}，磨砺感较为明显',
  ],
  trine: [
    '与{sign}形成三合相位，{planet}的能量顺畅流动',
    '{planet}与{sign}三合，天赋与好运自然涌现',
  ],
  opposition: [
    '与{sign}形成对冲相位，{planet}带来抉择与张力',
    '{planet}对冲{sign}，内外需求之间的拉扯加剧',
  ],
};

// ===== 本命盘交互模板（个性化版专用） =====

export type NatalInfluence = '有利' | '中性' | '不利';

const NATAL_INTERACTION_TEMPLATES: Record<NatalInfluence, string[]> = {
  '有利': [
    '你的本命盘与当前天象形成和谐共振——{detail}，此刻你如鱼得水，不需要刻意经营，好运自然流转。',
    '本命盘中{detail}，与天象的良性互动让你此刻天赋被激活，比平时更容易收获惊喜。',
    '你的星盘此刻得到天象的加持，{detail}——顺着自己的直觉走，往往就是最对的选择。',
  ],
  '中性': [
    '你的本命盘在当前天象下处于中性状态，{detail}——该来的自然会来，按部就班就好，不需要刻意加速或防守。',
    '本命盘与天象的互动平淡中正，{detail}，既没有特别的助力，也没有明显的阻碍。',
    '你的星盘与此刻天象没有强烈互动，{detail}——保持日常节奏即可，变化不会太剧烈。',
  ],
  '不利': [
    '你的本命盘此刻与天象形成紧张角度——{detail}，你会比其他同星座的人感受到更明显的阻力，需要多一分耐心来调整内在节奏。',
    '本命盘中{detail}，与天象的冲突让你此刻容易陷入自我怀疑，但这也是重新校准方向的机会。',
    '你的星盘正经历天象的考验，{detail}——放慢脚步，别硬撑，给自己多一点缓冲的时间。',
  ],
};

// 本命盘影响方向的具体描述模板
const NATAL_DETAIL_TEMPLATES: Record<NatalInfluence, string[]> = {
  '有利': [
    '关键行星的庙旺位置被天象激活',
    '本命吉星与天象形成和谐相位',
    '命盘中核心格局与当前行运星产生共鸣',
    '个人行星的先天优势此刻被放大',
  ],
  '中性': [
    '主要行星与天象未形成显著相位',
    '本命盘格局与行运星各走各路',
    '命盘中的活跃点与当前天象错开',
    '先天配置与当下天象保持平行状态',
  ],
  '不利': [
    '本命土星或火星被天象刑克',
    '命盘中的敏感点被行运星触动',
    '个人行星与天象形成冲突相位',
    '先天弱陷位置此刻被天象放大了影响',
  ],
};

// ===== 组装函数 =====

export interface CelestialData {
  jupiterSign: string;
  saturnSign: string;
  mercuryRetrograde: boolean;
  venusSign?: string;
  marsSign?: string;
  sign: string; // 目标星座
}

/**
 * 生成天象描述（大众版+个性化版共用）
 * 根据天体位置信息拼装星象描述段落
 */
export function generateCelestialDescription(data: CelestialData): string {
  const sentences: string[] = [];
  const signIdx = getSignIndex(data.sign);

  // 1. 木星描述
  const jupiterEffects = PLANET_SIGN_EFFECTS['木星']?.[data.jupiterSign];
  if (jupiterEffects) {
    const effect = jupiterEffects[Math.abs(signIdx * 3 + 1) % jupiterEffects.length];
    const jupiterAspect = getAspectToSign(data.jupiterSign, data.sign);
    if (jupiterAspect === 'trine' || jupiterAspect === 'sextile') {
      sentences.push(`木星在${data.jupiterSign}，与${data.sign}形成${ASPECT_LABELS[jupiterAspect].name}，${effect}`);
    } else if (jupiterAspect === 'square' || jupiterAspect === 'opposition') {
      sentences.push(`木星在${data.jupiterSign}，与${data.sign}形成${ASPECT_LABELS[jupiterAspect].name}，${effect}，但需要注意过度的风险`);
    } else {
      sentences.push(`木星目前停留在${data.jupiterSign}，${effect}`);
    }
  }

  // 2. 土星描述
  const saturnEffects = PLANET_SIGN_EFFECTS['土星']?.[data.saturnSign];
  if (saturnEffects) {
    const effect = saturnEffects[Math.abs(signIdx * 3 + 2) % saturnEffects.length];
    const saturnAspect = getAspectToSign(data.saturnSign, data.sign);
    if (saturnAspect === 'trine' || saturnAspect === 'sextile') {
      sentences.push(`土星在${data.saturnSign}，与${data.sign}形成${ASPECT_LABELS[saturnAspect].name}，压力转化为稳定的推动力`);
    } else if (saturnAspect === 'square' || saturnAspect === 'opposition') {
      sentences.push(`土星在${data.saturnSign}，与${data.sign}形成${ASPECT_LABELS[saturnAspect].name}，${effect}`);
    } else {
      sentences.push(`土星目前停留在${data.saturnSign}，${effect}`);
    }
  }

  // 3. 金星描述（如果有）
  if (data.venusSign) {
    const venusEffects = PLANET_SIGN_EFFECTS['金星']?.[data.venusSign];
    if (venusEffects) {
      const effect = venusEffects[Math.abs(signIdx * 3) % venusEffects.length];
      sentences.push(`金星进入${data.venusSign}，${effect}`);
    }
  }

  // 4. 水星逆行描述
  if (data.mercuryRetrograde) {
    sentences.push(MERCURY_RETRO_TEMPLATES[Math.abs(signIdx) % MERCURY_RETRO_TEMPLATES.length]);
  }

  return sentences.join('。') + (sentences.length > 0 ? '。' : '');
}

/**
 * 生成本命盘交互描述（个性化版专用）
 */
export function generateNatalDescription(natalInfluence: NatalInfluence, sign: string): string {
  const signIdx = getSignIndex(sign);
  const templates = NATAL_INTERACTION_TEMPLATES[natalInfluence];
  const details = NATAL_DETAIL_TEMPLATES[natalInfluence];
  const template = templates[Math.abs(signIdx) % templates.length];
  const detail = details[Math.abs(signIdx * 2 + 1) % details.length];
  return template.replace('{detail}', detail);
}

/**
 * 判断一个星座对目标星座的相位关系
 * 基于星座间距（每30度一个星座）
 */
function getAspectToSign(fromSign: string, toSign: string): string {
  const fromIdx = getSignIndex(fromSign);
  const toIdx = getSignIndex(toSign);
  if (fromIdx === -1 || toIdx === -1) return 'conjunction';

  let diff = Math.abs(fromIdx - toIdx);
  if (diff > 6) diff = 12 - diff;

  if (diff === 0) return 'conjunction';
  if (diff === 2) return 'sextile';   // 60度
  if (diff === 3) return 'square';    // 90度
  if (diff === 4) return 'trine';     // 120度
  if (diff === 6) return 'opposition'; // 180度

  return 'sextile'; // 其他角度按弱助力处理
}

/**
 * 根据运势类型获取相关行星的星座
 */
export function getFortuneRelatedPlanetSign(
  fortuneType: string,
  planetPositions: Array<{ planet: string; longitude: number; retrograde?: boolean }>
): { venusSign?: string; marsSign?: string } {
  const result: { venusSign?: string; marsSign?: string } = {};
  
  for (const p of planetPositions) {
    const sign = getSignByLongitude(p.longitude);
    if (p.planet === '金星') result.venusSign = sign;
    if (p.planet === '火星') result.marsSign = sign;
  }
  
  return result;
}
