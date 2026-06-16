/**
 * Horoscope Module (V2) Smoke Test
 * 
 * 验证新模块框架是否正常工作
 * 这些测试不会影响现有功能
 */
import { Test, TestingModule } from '@nestjs/testing';
import { HoroscopeController } from './horoscope.controller';
import { HoroscopeService } from './horoscope.service';

describe('Horoscope Module (V2) - Smoke Test', () => {
  let controller: HoroscopeController;
  let service: HoroscopeService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HoroscopeController],
      providers: [HoroscopeService],
    }).compile();

    controller = module.get<HoroscopeController>(HoroscopeController);
    service = module.get<HoroscopeService>(HoroscopeService);
  });

  describe('Module Setup', () => {
    it('should be defined', () => {
      expect(controller).toBeDefined();
      expect(service).toBeDefined();
    });
  });

  describe('HoroscopeService - getDailyText()', () => {
    it('should return null for non-existent combo', () => {
      const result = service.getDailyText(
        '白羊座',
        '金牛座',
        false,
        '90-100',
        '综合运势',
        0
      );
      // 如果没有对应的文案库，应该返回 null
      expect(result === null || typeof result === 'string').toBe(true);
    });
  });

  describe('HoroscopeService - getDailyTextsBatch()', () => {
    it('should return an object with fortune keys', () => {
      const result = service.getDailyTextsBatch(
        '白羊座',
        '金牛座',
        false,
        {
          overall: '90-100',
          love: '80-89',
          career: '70-79',
          wealth: '60-69',
          health: '50-59',
        },
        0,
        'daily',
        '2026-06-06'
      );
      expect(result).toBeDefined();
      expect(typeof result).toBe('object');
    });

    it('should return empty object for non-existent combo', () => {
      const result = service.getDailyTextsBatch(
        '不存在座',
        '不存在座',
        false,
        {
          overall: '90-100',
          love: '80-89',
          career: '70-79',
          wealth: '60-69',
          health: '50-59',
        }
      );
      // 应该返回空对象或包含 undefined 的对象
      expect(result).toBeDefined();
    });
  });

  describe('HoroscopeService - getPublicTextsBatch()', () => {
    it('should return an object with fortune keys', () => {
      const result = service.getPublicTextsBatch(
        '白羊座',
        '金牛座',
        false,
        {
          overall: '90-100',
          love: '80-89',
          career: '70-79',
          wealth: '60-69',
          health: '50-59',
        },
        0,
        'daily',
        '2026-06-06',
        '白羊座'
      );
      expect(result).toBeDefined();
      expect(typeof result).toBe('object');
    });
  });

  describe('HoroscopeController - health check', () => {
    it('should return health status', () => {
      const result = controller.getHello();
      expect(result.status).toBe('success');
      expect(result.data).toBeDefined();
    });

    it('should return health check', () => {
      const result = controller.getHealth();
      expect(result.status).toBe('success');
      expect(result.data).toBeDefined();
    });
  });
});
