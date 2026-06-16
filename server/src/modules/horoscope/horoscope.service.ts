/**
 * Horoscope Service (V2 Module)
 * 
 * 这是 Horoscope 模块的新版 Service，采用模块化架构
 * 当前版本：仅搭建模块框架，业务逻辑逐步从 app.service.ts 迁移过来
 * 
 * 迁移策略：
 * 1. 新功能直接在此模块开发
 * 2. 旧功能逐步迁移，通过 Feature Flag 控制切换
 * 3. 保持 API 接口完全兼容
 * 
 * 路由前缀：/v2/horoscope
 */
import { Injectable } from '@nestjs/common';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { generatedDailyTexts, generatedWeeklyTexts, generatedMonthlyTexts } from '../../daily-texts';
import { generatedPublicDailyTexts } from '../../public-daily-texts';
import { generatedPublicWeeklyTexts } from '../../public-weekly-texts';
import { generatedPublicMonthlyTexts } from '../../public-monthly-texts';
import { publicFragments } from '../../public-fragments';
import { personalFragments } from '../../personal-fragments';
import { 
  generateCelestialDescription, 
  generateNatalDescription, 
  NatalInfluence, 
  getFortuneRelatedPlanetSign 
} from '../../celestial-templates';

@Injectable()
export class HoroscopeService {
  private config = new Config();

  /**
   * 获取今日运势文案（从本地文案库）
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  getDailyText(
    jupiterSign: string, 
    saturnSign: string, 
    mercuryRetrograde: boolean, 
    scoreRange: string, 
    fortuneType: string, 
    dayOffset: number = 0
  ): string | null {
    const mrLabel = mercuryRetrograde ? '逆行' : '顺行';
    const comboKey = `${jupiterSign}_${saturnSign}_${mrLabel}`;
    const subKey = `${scoreRange}_${fortuneType}`;
    
    const combo = generatedDailyTexts[comboKey];
    if (!combo) return null;
    
    const texts = combo[subKey];
    if (!texts || texts.length === 0) return null;
    
    // 用 dayOffset % 7 轮换选择
    const index = Math.abs(dayOffset) % texts.length;
    return texts[index];
  }

  /**
   * 获取某天象条件下的所有今日运势文案
   */
  getDailyTextsByCondition(
    jupiterSign: string, 
    saturnSign: string, 
    mercuryRetrograde: boolean
  ): any {
    const mrLabel = mercuryRetrograde ? '逆行' : '顺行';
    const comboKey = `${jupiterSign}_${saturnSign}_${mrLabel}`;
    return generatedDailyTexts[comboKey] || null;
  }

