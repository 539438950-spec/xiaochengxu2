import { Module } from '@nestjs/common';
import { AppController } from '@/app.controller';
import { AppService } from '@/app.service';

// V2 模块导入（向后兼容：不影响现有功能）
// 通过 Feature Flag 控制是否加载新模块
import { FeatureFlags, FeatureFlag } from '../src/utils/feature-flags';

// 条件导入 V2 模块
let HoroscopeModule: any;
let MercuryRetrogradeModule: any;
let SubscriptionModule: any;

try {
  if (FeatureFlags.isEnabled(FeatureFlag.NEW_HOROSCOPE_MODULE)) {
    // 动态导入新模块（如果 Feature Flag 启用）
    HoroscopeModule = require('./modules/horoscope/horoscope.module').HoroscopeModule;
    console.log('[AppModule] HoroscopeModule loaded');
  }
} catch (e) {
  console.warn('[AppModule] Failed to load HoroscopeModule:', e);
}

try {
  if (FeatureFlags.isEnabled(FeatureFlag.NEW_MERCURY_RETROGRADE_MODULE)) {
    MercuryRetrogradeModule = require('./modules/mercury-retrograde/mercury-retrograde.module').MercuryRetrogradeModule;
    console.log('[AppModule] MercuryRetrogradeModule loaded');
  }
} catch (e) {
  console.warn('[AppModule] Failed to load MercuryRetrogradeModule:', e);
}

try {
  if (FeatureFlags.isEnabled(FeatureFlag.NEW_USER_MODULE)) {
    SubscriptionModule = require('./modules/subscription/subscription.module').SubscriptionModule;
    console.log('[AppModule] SubscriptionModule loaded');
  }
} catch (e) {
  console.warn('[AppModule] Failed to load SubscriptionModule:', e);
}

@Module({
  imports: [
    ...(HoroscopeModule ? [HoroscopeModule] : []),
    ...(MercuryRetrogradeModule ? [MercuryRetrogradeModule] : []),
    ...(SubscriptionModule ? [SubscriptionModule] : []),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
