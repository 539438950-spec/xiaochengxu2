// @ts-nocheck
// 星座运势小程序 - 常量数据模块
// 逐行移植自原始 constants.js，不做任何逻辑修改

export const ZODIAC_SIGNS = [
  { name: '白羊座', nameEn: 'Aries', symbol: '♈', dateRange: '3.21 - 4.19', element: 'fire', quality: 'cardinal', ruler: '火星', luckyColor: '红色', luckyNumber: 9, luckyDay: '星期二', traits: ['热情', '勇敢', '积极', '冲动'], compatibility: ['狮子座', '射手座', '双子座', '水瓶座'], cartoon: '🐐', elementColor: '#FF6B6B', elementName: '火象', qualityName: '本位' },
  { name: '金牛座', nameEn: 'Taurus', symbol: '♉', dateRange: '4.20 - 5.20', element: 'earth', quality: 'fixed', ruler: '金星', luckyColor: '绿色', luckyNumber: 6, luckyDay: '星期五', traits: ['稳重', '耐心', '务实', '忠诚'], compatibility: ['处女座', '摩羯座', '巨蟹座', '双鱼座'], cartoon: '🐂', elementColor: '#27ae60', elementName: '土象', qualityName: '固定' },
  { name: '双子座', nameEn: 'Gemini', symbol: '♊', dateRange: '5.21 - 6.21', element: 'air', quality: 'mutable', ruler: '水星', luckyColor: '黄色', luckyNumber: 5, luckyDay: '星期三', traits: ['聪明', '善变', '好奇', '社交'], compatibility: ['天秤座', '水瓶座', '白羊座', '狮子座'], cartoon: '👯', elementColor: '#f1c40f', elementName: '风象', qualityName: '变动' },
  { name: '巨蟹座', nameEn: 'Cancer', symbol: '♋', dateRange: '6.22 - 7.22', element: 'water', quality: 'cardinal', ruler: '月亮', luckyColor: '白色', luckyNumber: 2, luckyDay: '星期一', traits: ['温柔', '敏感', '保护欲', '家庭'], compatibility: ['天蝎座', '双鱼座', '金牛座', '处女座'], cartoon: '🦀', elementColor: '#3498db', elementName: '水象', qualityName: '本位' },
  { name: '狮子座', nameEn: 'Leo', symbol: '♌', dateRange: '7.23 - 8.22', element: 'fire', quality: 'fixed', ruler: '太阳', luckyColor: '金色', luckyNumber: 1, luckyDay: '星期日', traits: ['自信', '领导力', '慷慨', '热情'], compatibility: ['白羊座', '射手座', '双子座', '天秤座'], cartoon: '🦁', elementColor: '#FF6B6B', elementName: '火象', qualityName: '固定' },
  { name: '处女座', nameEn: 'Virgo', symbol: '♍', dateRange: '8.23 - 9.22', element: 'earth', quality: 'mutable', ruler: '水星', luckyColor: '灰色', luckyNumber: 7, luckyDay: '星期三', traits: ['细致', '分析', '完美主义', '服务'], compatibility: ['金牛座', '摩羯座', '巨蟹座', '天蝎座'], cartoon: '👩‍🌾', elementColor: '#27ae60', elementName: '土象', qualityName: '变动' },
  { name: '天秤座', nameEn: 'Libra', symbol: '♎', dateRange: '9.23 - 10.23', element: 'air', quality: 'cardinal', ruler: '金星', luckyColor: '粉色', luckyNumber: 3, luckyDay: '星期五', traits: ['平衡', '和谐', '公正', '优雅'], compatibility: ['双子座', '水瓶座', '狮子座', '射手座'], cartoon: '⚖️', elementColor: '#f1c40f', elementName: '风象', qualityName: '本位' },
  { name: '天蝎座', nameEn: 'Scorpio', symbol: '♏', dateRange: '10.24 - 11.22', element: 'water', quality: 'fixed', ruler: '冥王星', luckyColor: '深红', luckyNumber: 8, luckyDay: '星期二', traits: ['深沉', '直觉', '坚定', '神秘'], compatibility: ['巨蟹座', '双鱼座', '金牛座', '处女座'], cartoon: '🦂', elementColor: '#3498db', elementName: '水象', qualityName: '固定' },
  { name: '射手座', nameEn: 'Sagittarius', symbol: '♐', dateRange: '11.23 - 12.21', element: 'fire', quality: 'mutable', ruler: '木星', luckyColor: '紫色', luckyNumber: 4, luckyDay: '星期四', traits: ['自由', '乐观', '冒险', '哲学'], compatibility: ['白羊座', '狮子座', '天秤座', '水瓶座'], cartoon: '🏹', elementColor: '#FF6B6B', elementName: '火象', qualityName: '变动' },
  { name: '摩羯座', nameEn: 'Capricorn', symbol: '♑', dateRange: '12.22 - 1.19', element: 'earth', quality: 'cardinal', ruler: '土星', luckyColor: '深蓝', luckyNumber: 10, luckyDay: '星期六', traits: ['坚韧', '野心', '纪律', '实际'], compatibility: ['金牛座', '处女座', '巨蟹座', '双鱼座'], cartoon: '🐐', elementColor: '#27ae60', elementName: '土象', qualityName: '本位' },
  { name: '水瓶座', nameEn: 'Aquarius', symbol: '♒', dateRange: '1.20 - 2.18', element: 'air', quality: 'fixed', ruler: '天王星', luckyColor: '蓝色', luckyNumber: 11, luckyDay: '星期六', traits: ['创新', '独立', '博爱', '理性'], compatibility: ['双子座', '天秤座', '白羊座', '射手座'], cartoon: '🧪', elementColor: '#f1c40f', elementName: '风象', qualityName: '固定' },
  { name: '双鱼座', nameEn: 'Pisces', symbol: '♓', dateRange: '2.19 - 3.20', element: 'water', quality: 'mutable', ruler: '海王星', luckyColor: '海蓝', luckyNumber: 12, luckyDay: '星期四', traits: ['梦幻', '同情', '艺术', '敏感'], compatibility: ['巨蟹座', '天蝎座', '金牛座', '摩羯座'], cartoon: '🐟', elementColor: '#3498db', elementName: '水象', qualityName: '变动' }
];

