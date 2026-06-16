/**
 * Mercury Retrograde Module (V2 Module)
 * 
 * 这是水星逆行模块的定义文件
 * 将 Controller 和 Service 组织成独立的模块
 */
import { Module } from '@nestjs/common';
import { MercuryRetrogradeController } from './mercury-retrograde.controller';
import { MercuryRetrogradeService } from './mercury-retrograde.service';

@Module({
  imports: [],
  controllers: [MercuryRetrogradeController],
  providers: [MercuryRetrogradeService],
  exports: [MercuryRetrogradeService],
})
export class MercuryRetrogradeModule {}
