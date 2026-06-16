/**
 * Subscription Module (V2 Module)
 * 
 * 这是订阅模块的定义文件
 * 将 Controller 和 Service 组织成独立的模块
 */
import { Module } from '@nestjs/common';
import { SubscriptionController } from './subscription.controller';
import { SubscriptionService } from './subscription.service';

@Module({
  imports: [],
  controllers: [SubscriptionController],
  providers: [SubscriptionService],
  exports: [SubscriptionService],
})
export class SubscriptionModule {}