export const PLANETS = [
  { name: '太阳', nameEn: 'Sun', symbol: '☉', color: '#FFD700', significance: '核心自我、生命力、创造力', luckyColors: ['金色', '黄色', '橙色'], luckyNumbers: [1, 10, 19, 28] },
  { name: '月亮', nameEn: 'Moon', symbol: '☽', color: '#C0C0C0', significance: '情感、潜意识、内在需求', luckyColors: ['白色', '银色', '浅蓝'], luckyNumbers: [2, 20, 11] },
  { name: '水星', nameEn: 'Mercury', symbol: '☿', color: '#87CEEB', significance: '思维、沟通、学习', luckyColors: ['蓝色', '绿色', '青色'], luckyNumbers: [5, 14, 23] },
  { name: '金星', nameEn: 'Venus', symbol: '♀', color: '#FFB6C1', significance: '爱情、美、价值', luckyColors: ['粉色', '绿色', '紫色'], luckyNumbers: [6, 15, 24] },
  { name: '火星', nameEn: 'Mars', symbol: '♂', color: '#FF4500', significance: '行动力、欲望、竞争', luckyColors: ['红色', '橙色', '深红色'], luckyNumbers: [9, 18, 27] },
  { name: '木星', nameEn: 'Jupiter', symbol: '♃', color: '#DAA520', significance: '扩张、幸运、成长', luckyColors: ['紫色', '蓝色', '金色'], luckyNumbers: [3, 12, 21, 30] },
  { name: '土星', nameEn: 'Saturn', symbol: '♄', color: '#696969', significance: '责任、限制、成熟', luckyColors: ['深蓝', '灰色', '棕色'], luckyNumbers: [8, 17, 26] },
  { name: '天王星', nameEn: 'Uranus', symbol: '♅', color: '#00BFFF', significance: '变革、创新、突破', luckyColors: ['蓝色', '青色', '电气色'], luckyNumbers: [4, 13, 22, 31] },
  { name: '海王星', nameEn: 'Neptune', symbol: '♆', color: '#4169E1', significance: '梦想、灵性、幻想', luckyColors: ['海蓝', '紫色', '薄荷色'], luckyNumbers: [7, 16, 25] },
  { name: '冥王星', nameEn: 'Pluto', symbol: '♇', color: '#8B0000', significance: '转变、重生、力量', luckyColors: ['深红', '黑色', '深紫'], luckyNumbers: [8, 18, 28] },
  { name: '北交点', nameEn: 'North Node', symbol: '☊', color: '#9370DB', significance: '灵魂进化方向、命运', luckyColors: ['紫色', '金色', '白色'], luckyNumbers: [11, 22, 33] }
];

