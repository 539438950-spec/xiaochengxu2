/**
 * Subscription Service (V2 Module)
 * 
 * 这是订阅模块的新版 Service，采用模块化架构
 * 当前版本：仅搭建模块框架，业务逻辑逐步从 app.service.ts 迁移过来
 * 
 * 迁移策略：
 * 1. 新功能直接在此模块开发
 * 2. 旧功能逐步迁移，通过 Feature Flag 控制切换
 * 3. 保持 API 接口完全兼容
 * 
 * 路由前缀：/v2/subscription
 */
import { Injectable } from '@nestjs/common';
import { 
  saveSubscription, 
  hasSubscribed, 
  getAllSubscriptions, 
  shouldSendReminder, 
  formatDate 
} from '../../mercury-retrograde-subscription';

@Injectable()
export class SubscriptionService {
  
  /**
   * 保存订阅
   */
  saveSubscription(openid: string, templateId: string): void {
    saveSubscription(openid, templateId);
  }

  /**
   * 查询订阅状态
   */
  hasSubscribed(openid: string): boolean {
    return hasSubscribed(openid);
  }

  /**
   * 获取所有订阅
   */
  getAllSubscriptions(): Array<{ openid: string; subscribedAt: Date; templateId: string }> {
    return getAllSubscriptions();
  }

  /**
   * 检查是否需要发送提醒
   */
  shouldSendReminder(date: Date): { shouldSend: boolean; type?: string; retrogradeStart?: Date; retrogradeEnd?: Date } {
    return shouldSendReminder(date);
  }

  /**
   * 格式化日期
   */
  formatDate(date: Date): string {
    return formatDate(date);
  }
}
