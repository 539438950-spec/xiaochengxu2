/**
 * Horoscope Controller (V2 Module)
 * 
 * 这是 Horoscope 模块的新版 Controller，采用模块化架构
 * 路由前缀：/v2/horoscope
 * 
 * 迁移策略：
 * 1. 新功能直接在此模块开发
 * 2. 旧功能逐步迁移，通过 Feature Flag 控制切换
 * 3. 保持 API 接口完全兼容（除了路径前缀 /v2）
 */
import { Controller, Get, Post, Query, Body, Headers } from '@nestjs/common';
import { HoroscopeService } from './horoscope.service';
import { HeaderUtils } from 'coze-coding-dev-sdk';

@Controller('v2/horoscope')
export class HoroscopeController {
  constructor(private readonly horoscopeService: HoroscopeService) {}

  /**
   * GET /v2/horoscope/hello
   * 健康检查（兼容旧版 /hello）
   */
  @Get('hello')
  getHello(): { status: string; data: string } {
    return {
      status: 'success',
      data: 'Hello from V2 Horoscope Module!'
    };
  }

  /**
   * GET /v2/horoscope/health
   * 健康检查（兼容旧版 /health）
   */
  @Get('health')
  getHealth(): { status: string; data: string } {
    return {
      status: 'success',
      data: new Date().toISOString(),
    };
  }

  /**
   * GET /v2/horoscope/horoscope
   * 生成运势（兼容旧版 /horoscope）
   */
  @Get('horoscope')
  async getHoroscope(
    @Query('sign') sign: string,
    @Query('date') date: string,
    @Query('period') period: string = 'daily',
    @Headers() headers: Record<string, string>
  ): Promise<{ status: string; data: any }> {
    try {
      const customHeaders = HeaderUtils.extractForwardHeaders(headers || {});
      const horoscope = await this.horoscopeService.generateHoroscope(sign, date, period, customHeaders);
      return {
        status: 'success',
        data: horoscope
      };
    } catch (error) {
      console.error('获取运势失败:', error);
      return {
        status: 'error',
        data: null
      };
    }
  }

  /**
   * GET /v2/horoscope/daily-text
   * 获取今日运势文案（兼容旧版 /daily-text）
   */
  @Get('daily-text')
  getDailyText(
    @Query('jupiterSign') jupiterSign: string,
    @Query('saturnSign') saturnSign: string,
    @Query('mercuryRetrograde') mercuryRetrograde: string = 'false',
    @Query('scoreRange') scoreRange: string,
    @Query('fortuneType') fortuneType: string,
    @Query('dayOffset') dayOffset: string = '0'
  ): { status: string; data: string | null } {
    const text = this.horoscopeService.getDailyText(
      jupiterSign, saturnSign, mercuryRetrograde === 'true',
      scoreRange, fortuneType, parseInt(dayOffset) || 0
    );
    return { status: 'success', data: text };
  }

  /**
   * GET /v2/horoscope/daily-texts-batch
   * 批量获取运势文案（兼容旧版 /daily-texts-batch）
   */
  @Get('daily-texts-batch')
  getDailyTextsBatch(
    @Query('jupiterSign') jupiterSign: string,
    @Query('saturnSign') saturnSign: string,
    @Query('mercuryRetrograde') mercuryRetrograde: string = 'false',
    @Query('scoreOverall') scoreOverall: string,
    @Query('scoreLove') scoreLove: string,
    @Query('scoreCareer') scoreCareer: string,
    @Query('scoreWealth') scoreWealth: string,
    @Query('scoreHealth') scoreHealth: string,
    @Query('dayOffset') dayOffset: string = '0',
    @Query('period') period: string = 'daily',
    @Query('dateStr') dateStr?: string
  ): { status: string; data: any } {
    const texts = this.horoscopeService.getDailyTextsBatch(
      jupiterSign, saturnSign, mercuryRetrograde === 'true',
      {
        overall: scoreOverall,
        love: scoreLove,
        career: scoreCareer,
        wealth: scoreWealth,
        health: scoreHealth
      },
      parseInt(dayOffset) || 0,
      period,
      dateStr
    );
    return { status: 'success', data: texts };
  }

  /**
   * GET /v2/horoscope/public-texts-batch
   * 大众版文案查询（兼容旧版 /public-texts-batch）
   */
  @Get('public-texts-batch')
  getPublicTextsBatch(
    @Query('jupiterSign') jupiterSign: string,
    @Query('saturnSign') saturnSign: string,
    @Query('mercuryRetrograde') mercuryRetrograde: string = 'false',
    @Query('scoreOverall') scoreOverall: string,
    @Query('scoreLove') scoreLove: string,
    @Query('scoreCareer') scoreCareer: string,
    @Query('scoreWealth') scoreWealth: string,
    @Query('scoreHealth') scoreHealth: string,
    @Query('dayOffset') dayOffset: string = '0',
    @Query('period') period: string = 'daily',
    @Query('dateStr') dateStr?: string,
    @Query('sign') sign?: string
  ): { status: string; data: any } {
    const texts = this.horoscopeService.getPublicTextsBatch(
      jupiterSign, saturnSign, mercuryRetrograde === 'true',
      {
        overall: scoreOverall,
        love: scoreLove,
        career: scoreCareer,
        wealth: scoreWealth,
        health: scoreHealth
      },
      parseInt(dayOffset) || 0,
      period,
      dateStr,
      sign
    );
    return { status: 'success', data: texts };
  }
}
