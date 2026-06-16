/**
 * Mercury Retrograde Service (V2 Module)
 * 
 * 这是水星逆行模块的新版 Service，采用模块化架构
 * 当前版本：仅搭建模块框架，业务逻辑逐步从 app.service.ts 迁移过来
 * 
 * 迁移策略：
 * 1. 新功能直接在此模块开发
 * 2. 旧功能逐步迁移，通过 Feature Flag 控制切换
 * 3. 保持 API 接口完全兼容
 * 
 * 路由前缀：/v2/mercury-retrograde
 */
import { Injectable } from '@nestjs/common';
import { 
  getMercuryRetrogradeInfo, 
  getMercuryRetrogradePhase, 
  getMercuryRetrogradePhaseName, 
  getMercuryRetrogradePhaseColor, 
  getMercuryRetrogradePhaseIcon, 
  getMercuryRetrogradeRangesInRange 
} from '../../mercury-retrograde-calc';
import { 
  getMercuryRetrogradeText as getMercuryRetrogradeTextV1 
} from '../../mercury-retrograde-texts';
import { 
  getMercuryRetrogradeText as getMercuryRetrogradeTextV2, 
  getAllMercuryRetrogradeKeys, 
  generatedMercuryRetrogradeDailyTexts, 
  generatedMercuryRetrogradeWeeklyTexts, 
  generatedMercuryRetrogradeMonthlyTexts 
} from '../../mercury-retrograde-texts-v2';

@Injectable()
export class MercuryRetrogradeService {
  
  /**
   * 获取水逆阶段信息和文案
   * V2 版本：支持阶段+分数段+运势类型+周期
   */
  getMercuryRetrogradeInfo(
    dateStr?: string, 
    period: 'daily' | 'weekly' | 'monthly' = 'daily', 
    scoreRange?: string, 
    category?: string, 
    dateSeed: number = 0, 
    rangeStartStr?: string, 
    rangeEndStr?: string
  ): any {
    const date = dateStr ? new Date(dateStr.replace(/-/g, '/')) : new Date();

    // 使用查表法获取水逆阶段信息（日运用单日判断）
    const mrInfo = getMercuryRetrogradeInfo(date);

    if (!mrInfo || !mrInfo.phase) {
      // 即使非水逆，周/月运也需要检查范围内是否有水逆
      if ((period === 'weekly' || period === 'monthly') && rangeStartStr && rangeEndStr) {
        const rangeStart = new Date(rangeStartStr.replace(/-/g, '/'));
        const rangeEnd = new Date(rangeEndStr.replace(/-/g, '/'));
        const retrogradeRanges = getMercuryRetrogradeRangesInRange(rangeStart, rangeEnd);
        
        if (retrogradeRanges.length > 0) {
          // 范围内有水逆，需要返回水逆信息
          const dominantPhase = retrogradeRanges.reduce((best, cur) => 
            cur.phase > best.phase ? cur : best, retrogradeRanges[0]);
          
          const fortuneTypes = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];
          const texts: Record<string, string | null> = {};
          for (const ft of fortuneTypes) {
            texts[ft] = getMercuryRetrogradeTextV2(dominantPhase.phase, period, scoreRange || '60-69', ft, dateSeed);
          }
          const text = getMercuryRetrogradeTextV2(dominantPhase.phase, period, scoreRange || '60-69', category || '综合运势', dateSeed);

          const retrogradeDisplayRanges = retrogradeRanges.map(r => ({
            phase: r.phase,
            phaseName: r.phaseName,
            phaseColor: r.phaseColor,
            dateRange: `${r.startDate} ~ ${r.endDate}`,
          }));

          return {
            phase: dominantPhase.phase,
            phaseName: dominantPhase.phaseName,
            phaseColor: dominantPhase.phaseColor,
            phaseIcon: getMercuryRetrogradePhaseIcon(dominantPhase.phase),
            isInRetrograde: true,
            isRangeMode: true,
            text,
            texts,
            affectedAreas: ['综合运势', '事业运势', '财运运势'],
            unaffectedAreas: ['爱情运势', '健康运势'],
            retrogradeRanges: retrogradeDisplayRanges,
          };
        }
      }
      return {
        phase: 0,
        phaseName: '',
        phaseColor: '',
        phaseIcon: '',
        isInRetrograde: false,
        isRangeMode: false,
        text: null,
        texts: null,
        affectedAreas: ['事业运势', '财运运势'],
        unaffectedAreas: ['爱情运势', '健康运势'],
        retrogradeRanges: [],
      };
    }

