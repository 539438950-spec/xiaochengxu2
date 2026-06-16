/**
 * Mercury Retrograde Controller (V2 Module)
 * 
 * 这是水星逆行模块的新版 Controller，采用模块化架构
 * 路由前缀：/v2/mercury-retrograde
 * 
 * 迁移策略：
 * 1. 新功能直接在此模块开发
 * 2. 旧功能逐步迁移，通过 Feature Flag 控制切换
 * 3. 保持 API 接口完全兼容（除了路径前缀 /v2）
 */
import { Controller, Get, Post, Query, Body, Headers } from '@nestjs/common';
import { MercuryRetrogradeService } from './mercury-retrograde.service';
import { HeaderUtils } from 'coze-coding-dev-sdk';
import { 
  saveSubscription, 
  hasSubscribed, 
  getAllSubscriptions, 
  shouldSendReminder, 
  formatDate 
} from '../../mercury-retrograde-subscription';

@Controller('v2/mercury-retrograde')
export class MercuryRetrogradeController {
  constructor(private readonly mercuryRetrogradeService: MercuryRetrogradeService) {}

  /**
   * GET /v2/mercury-retrograde/info
   * 获取水逆阶段信息（兼容旧版 /mercury-retrograde）
   */
  @Get('info')
  getMercuryRetrogradeInfo(
    @Query('date') dateStr?: string,
    @Query('period') period: string = 'daily',
    @Query('scoreRange') scoreRange?: string,
    @Query('category') category?: string,
    @Query('dateSeed') dateSeed: string = '0',
    @Query('rangeStart') rangeStart?: string,
    @Query('rangeEnd') rangeEnd?: string
  ): { status: string; data: any } {
    const info = this.mercuryRetrogradeService.getMercuryRetrogradeInfo(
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

  /**
   * GET /v2/mercury-retrograde/score
   * 获取水逆评分加权（兼容旧版 /mercury-retrograde-score）
   */
  @Get('score')
  getMercuryRetrogradeScore(
    @Query('sign') sign: string,
    @Query('date') date: string,
    @Query('period') period: string = 'daily',
    @Query('birthDate') birthDate?: string,
    @Query('birthTime') birthTime?: string,
    @Query('latitude') latitude?: string,
    @Query('longitude') longitude?: string
  ): { status: string; data: any } {
    const result = this.mercuryRetrogradeService.getMercuryRetrogradeScore(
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

  /**
   * POST /v2/mercury-retrograde/generate-texts
   * 生成水逆文案（兼容旧版 /generate-mercury-retrograde-texts）
   */
  @Post('generate-texts')
  async generateMercuryRetrogradeTexts(
    @Body() body: { 
      phase?: string; 
      period?: string; 
      scoreRange?: string; 
      fortuneType?: string; 
      all?: boolean 
    },
    @Headers() headers?: Record<string, string>
  ): Promise<{ status: string; data: any }> {
    try {
      const customHeaders = HeaderUtils.extractForwardHeaders(headers || {});

      if (body.all) {
        // 批量生成所有文案（后台异步）
        // TODO: 实现批量生成逻辑
        return { 
          status: 'success', 
          data: { message: '批量生成功能待实现' } 
        };
      }

      // 生成指定组合的文案
      if (!body.phase || !body.period || !body.scoreRange || !body.fortuneType) {
        return { 
          status: 'error', 
          data: { message: '缺少参数，需要 phase, period, scoreRange, fortuneType' } 
        };
      }

      // TODO: 实现单组生成逻辑
      return { 
        status: 'success', 
        data: { message: '单组生成功能待实现' } 
      };
    } catch (error) {
      console.error('生成水逆文案失败:', error);
      return { status: 'error', data: { error: String(error) } };
    }
  }

  /**
   * POST /v2/mercury-retrograde/subscribe
   * 订阅水逆提醒（兼容旧版 /mercury-retrograde/subscribe）
   */
  @Post('subscribe')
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

  /**
   * GET /v2/mercury-retrograde/subscription-status
   * 查询订阅状态（兼容旧版 /mercury-retrograde/subscription-status）
   */
  @Get('subscription-status')
  getSubscriptionStatus(
    @Query('openid') openid: string
  ): { status: string; data: { subscribed: boolean } } {
    const subscribed = hasSubscribed(openid);
    return {
      status: 'success',
      data: { subscribed }
    };
  }

  /**
   * GET /v2/mercury-retrograde/check-reminder
   * 检查是否需要发送提醒（兼容旧版 /mercury-retrograde/check-reminder）
   */
  @Get('check-reminder')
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

  /**
   * GET /v2/mercury-retrograde/subscriptions
   * 获取所有订阅（兼容旧版 /mercury-retrograde/subscriptions）
   */
  @Get('subscriptions')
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
