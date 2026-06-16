import { Controller, Get, Post, Query, Body, Headers } from '@nestjs/common';
import { AppService } from '@/app.service';
import { HeaderUtils } from 'coze-coding-dev-sdk';
import { saveSubscription, hasSubscribed, getAllSubscriptions, shouldSendReminder, formatDate } from './mercury-retrograde-subscription';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get('hello')
  getHello(): { status: string; data: string } {
    return {
      status: 'success',
      data: this.appService.getHello()
    };
  }

  @Get('health')
  getHealth(): { status: string; data: string } {
    return {
      status: 'success',
      data: new Date().toISOString(),
    };
  }

  @Get('horoscope')
  async getHoroscope(
    @Query('sign') sign: string,
    @Query('date') date: string,
    @Query('period') period: string = 'daily',
    @Headers() headers: Record<string, string>
  ): Promise<{ status: string; data: any }> {
    try {
      const customHeaders = HeaderUtils.extractForwardHeaders(headers || {});
      const horoscope = await this.appService.generateHoroscope(sign, date, period, customHeaders);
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

  @Get('generate-texts')
  async generateTexts(
    @Query('type') type: string,
    @Query('jupiterSign') jupiterSign?: string,
    @Query('saturnSign') saturnSign?: string,
    @Query('mercuryRetrograde') mercuryRetrograde?: string,
    @Query('scoreRange') scoreRange?: string,
    @Query('fortuneType') fortuneType?: string,
    @Query('sign') sign?: string,
    @Query('dimension') dimension?: string,
    @Query('aspectType') aspectType?: string,
    @Headers() headers?: Record<string, string>
  ): Promise<{ status: string; data: any }> {
    try {
      const customHeaders = HeaderUtils.extractForwardHeaders(headers ?? {});
      const result = await this.appService.generateTextLibrary({
        type: type as any,
        jupiterSign,
        saturnSign,
        mercuryRetrograde: mercuryRetrograde === 'true',
        scoreRange,
        fortuneType,
        sign,
        dimension,
        aspectType,
      }, customHeaders);
      return { status: 'success', data: result };
    } catch (error) {
      console.error('生成文案失败:', error);
      return { status: 'error', data: { error: String(error) } };
    }
  }

  @Get('daily-text')
  getDailyText(
    @Query('jupiterSign') jupiterSign: string,
    @Query('saturnSign') saturnSign: string,
    @Query('mercuryRetrograde') mercuryRetrograde: string = 'false',
    @Query('scoreRange') scoreRange: string,
    @Query('fortuneType') fortuneType: string,
    @Query('dayOffset') dayOffset: string = '0'
  ): { status: string; data: string | null } {
    const text = this.appService.getDailyText(
      jupiterSign, saturnSign, mercuryRetrograde === 'true',
      scoreRange, fortuneType, parseInt(dayOffset) || 0
    );
    return { status: 'success', data: text };
  }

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
    const texts = this.appService.getDailyTextsBatch(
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
    const texts = this.appService.getPublicDailyTextsBatch(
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

  @Get('assembled-public-texts')
  getAssembledPublicTexts(
    @Query('sign') sign: string,
    @Query('jupiterSign') jupiterSign: string,
    @Query('saturnSign') saturnSign: string,
    @Query('mercuryRetrograde') mercuryRetrograde: string = 'false',
    @Query('scoreOverall') scoreOverall: string,
    @Query('scoreLove') scoreLove: string,
    @Query('scoreCareer') scoreCareer: string,
    @Query('scoreWealth') scoreWealth: string,
    @Query('scoreHealth') scoreHealth: string,
    @Query('dateStr') dateStr?: string,
    @Query('period') period: string = 'daily',
    @Query('venusSign') venusSign?: string
  ): { status: string; data: any } {
    const texts = this.appService.getAssembledPublicTexts(
      sign,
      jupiterSign, saturnSign, mercuryRetrograde === 'true',
      {
        overall: scoreOverall,
        love: scoreLove,
        career: scoreCareer,
        wealth: scoreWealth,
        health: scoreHealth
      },
      dateStr,
      period,
      venusSign ? [{ planet: '金星', longitude: 0 }] : undefined
    );
    return { status: 'success', data: texts };
  }

  @Get('assembled-personal-texts')
  getAssembledPersonalTexts(
    @Query('sign') sign: string,
    @Query('jupiterSign') jupiterSign: string,
    @Query('saturnSign') saturnSign: string,
    @Query('mercuryRetrograde') mercuryRetrograde: string = 'false',
    @Query('scoreOverall') scoreOverall: string,
    @Query('scoreLove') scoreLove: string,
    @Query('scoreCareer') scoreCareer: string,
    @Query('scoreWealth') scoreWealth: string,
    @Query('scoreHealth') scoreHealth: string,
    @Query('natalInfluence') natalInfluence: string = '中性',
    @Query('dateStr') dateStr?: string,
    @Query('period') period: string = 'daily',
    @Query('venusSign') venusSign?: string
  ): { status: string; data: any } {
    const validInfluence = ['有利', '中性', '不利'].includes(natalInfluence) ? natalInfluence as any : '中性';
    const texts = this.appService.getAssembledPersonalTexts(
      sign,
      jupiterSign, saturnSign, mercuryRetrograde === 'true',
      {
        overall: scoreOverall,
        love: scoreLove,
        career: scoreCareer,
        wealth: scoreWealth,
        health: scoreHealth
      },
      validInfluence,
      dateStr,
      period,
      venusSign ? [{ planet: '金星', longitude: 0 }] : undefined
    );
    return { status: 'success', data: texts };
  }

  @Get('mercury-retrograde')
  getMercuryRetrogradeInfo(
    @Query('date') dateStr?: string,
    @Query('period') period: string = 'daily',
    @Query('scoreRange') scoreRange?: string,
    @Query('category') category?: string,
    @Query('dateSeed') dateSeed: string = '0',
    @Query('rangeStart') rangeStart?: string,
    @Query('rangeEnd') rangeEnd?: string
  ): { status: string; data: any } {
    const info = this.appService.getMercuryRetrogradeInfo(
      dateStr, 
      period as any, 
      scoreRange, 
      category,
      parseInt(dateSeed) || 0,
      rangeStart,
      rangeEnd
    );
    return { status: 'success', data: info };
  }

  @Get('mercury-retrograde-score')
  getMercuryRetrogradeScore(
    @Query('sign') sign: string,
    @Query('date') date: string,
    @Query('period') period: string = 'daily',
    @Query('birthDate') birthDate?: string,
    @Query('birthTime') birthTime?: string,
    @Query('latitude') latitude?: string,
    @Query('longitude') longitude?: string
  ): { status: string; data: any } {
    const result = this.appService.getMercuryRetrogradeScore(
      sign,
      date,
      period as any,
      birthDate,
      birthTime,
      latitude ? parseFloat(latitude) : undefined,
      longitude ? parseFloat(longitude) : undefined
    );
    return { status: 'success', data: result };
  }

  @Post('generate-mercury-retrograde-texts')
  async generateMercuryRetrogradeTexts(
    @Body() body: { phase?: string; period?: string; scoreRange?: string; fortuneType?: string; all?: boolean },
    @Headers() headers?: Record<string, string>
  ): Promise<{ status: string; data: any }> {
    try {
      const customHeaders = HeaderUtils.extractForwardHeaders(headers || {});

      if (body.all) {
        // 批量生成所有文案（后台异步）
        const result = await this.appService.generateAllMercuryRetrogradeTexts(customHeaders);
        return { status: 'success', data: result };
      }

      // 生成指定组合的文案
      if (!body.phase || !body.period || !body.scoreRange || !body.fortuneType) {
        return { 
          status: 'error', 
          data: { message: '缺少参数，需要 phase, period, scoreRange, fortuneType' } 
        };
      }

      const result = await this.appService.generateMercuryRetrogradeTexts(
        body.phase,
        body.period as any,
        body.scoreRange,
        body.fortuneType,
        customHeaders
      );
      return { status: 'success', data: result };
    } catch (error) {
      console.error('生成水逆文案失败:', error);
      return { status: 'error', data: { error: String(error) } };
    }
  }

  @Post('mercury-retrograde/subscribe')
  subscribeMercuryRetrograde(
    @Body() body: { openid: string; templateId: string }
  ): { status: string; data: { subscribed: boolean } } {
    try {
      saveSubscription(body.openid, body.templateId);
      return {
        status: 'success',
        data: { subscribed: true }
      };
    } catch (error) {
      console.error('保存订阅失败:', error);
      return {
        status: 'error',
        data: { subscribed: false }
      };
    }
  }

  @Get('mercury-retrograde/subscription-status')
  getSubscriptionStatus(
    @Query('openid') openid: string
  ): { status: string; data: { subscribed: boolean } } {
    const subscribed = hasSubscribed(openid);
    return {
      status: 'success',
      data: { subscribed }
    };
  }

  @Get('mercury-retrograde/check-reminder')
  checkReminder(
    @Query('date') dateStr?: string
  ): { status: string; data: any } {
    const date = dateStr ? new Date(dateStr) : new Date();
    const reminder = shouldSendReminder(date);
    
    if (reminder.shouldSend && reminder.retrogradeStart && reminder.retrogradeEnd) {
      return {
        status: 'success',
        data: {
          shouldSend: true,
          type: reminder.type,
          retrogradeStart: formatDate(reminder.retrogradeStart),
          retrogradeEnd: formatDate(reminder.retrogradeEnd)
        }
      };
    }
    
    return {
      status: 'success',
      data: { shouldSend: false }
    };
  }

  @Get('mercury-retrograde/subscriptions')
  getAllSubscriptionsEndpoint(): { status: string; data: any[] } {
    const subscriptions = getAllSubscriptions();
    return {
      status: 'success',
      data: subscriptions.map(s => ({
        openid: s.openid,
        subscribedAt: s.subscribedAt.toISOString(),
        templateId: s.templateId
      }))
    };
  }
}