  /**
   * 批量获取5个运势类型的文案
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  getDailyTextsBatch(
    jupiterSign: string,
    saturnSign: string,
    mercuryRetrograde: boolean,
    scoreRanges: { overall: string; love: string; career: string; wealth: string; health: string },
    dayOffset: number = 0,
    period: string = 'daily',
    dateStr?: string
  ): { overall?: string; love?: string; career?: string; wealth?: string; health?: string } {
    const mrLabel = mercuryRetrograde ? '逆行' : '顺行';
    let comboKey = `${jupiterSign}_${saturnSign}_${mrLabel}`;

    // 根据 period 选择文案库
    const textLibrary = period === 'weekly' ? generatedWeeklyTexts
      : period === 'monthly' ? generatedMonthlyTexts
      : generatedDailyTexts;

    let combo = textLibrary[comboKey];

    // 精确匹配失败时，按优先级降级查找
    if (!combo) {
      const allKeys = Object.keys(textLibrary);
      // 1. 优先同木星星座 + 同水星状态
      const sameJupiter = allKeys.find(k => k.startsWith(jupiterSign + '_') && k.endsWith('_' + mrLabel));
      if (sameJupiter) {
        comboKey = sameJupiter;
        combo = textLibrary[comboKey];
      }
    }
    if (!combo) {
      const allKeys = Object.keys(textLibrary);
      // 2. 其次同土星星座 + 同水星状态
      const sameSaturn = allKeys.find(k => {
        const parts = k.split('_');
        return parts[1] === saturnSign && parts[2] === mrLabel;
      });
      if (sameSaturn) {
        comboKey = sameSaturn;
        combo = textLibrary[comboKey];
      }
    }
    if (!combo) {
      // 3. 最后用任意组合 + 同水星状态
      const allKeys = Object.keys(textLibrary);
      const anyMatch = allKeys.find(k => k.endsWith('_' + mrLabel));
      if (anyMatch) {
        comboKey = anyMatch;
        combo = textLibrary[comboKey];
      }
    }
    // 4. 如果周/月文案库仍然为空，降级到日运势文案库
    if (!combo && period !== 'daily') {
      if (comboKey && generatedDailyTexts[comboKey]) {
        combo = generatedDailyTexts[comboKey];
      }
      if (!combo) {
        const allKeys = Object.keys(generatedDailyTexts);
        const anyMatch = allKeys.find(k => k.endsWith('_' + mrLabel));
        if (anyMatch) {
          combo = generatedDailyTexts[anyMatch];
        }
      }
    }
    if (!combo) return {};

    const result: any = {};
    let index = 0;
    if (period === 'daily') {
      if (dateStr) {
        const [y, m, d] = dateStr.split('-').map(Number);
        const dateSeed = y * 10000 + m * 100 + d;
        index = Math.abs(dateSeed) % 7;
      } else {
        const cycleDays = 19 * 365;
        const dayInCycle = Math.abs(dayOffset) % cycleDays;
        index = Math.abs(dayInCycle + (dayOffset % 100)) % 7;
      }
    }

    const fortuneTypes = [
      { key: 'overall', name: '综合运势' },
      { key: 'love', name: '爱情运势' },
      { key: 'career', name: '事业运势' },
      { key: 'wealth', name: '财运运势' },
      { key: 'health', name: '健康运势' }
    ];

    for (const type of fortuneTypes) {
      const subKey = `${scoreRanges[type.key as keyof typeof scoreRanges]}_${type.name}`;
      const texts = combo[subKey];
      if (texts && texts.length > 0) {
        result[type.key] = texts[index];
      }
    }
    return result;
  }

  /**
   * 大众版文案查询（星座详情页使用）
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  getPublicTextsBatch(
    jupiterSign: string,
    saturnSign: string,
    mercuryRetrograde: boolean,
    scoreRanges: { overall: string; love: string; career: string; wealth: string; health: string },
    dayOffset: number = 0,
    period: string = 'daily',
    dateStr?: string,
    sign?: string
  ): { overall?: string; love?: string; career?: string; wealth?: string; health?: string } {
    const mrLabel = mercuryRetrograde ? '逆行' : '顺行';
    let comboKey = `${jupiterSign}_${saturnSign}_${mrLabel}`;

    // 根据 period 选择大众版文案库
    const textLibrary = period === 'weekly' ? generatedPublicWeeklyTexts
      : period === 'monthly' ? generatedPublicMonthlyTexts
      : generatedPublicDailyTexts;

    let combo = textLibrary[comboKey];

    // 精确匹配失败时降级查找
    if (!combo) {
      const allKeys = Object.keys(textLibrary);
      const sameJupiter = allKeys.find(k => k.startsWith(jupiterSign + '_') && k.endsWith('_' + mrLabel));
      if (sameJupiter) {
        comboKey = sameJupiter;
        combo = textLibrary[comboKey];
      }
    }
    if (!combo) {
      const allKeys = Object.keys(textLibrary);
      const sameSaturn = allKeys.find(k => {
        const parts = k.split('_');
        return parts[1] === saturnSign && parts[2] === mrLabel;
      });
      if (sameSaturn) {
        comboKey = sameSaturn;
        combo = textLibrary[comboKey];
      }
    }
    if (!combo) {
      const allKeys = Object.keys(textLibrary);
      const anyMatch = allKeys.find(k => k.endsWith('_' + mrLabel));
      if (anyMatch) {
        comboKey = anyMatch;
        combo = textLibrary[anyMatch];
      }
    }
    // 周/月文案库仍为空时，降级到日运势文案库
    if (!combo && period !== 'daily') {
      if (comboKey && generatedPublicDailyTexts[comboKey]) {
        combo = generatedPublicDailyTexts[comboKey];
      }
      if (!combo) {
        const allKeys = Object.keys(generatedPublicDailyTexts);
        const anyMatch = allKeys.find(k => k.endsWith('_' + mrLabel));
        if (anyMatch) {
          combo = generatedPublicDailyTexts[anyMatch];
        }
      }
    }
    if (!combo) return {};

    const result: any = {};
    let index = 0;
    if (period === 'daily') {
      if (dateStr) {
        const [y, m, d] = dateStr.split('-').map(Number);
        const dateSeed = y * 10000 + m * 100 + d;
        index = Math.abs(dateSeed) % 7;
      } else {
        const cycleDays = 19 * 365;
        const dayInCycle = Math.abs(dayOffset) % cycleDays;
        index = Math.abs(dayInCycle + (dayOffset % 100)) % 7;
      }
    }

    const fortuneTypes = [
      { key: 'overall', name: '综合运势' },
      { key: 'love', name: '爱情运势' },
      { key: 'career', name: '事业运势' },
      { key: 'wealth', name: '财运运势' },
      { key: 'health', name: '健康运势' }
    ];

    if (period === 'daily') {
      for (const type of fortuneTypes) {
        const scoreRange = scoreRanges[type.key as keyof typeof scoreRanges];
        const texts = combo[scoreRange];
        if (texts && texts.length > 0) {
          const typeIndex = fortuneTypes.indexOf(type);
          const textIndex = index * fortuneTypes.length + typeIndex < texts.length
            ? index * fortuneTypes.length + typeIndex
            : (index + typeIndex) % texts.length;
          let text = texts[textIndex];
          if (sign && text) {
            text = text.replace(/该星座/g, sign).replace(/XX座/g, sign);
          }
          result[type.key] = text;
        }
      }
    } else {
      for (const type of fortuneTypes) {
        const scoreRange = scoreRanges[type.key as keyof typeof scoreRanges];
        const scoreData = combo[scoreRange];
        if (scoreData) {
          const texts = scoreData[type.name];
          if (texts && texts.length > 0) {
            let text = texts[0];
            if (sign && text) {
              text = text.replace(/该星座/g, sign).replace(/XX座/g, sign);
            }
            result[type.key] = text;
          }
        }
      }
    }
    return result;
  }

  /**
   * 生成运势（调用 LLM）
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  async generateHoroscope(
    sign: string, 
    date: string, 
    period: string, 
    customHeaders?: Record<string, string>
  ): Promise<any> {
    const systemPrompt = `你是一位专业的占星师，精通现代占星学。

**重要要求：**
- 不要出现任何专业占星术语（如"本命盘"、"上升点"、"天顶"、"行星入庙"、"落陷"、"相位"等）
- 语言要日常化、口语化，像和朋友聊天一样
- 每个方面150字以内，控制在100字左右
- 结构要分明，分为"分析"和"建议"两部分
- 给出实用的、可操作的简单建议
- 专注于生活层面的内容

**评分说明（30-98分）：**
- 综合运势：基于整体状态
- 感情运势：关注人际关系和情感
- 事业运势：关注工作和学习
- 财运运势：关注金钱和物质
- 健康运势：关注身体和生活习惯

**请返回严格的JSON格式，不要有markdown格式：**
{
  "overall": 85,
  "love": 78,
  "career": 82,
  "wealth": 75,
  "health": 80,
  "luckyColor": "蓝色",
  "luckyNumber": "7",
  "luckySign": "天秤座",
  "matchSign": "双子座",
  "content": {
    "overall": {
      "analysis": "今天整体状态不错",
      "suggestion": "保持积极心态"
    },
    "love": {
      "analysis": "感情方面有小惊喜",
      "suggestion": "多和伴侣沟通"
    },
    "career": {
      "analysis": "工作上有新的机遇",
      "suggestion": "积极展现自己的能力"
    },
    "wealth": {
      "analysis": "财运平稳，适合理性理财",
      "suggestion": "不要冲动消费"
    },
    "health": {
      "analysis": "身体状况良好，注意休息",
      "suggestion": "保持规律作息"
    }
  }
}

现在请根据以下参数生成运势：
1. 星座：${sign}
2. 日期：${date}
3. 周期：${period} (daily=今日, weekly=本周, monthly=本月)

请直接返回JSON，不要包含其他文字内容。`;

    try {
      const llmClient = new LLMClient(this.config, customHeaders);
      const result = await llmClient.invoke(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: '请生成运势分析' }
        ],
        { 
          model: 'doubao-seed-2-0-lite-260215',
          temperature: 0.7,
          thinking: 'disabled'
        }
      );
      
      let content = result.content || '';
      
      // 尝试解析JSON
      try {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          content = jsonMatch[0];
        }
        
        const horoscope = JSON.parse(content);
        
        if (!horoscope.overall || !horoscope.content) {
          throw new Error('Invalid format');
        }
        
        return horoscope;
      } catch (parseError) {
        console.log('AI response parse failed, using fallback:', content.substring(0, 100));
        return this.getFallbackHoroscope(sign, period);
      }
    } catch (error) {
      console.log('AI generation failed, using fallback:', error);
      return this.getFallbackHoroscope(sign, period);
    }
  }

  /**
   * 降级方案：使用本地算法生成运势
   */
  private getFallbackHoroscope(sign: string, period: string): any {
    const scores = {
      overall: 70 + Math.floor(Math.random() * 25),
      love: 65 + Math.floor(Math.random() * 25),
      career: 68 + Math.floor(Math.random() * 25),
      wealth: 66 + Math.floor(Math.random() * 25),
      health: 72 + Math.floor(Math.random() * 20)
    };

    const luckyColors = ['红色', '蓝色', '绿色', '黄色', '紫色', '橙色', '粉色'];
    const luckyNumbers = ['1', '2', '3', '5', '6', '7', '8', '9'];
    const signs = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];
    