export const COMPATIBILITY_MATRIX = {
  '白羊座': { '白羊座': 75, '金牛座': 65, '双子座': 85, '巨蟹座': 60, '狮子座': 95, '处女座': 65, '天秤座': 80, '天蝎座': 70, '射手座': 95, '摩羯座': 60, '水瓶座': 85, '双鱼座': 65 },
  '金牛座': { '白羊座': 65, '金牛座': 80, '双子座': 60, '巨蟹座': 90, '狮子座': 75, '处女座': 95, '天秤座': 70, '天蝎座': 85, '射手座': 60, '摩羯座': 95, '水瓶座': 65, '双鱼座': 90 },
  '双子座': { '白羊座': 85, '金牛座': 60, '双子座': 70, '巨蟹座': 65, '狮子座': 85, '处女座': 70, '天秤座': 95, '天蝎座': 60, '射手座': 90, '摩羯座': 60, '水瓶座': 95, '双鱼座': 65 },
  '巨蟹座': { '白羊座': 60, '金牛座': 90, '双子座': 65, '巨蟹座': 75, '狮子座': 70, '处女座': 90, '天秤座': 65, '天蝎座': 95, '射手座': 55, '摩羯座': 90, '水瓶座': 60, '双鱼座': 95 },
  '狮子座': { '白羊座': 95, '金牛座': 75, '双子座': 85, '巨蟹座': 70, '狮子座': 80, '处女座': 65, '天秤座': 90, '天蝎座': 75, '射手座': 95, '摩羯座': 65, '水瓶座': 80, '双鱼座': 70 },
  '处女座': { '白羊座': 65, '金牛座': 95, '双子座': 70, '巨蟹座': 90, '狮子座': 65, '处女座': 75, '天秤座': 75, '天蝎座': 90, '射手座': 60, '摩羯座': 95, '水瓶座': 70, '双鱼座': 90 },
  '天秤座': { '白羊座': 80, '金牛座': 70, '双子座': 95, '巨蟹座': 65, '狮子座': 90, '处女座': 75, '天秤座': 75, '天蝎座': 65, '射手座': 85, '摩羯座': 65, '水瓶座': 95, '双鱼座': 70 },
  '天蝎座': { '白羊座': 70, '金牛座': 85, '双子座': 60, '巨蟹座': 95, '狮子座': 75, '处女座': 90, '天秤座': 65, '天蝎座': 80, '射手座': 60, '摩羯座': 85, '水瓶座': 65, '双鱼座': 95 },
  '射手座': { '白羊座': 95, '金牛座': 60, '双子座': 90, '巨蟹座': 55, '狮子座': 95, '处女座': 60, '天秤座': 85, '天蝎座': 60, '射手座': 80, '摩羯座': 60, '水瓶座': 90, '双鱼座': 65 },
  '摩羯座': { '白羊座': 60, '金牛座': 95, '双子座': 60, '巨蟹座': 90, '狮子座': 65, '处女座': 95, '天秤座': 65, '天蝎座': 85, '射手座': 60, '摩羯座': 80, '水瓶座': 65, '双鱼座': 90 },
  '水瓶座': { '白羊座': 85, '金牛座': 65, '双子座': 95, '巨蟹座': 60, '狮子座': 80, '处女座': 70, '天秤座': 95, '天蝎座': 65, '射手座': 90, '摩羯座': 65, '水瓶座': 75, '双鱼座': 70 },
  '双鱼座': { '白羊座': 65, '金牛座': 90, '双子座': 65, '巨蟹座': 95, '狮子座': 70, '处女座': 90, '天秤座': 70, '天蝎座': 95, '射手座': 65, '摩羯座': 90, '水瓶座': 70, '双鱼座': 80 }
};

