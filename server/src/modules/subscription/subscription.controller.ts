/**
 * Subscription Controller (V2 Module)
 * 
 * 这是订阅模块的新版 Controller，采用模块化架构
 * 路由前缀：/v2/subscription
 * 
 * 迁移策略：
 * 1. 新功能直接在此模块开发
 * 2. 旧功能逐步迁移，通过 Feature Flag 控制切换
 * 3. 保持 API 接口完全兼容（除了路径前缀 /v2）
 */
import { Controller, Post, Get, Query, Body } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';

@Controller('v2/subscription')
export class SubscriptionController {
  constructor(private readonly subscriptionService: SubscriptionService) {}

  /**
   * POST /v2/subscription/subscribe
   * 订阅（兼容旧版 /mercury-retrograde/subscribe）
   */
  @Post('subscribe')
  subscribe(
    @Body() body: { openid: string; templateId: string }
  ): { status: string; data: { subscribed: boolean } } {
    try {
      this.subscriptionService.saveSubscription(body.openid, body.templateId);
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
   * GET /v2/subscription/status
   * 查询订阅状态（兼容旧版 /mercury-retrograde/subscription-status）
   */
  @Get('status')
  getSubscriptionStatus(
    @Query('openid') openid: string
  ): { status: string; data: { subscribed: boolean } } {
    const subscribed = this.subscriptionService.hasSubscribed(openid);
    return {
      status: 'success',
      data: { subscribed }
    };
  }

  /**
   * GET /v2/subscription/check-reminder
   * 检查是否需要发送提醒（兼容旧版 /mercury-retrograde/check-reminder）
   */
  @Get('check-reminder')
  checkReminder(
    @Query('date') dateStr?: string
  ): { status: string; data: any } {
    const date = dateStr ? new Date(dateStr) : new Date();
    const reminder = this.subscriptionService.shouldSendReminder(date);
    
    if (reminder.shouldSend && reminder.retrogradeStart && reminder.retrogradeEnd) {
      return {
        status: 'success',
        data: {
          shouldSend: true,
          type: reminder.type,
          retrogradeStart: this.subscriptionService.formatDate(reminder.retrogradeStart),
          retrogradeEnd: this.subscriptionService.formatDate(reminder.retrogradeEnd)
        }
      };
    }
    
    return {
      status: 'success',
      data: { shouldSend: false }
    };
  }

  /**
   * GET /v2/subscription/subscriptions
   * 获取所有订阅（兼容旧版 /mercury-retrograde/subscriptions）
   */
  @Get('subscriptions')
  getAllSubscriptions(): { status: string; data: any[] } {
    const subscriptions = this.subscriptionService.getAllSubscriptions();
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