    // 日运模式：返回单日水逆阶段信息
    if (period === 'daily') {
      const fortuneTypes = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];
      const texts: Record<string, string | null> = {};
      for (const ft of fortuneTypes) {
        texts[ft] = getMercuryRetrogradeTextV2(mrInfo.phase, period, scoreRange || '60-69', ft, dateSeed);
      }
      const text = getMercuryRetrogradeTextV2(mrInfo.phase, period, scoreRange || '60-69', category || '综合运势', dateSeed);

      return {
        phase: mrInfo.phase,
        phaseName: mrInfo.phaseName,
        phaseColor: mrInfo.phaseColor,
        phaseIcon: mrInfo.phaseIcon,
        isInRetrograde: true,
        isRangeMode: false,
        text,
        texts,
        affectedAreas: mrInfo.affectedAreas,
        unaffectedAreas: mrInfo.unaffectedAreas,
        retrogradeRanges: [],
      };
    }

    // 周/月运模式：返回水逆时间范围
    if ((period === 'weekly' || period === 'monthly') && rangeStartStr && rangeEndStr) {
      const rangeStart = new Date(rangeStartStr.replace(/-/g, '/'));
      const rangeEnd = new Date(rangeEndStr.replace(/-/g, '/'));
      const retrogradeRanges = getMercuryRetrogradeRangesInRange(rangeStart, rangeEnd);

      const fortuneTypes = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];
      const texts: Record<string, string | null> = {};
      for (const ft of fortuneTypes) {
        texts[ft] = getMercuryRetrogradeTextV2(mrInfo.phase, period, scoreRange || '60-69', ft, dateSeed);
      }
      const text = getMercuryRetrogradeTextV2(mrInfo.phase, period, scoreRange || '60-69', category || '综合运势', dateSeed);

      const retrogradeDisplayRanges = retrogradeRanges.map(r => ({
        phase: r.phase,
        phaseName: r.phaseName,
        phaseColor: r.phaseColor,
        dateRange: `${r.startDate} ~ ${r.endDate}`,
      }));

      return {
        phase: mrInfo.phase,
        phaseName: mrInfo.phaseName,
        phaseColor: mrInfo.phaseColor,
        phaseIcon: mrInfo.phaseIcon,
        isInRetrograde: true,
        isRangeMode: true,
        text,
        texts,
        affectedAreas: mrInfo.affectedAreas,
        unaffectedAreas: mrInfo.unaffectedAreas,
        retrogradeRanges: retrogradeDisplayRanges,
      };
    }

    // 周/月运但没有传范围，降级为日运模式
    const fortuneTypes = ['综合运势', '爱情运势', '事业运势', '财运运势', '健康运势'];
    const texts: Record<string, string | null> = {};
    for (const ft of fortuneTypes) {
      texts[ft] = getMercuryRetrogradeTextV2(mrInfo.phase, period, scoreRange || '60-69', ft, dateSeed);
    }
    const text = getMercuryRetrogradeTextV2(mrInfo.phase, period, scoreRange || '60-69', category || '综合运势', dateSeed);

    return {
      phase: mrInfo.phase,
      phaseName: mrInfo.phaseName,
      phaseColor: mrInfo.phaseColor,
      phaseIcon: mrInfo.phaseIcon,
      isInRetrograde: true,
      isRangeMode: false,
      text,
      texts,
      affectedAreas: mrInfo.affectedAreas,
      unaffectedAreas: mrInfo.unaffectedAreas,
      retrogradeRanges: [],
    };
  }

  /**
   * 水逆评分加权计算
   */
  getMercuryRetrogradeScore(
    sign: string,
    dateStr: string,
    period: 'daily' | 'weekly' | 'monthly' = 'daily',
    birthDate?: string,
    birthTime?: string,
    latitude?: number,
    longitude?: number
  ): any {
    const date = new Date(dateStr.replace(/-/g, '/'));
    const phase = getMercuryRetrogradePhase(date);

    if (phase === 0) {
      return {
        phase: 0,
        isInRetrograde: false,
        weights: { overall: 1.0, love: 1.0, career: 1.0, wealth: 1.0, health: 1.0 },
      };
    }

    // 基础加权（行运水星星座 × 用户太阳星座 × 运势类型）
    const baseWeights: Record<string, number> = {
      overall: 1.0,
      love: 1.0,
      career: 1.0,
      wealth: 1.0,
      health: 1.0,
    };

    // 阶段基础加权
    const phaseMultiplier = phase === 2 ? 1.15 : 1.05; // 正式期影响更大

    // 事业和财运受水逆影响更大
    baseWeights.career = phaseMultiplier;
    baseWeights.wealth = phaseMultiplier;

    // 有完整出生信息时，基于本命盘精细化加权
    const hasFullBirthInfo = birthDate && birthTime && latitude !== undefined && longitude !== undefined;

    if (hasFullBirthInfo) {
      // TODO: 基于本命盘的高级加权规则（本命水星逆行、行运水星与本命星体相位、水星能量强判断）
      // 当前使用基础规则，后续迭代补充
    }

    // 限制权重范围 [0.7, 1.2]
    const clampedWeights: Record<string, number> = {};
    for (const [key, value] of Object.entries(baseWeights)) {
      clampedWeights[key] = Math.max(0.7, Math.min(1.2, value));
    }

    return {
      phase,
      phaseName: getMercuryRetrogradePhaseName(phase),
      phaseColor: getMercuryRetrogradePhaseColor(phase),
      phaseIcon: getMercuryRetrogradePhaseIcon(phase),
      isInRetrograde: true,
      weights: clampedWeights,
      hasFullBirthInfo,
    };
  }

  /**
   * 异步生成水逆文案（后台生成，不阻塞）
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  async generateMercuryRetrogradeTexts(
    phase: string,
    period: 'daily' | 'weekly' | 'monthly',
    scoreRange: string,
    fortuneType: string,
    headers?: Record<string, string>
  ): Promise<{ status: string; generated: number; message: string }> {
    const keys = getAllMercuryRetrogradeKeys();

    // 验证参数
    if (!keys.phases.includes(phase)) {
      return { status: 'error', generated: 0, message: `无效的阶段: ${phase}` };
    }
    if (!keys.scoreRanges.includes(scoreRange)) {
      return { status: 'error', generated: 0, message: `无效的分数段: ${scoreRange}` };
    }
    if (!keys.fortuneTypes.includes(fortuneType)) {
      return { status: 'error', generated: 0, message: `无效的运势类型: ${fortuneType}` };
    }

    const subKey = `${scoreRange}_${fortuneType}`;
    const count = period === 'daily' ? 7 : 1;

    // 生成提示词
    const phaseLabel = phase === '1' ? '前阴影期' : phase === '2' ? '正式逆行期' : '后阴影期';
    const periodLabel = period === 'daily' ? '日运势' : period === 'weekly' ? '周运势' : '月运势';

    const prompt = `你是一位专业的占星文案师，擅长写作细腻、有共鸣感的运势文案。

当前场景：水逆${phaseLabel}，${periodLabel}，${fortuneType}，评分${scoreRange}分

文案要求：
1. 开头必须标注【水逆${phaseLabel}】
2. 内容要贴合${fortuneType}，并且紧扣水逆${phaseLabel}的特点
3. 语气要温暖、专业，不要制造恐慌，而是给出实用建议
4. 文案长度：150-250字
5. 需要包含1-2个具体的、可操作的建议

水逆各阶段特点参考：
- 前阴影期：影响逐渐显现，适合做准备，问题还没大规模爆发
- 正式期：影响最强，问题集中爆发，不适合推进新事
- 后阴影期：影响逐渐减弱，适合收尾和总结

请生成${count}条不同的文案${period === 'daily' ? '，用于7天轮转，每条角度不同（能量状态/机会/挑战/行动建议/心态调整/人际沟通/内在觉察）' : ''}。

请用JSON数组格式返回，每个元素是一条文案字符串。只返回JSON数组，不要返回其他内容。`;

    try {
      const llmClient = new LLMClient(this.config, headers);
      const result = await llmClient.invoke(
        [{ role: 'user', content: prompt }],
        {
          model: 'doubao-seed-2-0-lite-260215',
          temperature: 0.8,
          thinking: 'disabled'
        }
      );

      const content = result?.content || '';

      // 解析JSON数组
      let texts: string[] = [];
      try {
        const jsonMatch = content.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
          texts = JSON.parse(jsonMatch[0]);
        }
      } catch (e) {
        console.error('解析LLM返回的文案JSON失败:', e);
      }

      if (texts.length === 0) {
        return { status: 'error', generated: 0, message: 'LLM未返回有效文案' };
      }

      // 将生成的文案写入内存中的文案库
      const library = period === 'daily'
        ? generatedMercuryRetrogradeDailyTexts
        : period === 'weekly'
        ? generatedMercuryRetrogradeWeeklyTexts
        : generatedMercuryRetrogradeMonthlyTexts;

      if (!library[phase]) {
        library[phase] = {};
      }
      library[phase][subKey] = texts;

      console.log(`[水逆文案生成] 阶段${phase} ${period} ${subKey} 生成${texts.length}条文案`);

      return { status: 'success', generated: texts.length, message: `成功生成${texts.length}条文案` };
    } catch (error) {
      console.error('生成水逆文案失败:', error);
      return { status: 'error', generated: 0, message: String(error) };
    }
  }

  /**
   * 批量异步生成所有水逆文案（后台任务）
   * V2 版本：保持与 app.service.ts 完全相同的逻辑
   */
  async generateAllMercuryRetrogradeTexts(
    headers?: Record<string, string>
  ): Promise<{ status: string; total: number; message: string }> {
    const keys = getAllMercuryRetrogradeKeys();
    let total = 0;

    // 异步在后台逐个生成，不阻塞当前请求
    const generateTask = async () => {
      for (const phase of keys.phases) {
        for (const period of keys.periods) {
          for (const scoreRange of keys.scoreRanges) {
            for (const fortuneType of keys.fortuneTypes) {
              try {
                const result = await this.generateMercuryRetrogradeTexts(
                  phase, period, scoreRange, fortuneType, headers
                );
                if (result.status === 'success') {
                  total++;
                  console.log(`[水逆文案批量生成] 进度: ${total}, ${phase}/${period}/${scoreRange}/${fortuneType}`);
                }
                // 每次生成间隔1秒，避免API限流
                await new Promise(r => setTimeout(r, 1000));
              } catch (e) {
                console.error(`[水逆文案批量生成] 失败: ${phase}/${period}/${scoreRange}/${fortuneType}`, e);
              }
            }
          }
        }
      }
      console.log(`[水逆文案批量生成] 完成，共生成${total}组文案`);
    };

    // 不等待，后台执行
    generateTask();

    const totalCombinations = keys.phases.length * keys.periods.length * keys.scoreRanges.length * keys.fortuneTypes.length;
    return {
      status: 'started',
      total: totalCombinations,
      message: `后台生成任务已启动，共${totalCombinations}组文案待生成`
    };
  }
}
