/**
 * Horoscope Module (V2 Module)
 * 
 * 这是 Horoscope 模块的定义文件
 * 将 Controller 和 Service 组织成独立的模块
 * 
 * 导入方式：
 * 在 app.module.ts 中：
 * ```typescript
 * import { HoroscopeModule } from './modules/horoscope/horoscope.module';
 * 
 * @Module({
 *   imports: [HoroscopeModule],
 *   controllers: [AppController],
 *   providers: [AppService],
 * })
 * export class AppModule {}
 * ```
 */
import { Module } from '@nestjs/common';
import { HoroscopeController } from './horoscope.controller';
import { HoroscopeService } from './horoscope.service';

@Module({
  imports: [],
  controllers: [HoroscopeController],
  providers: [HoroscopeService],
  exports: [HoroscopeService],
})
export class HoroscopeModule {}