    return {
      overall: scores.overall,
      love: scores.love,
      career: scores.career,
      wealth: scores.wealth,
      health: scores.health,
      luckyColor: luckyColors[Math.floor(Math.random() * luckyColors.length)],
      luckyNumber: luckyNumbers[Math.floor(Math.random() * luckyNumbers.length)],
      luckySign: signs[Math.floor(Math.random() * signs.length)],
      matchSign: signs[Math.floor(Math.random() * signs.length)],
      content: {
        overall: {
          analysis: "今日整体状态良好",
          suggestion: "保持平和心态"
        },
        love: {
          analysis: "感情方面比较稳定",
          suggestion: "多关心身边的人"
        },
        career: {
          analysis: "工作上按部就班",
          suggestion: "认真做好每件事"
        },
        wealth: {
          analysis: "财运方面保持平稳",
          suggestion: "合理规划收支"
        },
        health: {
          analysis: "身体状况还不错",
          suggestion: "注意劳逸结合"
        }
      }
    };
  }

  /**
   * 大众版拼接文案（星座详情页使用）
   * 结构：[星象描述(模板)] + [状态+场景(片段)] + [建议(片段)]
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  getAssembledPublicTexts(
    sign: string,
    jupiterSign: string,
    saturnSign: string,
    mercuryRetrograde: boolean,
    scoreRanges: { overall: string; love: string; career: string; wealth: string; health: string },
    dateStr?: string,
    period: string = 'daily',
    planetPositions?: Array<{ planet: string; longitude: number; retrograde?: boolean }>
  ): { overall?: string; love?: string; career?: string; wealth?: string; health?: string } {
    const result: any = {};
    const fortuneTypes = [
      { key: 'overall', name: '综合运势' },
      { key: 'love', name: '爱情运势' },
      { key: 'career', name: '事业运势' },
      { key: 'wealth', name: '财运运势' },
      { key: 'health', name: '健康运势' }
    ];

    // 计算日期索引
    let dateSeed = 0;
    if (dateStr) {
      const [y, m, d] = dateStr.split('-').map(Number);
      dateSeed = y * 10000 + m * 100 + d;
    } else {
      dateSeed = Math.floor(Date.now() / 86400000);
    }

    // 生成星象描述
    let venusSign: string | undefined;
    if (planetPositions) {
      const related = getFortuneRelatedPlanetSign('', planetPositions);
      venusSign = related.venusSign;
    }

    const celestialDesc = generateCelestialDescription({
      jupiterSign,
      saturnSign,
      mercuryRetrograde,
      venusSign,
      sign,
    });

    for (const type of fortuneTypes) {
      const scoreRange = scoreRanges[type.key as keyof typeof scoreRanges];
      const group = publicFragments[sign]?.[scoreRange]?.[type.name];

      if (!group || !group.state || !group.advice) {
        // 降级：旧文案库
        const fallbackText = this.getPublicTextsBatch(
          jupiterSign, saturnSign, mercuryRetrograde, scoreRanges,
          0, period, dateStr, sign
        );
        result[type.key] = fallbackText[type.key] || '';
        continue;
      }

      const stateIdx = Math.abs(dateSeed + fortuneTypes.indexOf(type) * 7) % group.state.length;
      const adviceIdx = Math.abs(dateSeed + fortuneTypes.indexOf(type) * 13 + 3) % group.advice.length;

      const stateText = group.state[stateIdx];
      const adviceText = group.advice[adviceIdx];

      const parts: string[] = [];
      if (type.key === 'overall') {
        parts.push(celestialDesc);
      }
      parts.push(stateText);
      parts.push(adviceText);

      result[type.key] = parts.join('\n\n');
    }

    return result;
  }

  /**
   * 个性化版拼接文案（首页使用）
   * 结构：[星象描述(模板)] + [本命盘交互(模板)] + [状态+场景(片段)] + [建议(片段)]
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  getAssembledPersonalTexts(
    sign: string,
    jupiterSign: string,
    saturnSign: string,
    mercuryRetrograde: boolean,
    scoreRanges: { overall: string; love: string; career: string; wealth: string; health: string },
    natalInfluence: NatalInfluence,
    dateStr?: string,
    period: string = 'daily',
    planetPositions?: Array<{ planet: string; longitude: number; retrograde?: boolean }>
  ): { overall?: string; love?: string; career?: string; wealth?: string; health?: string } {
    const result: any = {};
    const fortuneTypes = [
      { key: 'overall', name: '综合运势' },
      { key: 'love', name: '爱情运势' },
      { key: 'career', name: '事业运势' },
      { key: 'wealth', name: '财运运势' },
      { key: 'health', name: '健康运势' }
    ];

    let dateSeed = 0;
    if (dateStr) {
      const [y, m, d] = dateStr.split('-').map(Number);
      dateSeed = y * 10000 + m * 100 + d;
    } else {
      dateSeed = Math.floor(Date.now() / 86400000);
    }

    // 生成星象描述 + 本命盘交互描述
    let venusSign: string | undefined;
    if (planetPositions) {
      const related = getFortuneRelatedPlanetSign('', planetPositions);
      venusSign = related.venusSign;
    }

    const celestialDesc = generateCelestialDescription({
      jupiterSign,
      saturnSign,
      mercuryRetrograde,
      venusSign,
      sign,
    });

    const natalDesc = generateNatalDescription(natalInfluence, sign);

    for (const type of fortuneTypes) {
      const scoreRange = scoreRanges[type.key as keyof typeof scoreRanges];
      const group = personalFragments[sign]?.[scoreRange]?.[type.name]?.[natalInfluence];

      if (!group || !group.state || !group.advice) {
        // 降级：旧文案库
        const fallbackText = this.getDailyTextsBatch(
          jupiterSign, saturnSign, mercuryRetrograde, scoreRanges,
          0, period, dateStr
        );
        result[type.key] = fallbackText[type.key] || '';
        continue;
      }

      const stateIdx = Math.abs(dateSeed + fortuneTypes.indexOf(type) * 7) % group.state.length;
      const adviceIdx = Math.abs(dateSeed + fortuneTypes.indexOf(type) * 13 + 3) % group.advice.length;

      const stateText = group.state[stateIdx];
      const adviceText = group.advice[adviceIdx];

      const parts: string[] = [];
      if (type.key === 'overall') {
        parts.push(celestialDesc);
        parts.push(natalDesc);
      }
      parts.push(stateText);
      parts.push(adviceText);

      result[type.key] = parts.join('\n\n');
    }

    return result;
  }

  /**
   * 批量生成文案库
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  async generateTextLibrary(params: {
    type: 'daily' | 'natal' | 'ascendant' | 'aspect';
    jupiterSign?: string;
    saturnSign?: string;
    mercuryRetrograde?: boolean;
    scoreRange?: string;
    fortuneType?: string;
    sign?: string;
    dimension?: string;
    aspectType?: string;
  }, customHeaders?: Record<string, string>): Promise<any> {
    const { type } = params;

    let systemPrompt = '';
    let userPrompt = '';

    if (type === 'daily') {
      const jupiterEffects: Record<string, string> = {
        '白羊座': '勇气、行动力、新开始、冲动、敢于尝试',
        '金牛座': '稳定、物质、安全感、享受、踏实',
        '双子座': '好奇心、沟通、学习、灵活、多变',
        '巨蟹座': '情感、家庭、安全感、敏感、回忆',
        '狮子座': '自信、表现、创造力、领导力、大方',
        '处女座': '细节、分析、服务、完美主义、健康',
        '天秤座': '平衡、关系、美感、公平、社交',
        '天蝎座': '深刻、洞察力、转化、亲密、重生',
        '射手座': '乐观、冒险、自由、哲学、远方',
        '摩羯座': '踏实、努力、责任、野心、成就',
        '水瓶座': '创新、独特、自由、团队、反叛',
        '双鱼座': '想象力、艺术、同情心、灵性、敏感',
      };
      const saturnEffects: Record<string, string> = {
        '白羊座': '耐心培养、冲动控制、踏实行动、责任学习',
        '金牛座': '安全感建立、物质积累、价值确认、固执面对',
        '双子座': '专注学习、深入思考、沟通责任、信息整理',
        '巨蟹座': '情感成长、家庭责任、安全感建立、过去面对',
        '狮子座': '自我成长、领导力培养、谦虚学习、责任承担',
        '处女座': '技能提升、细节打磨、健康管理、服务实践',
        '天秤座': '关系平衡、责任承担、公平学习、决策练习',
        '天蝎座': '深刻转化、真相面对、亲密学习、控制放下',
        '射手座': '哲学思考、长远规划、自由与责任',
        '摩羯座': '事业发展、成就达成、权威面对',
        '水瓶座': '创新实践、团队贡献、独特方式',
        '双鱼座': '灵性成长、现实面对、界限建立',
      };

      const scoreLabels: Record<string, string> = {
        '90-100': '超棒',
        '80-89': '很好',
        '70-79': '好',
        '60-69': '一般',
        '50-59': '较差',
        '0-49': '很差',
      };
      const scoreTones: Record<string, string> = {
        '90-100': '充满希望、明亮、积极，强调机遇和突破，鼓励大胆尝试',
        '80-89': '轻松愉快、值得期待，强调小确幸和顺利，建议保持节奏',
        '70-79': '平稳踏实、循序渐进，强调积累和稳定，建议保持耐心',
        '60-69': '中性现实、需要努力，强调面对挑战和调整心态，建议专注当下',
        '50-59': '谨慎提醒、保持耐心，强调注意事项和保护自己，建议低调行事',
        '0-49': '温和提醒、安全第一，强调养精蓄锐和等待时机，建议减少活动',
      };
      const fortuneFocus: Record<string, string> = {
        '综合运势': '整体能量+心情状态+关键提醒+今日主题，字数120-150字',
        '爱情运势': '单身→桃花/社交提示，有伴→互动/沟通建议，具体说什么样的人的可能，字数100-120字',
        '事业运势': '机会/挑战+具体行动（今天适合做计划？适合沟通？适合执行？），字数100-120字',
        '财运运势': '正财+偏财提示，不说"发财"，说"适合做财务决策"或"注意开销"，字数80-100字',
        '健康运势': '身体部位+精力水平+具体养生建议（多喝水/早点休息/适当运动），字数80-100字',
      };

      systemPrompt = `你是一位专业的占星师，同时也是一位温暖治愈的生活顾问。请生成运势文案。

核心原则：
- 语气：温暖、治愈、鼓励，像朋友聊天
- 角度：从"星象能量"切入，说"你可能会感受到"，不说"你一定会"
- 结构：每条文案必须包含"能量状态→具体表现→行动建议"三部分
- 结尾：给1-2个具体可执行的小建议

违规词过滤（严格遵守）：
绝对不能出现：政治、色情、暴力、赌博、毒品、迷信（算命/改运/招财符/转运/化解/诅咒）、医疗（治疗/治愈/药方）、金融推荐（投资/炒股/理财/基金/比特币）
必须替换：算命→运势参考，改运→调整心态，招财→提升财务意识，化解→积极面对，治疗→关注健康，投资→财务规划，占卜→星象参考

轮换差异要求：一次生成7条同条件的文案，7条之间必须：
- 开头方式不同（不要7条都"今天..."开头）
- 侧重点不同（第1条偏能量，第2条偏机会，第3条偏挑战，第4条偏行动，第5条偏心态，第6条偏人际，第7条偏内在）
- 建议不同（不要7条都是"保持耐心"）

输出格式：严格返回JSON数组，7条文案，不要markdown格式：
[{"content": "文案1"}, {"content": "文案2"}, ...]`;

      userPrompt = `天象条件：
- 木星在：${params.jupiterSign}（影响：${jupiterEffects[params.jupiterSign!] || ''}）
- 土星在：${params.saturnSign}（影响：${saturnEffects[params.saturnSign!] || ''}）
- 水星：${params.mercuryRetrograde ? '逆行（影响：思维反复、沟通误会、技术故障、回顾整理、旧人旧事、交通延误、不适合重大决策）' : '顺行（影响：思维清晰、沟通顺畅、学习快速、决策顺利）'}
- 评分分段：${params.scoreRange}分（${scoreLabels[params.scoreRange!] || ''}）
- 语气要求：${scoreTones[params.scoreRange!] || ''}
- 运势类型：${params.fortuneType}（${fortuneFocus[params.fortuneType!] || ''}）

请生成7条不重复的运势文案。`;

    } else if (type === 'natal') {
      const dimensionFocus: Record<string, string> = {
        '性格本质': '核心性格特质的阴阳两面（优势+盲点）+内在驱动力+别人看不到但你内心深知的一面+成长方向，字数150-200字',
        '情感模式': '表达爱的方式+在亲密关系中最需要什么+感情中的盲点+什么样的伴侣最适合，字数120-150字',
        '天赋事业': '天生擅长的领域+最容易被认可的特质+适合的职业方向+事业成长的关键，字数120-150字',
        '财富格局': '金钱观念和消费习惯+财富积累的天然优势+需要注意的财务盲点，字数100-120字',
        '健康提示': '体质特点+容易出问题的部位+养生建议，字数100-120字',
      };

      systemPrompt = `你是一位专业的占星师，擅长深度解读人的性格和命运。请生成本命盘解析文案。

核心原则：
- 语气：专业、深刻、洞察力强，像一位智慧的长者
- 视角：说"你天生就是..."，不说"你可能会..."，本命盘描述的是与生俱来的特质
- 深度：深挖性格底层逻辑，不要只说表面特征
- 结构：核心特质→深层原因→成长建议

轮换差异要求：一次生成7条，7条之间必须：
- 切入角度不同（第1条总述，第2条偏优势，第3条偏挑战，第4条偏成长，第5条偏关系，第6条偏课题，第7条偏使命）
- 深度不同（有的浅层描述，有的深入灵魂层面）

禁忌：
- 不要说"所有XX座都一样"，要承认个体差异
- 不要太负面，每个挑战都要给出成长方向
- 不要用专业占星术语（入庙、落陷、拱相等）
- 违规词过滤同上

输出格式：严格返回JSON数组，7条文案：
[{"content": "文案1"}, {"content": "文案2"}, ...]`;

      userPrompt = `星座：${params.sign}
维度：${params.dimension}（${dimensionFocus[params.dimension!] || ''}）

请生成7条不重复的本命盘解析文案。`;

    } else if (type === 'ascendant') {
      const ascFocus = ['给人的第一印象', '外在行为风格', '社交面具和人际互动', '适合的外在形象（穿搭/气质）', '与人建立关系的方式', '容易被误解的地方', '如何发挥上升星座优势'];

      systemPrompt = `你是一位专业的占星师。请生成上升星座解析文案。

核心原则：
- 语气：精准、洞察力强，像一面镜子照出对方
- 视角：描述"别人眼中的你"和"你给世界的第一印象"
- 字数：每条100-120字
- 违规词过滤同上

输出格式：严格返回JSON数组，7条文案：
[{"content": "文案1"}, {"content": "文案2"}, ...]`;

      userPrompt = `上升星座：${params.sign}
7条分别侧重：${ascFocus.join('、')}

请生成7条不重复的上升星座解析文案。`;

    } else if (type === 'aspect') {
      const aspectInfo: Record<string, string> = {
        '合相': '0°，两颗行星能量融合，强烈而集中，是突出的天赋或挑战',
        '六分相': '60°，机会和协调，需要主动把握，是潜在的天赋',
        '四分相': '90°，内在张力和压力，推动成长，是人生的磨刀石',
        '三分相': '120°，天赋和顺畅，自然流动，是天生的优势',
        '对分相': '180°，对立和平衡，需要整合，是人生的课题',
      };
      const aspectFocus = ['相位的核心含义', '在性格中的体现', '在关系中的影响', '在事业中的作用', '成长和转化方向', '如何发挥这个相位的优势', '需要注意的盲点'];

      systemPrompt = `你是一位专业的占星师。请生成相位解读文案。

核心原则：
- 语气：专业深刻，揭示性格底层的动力
- 字数：每条120-150字
- 违规词过滤同上

输出格式：严格返回JSON数组，7条文案：
[{"content": "文案1"}, {"content": "文案2"}, ...]`;

      userPrompt = `相位类型：${params.aspectType}（${aspectInfo[params.aspectType!] || ''}）
7条分别侧重：${aspectFocus.join('、')}

请生成7条不重复的相位解读文案。`;
    }

    try {
      const llmClient = new LLMClient(this.config, customHeaders);
      const result = await llmClient.invoke(
        [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        {
          model: 'doubao-seed-2-0-lite-260215',
          temperature: 0.8,
          thinking: 'disabled'
        }
      );

      let content = result.content || '';
      const jsonMatch = content.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      return { error: 'Failed to parse', raw: content };
    } catch (error) {
      console.error('生成文案失败:', error);
      return { error: String(error) };
    }
  }
}