export function getSignByDate(month: number, day: number): string {
  if ((month === 3 && day >= 21) || (month === 4 && day <= 19)) return '白羊座';
  if ((month === 4 && day >= 20) || (month === 5 && day <= 20)) return '金牛座';
  if ((month === 5 && day >= 21) || (month === 6 && day <= 21)) return '双子座';
  if ((month === 6 && day >= 22) || (month === 7 && day <= 22)) return '巨蟹座';
  if ((month === 7 && day >= 23) || (month === 8 && day <= 22)) return '狮子座';
  if ((month === 8 && day >= 23) || (month === 9 && day <= 22)) return '处女座';
  if ((month === 9 && day >= 23) || (month === 10 && day <= 23)) return '天秤座';
  if ((month === 10 && day >= 24) || (month === 11 && day <= 22)) return '天蝎座';
  if ((month === 11 && day >= 23) || (month === 12 && day <= 21)) return '射手座';
  if ((month === 12 && day >= 22) || (month === 1 && day <= 19)) return '摩羯座';
  if ((month === 1 && day >= 20) || (month === 2 && day <= 18)) return '水瓶座';
  return '双鱼座';
}

export function getSignIndex(sign: string): number {
  for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
    if (ZODIAC_SIGNS[i].name === sign) return i;
  }
  return 0;
}

export function getSignElement(sign: string): string {
  for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
    if (ZODIAC_SIGNS[i].name === sign) return ZODIAC_SIGNS[i].element;
  }
  return 'fire';
}

export function getSignInfo(sign: string) {
  for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
    if (ZODIAC_SIGNS[i].name === sign) return ZODIAC_SIGNS[i];
  }
  return ZODIAC_SIGNS[0];
}

export function getElementSigns(element: string): string[] {
  var result: string[] = [];
  for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
    if (ZODIAC_SIGNS[i].element === element) result.push(ZODIAC_SIGNS[i].name);
  }
  return result;
}

export function getLuckyColors(): string[] {
  return ['红色', '蓝色', '绿色', '黄色', '紫色', '粉色', '金色', '银色', '白色', '橙色'];
}

export function getLuckyNumbers(): number[] {
  return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20];
}

export const ZODIAC_COLORS: Record<string, string> = {
  '白羊座': '#ff4444',
  '金牛座': '#44aa44',
  '双子座': '#ffaa00',
  '巨蟹座': '#cccccc',
  '狮子座': '#ff6600',
  '处女座': '#8866cc',
  '天秤座': '#ff88aa',
  '天蝎座': '#880000',
  '射手座': '#4444ff',
  '摩羯座': '#666666',
  '水瓶座': '#00cccc',
  '双鱼座': '#4444aa',
}

// Namespace export for compatibility with pages that import { constants }
export const constants = {
  ZODIAC_SIGNS,
  PLANETS,
  COMPATIBILITY_MATRIX,
  ZODIAC_COLORS,
  getSignIndex,
  getSignByDate,
  getSignElement,
  getLuckyColors,
  getLuckyNumbers,
}

// Zodiac colors for chart rendering

// Update namespace to include new exports

