// 临时测试脚本 - 验证综合评分是否是加权平均
import { generateHoroscopeData } from './src/utils/astrology';

const signs = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];
const today = new Date();
const todayStr = today.getFullYear() + '-' + String(today.getMonth()+1).padStart(2,'0') + '-' + String(today.getDate()).padStart(2,'0');

console.log('=== 综合评分验证 ===\n');
for (const sign of signs.slice(0, 3)) { // 只看前3个星座，节省时间
  const data = generateHoroscopeData(sign, todayStr, 'daily');
  const expected = Math.round(data.love * 0.3 + data.career * 0.25 + data.wealth * 0.25 + data.health * 0.2);
  console.log(`${sign} (${todayStr})`);
  console.log(`  爱情: ${data.love} × 0.3 = ${(data.love * 0.3).toFixed(1)}`);
  console.log(`  事业: ${data.career} × 0.25 = ${(data.career * 0.25).toFixed(1)}`);
  console.log(`  财运: ${data.wealth} × 0.25 = ${(data.wealth * 0.25).toFixed(1)}`);
  console.log(`  健康: ${data.health} × 0.2 = ${(data.health * 0.2).toFixed(1)}`);
  console.log(`  期望综合: ${expected} | 实际综合: ${data.overall}`);
  console.log(`  是否一致: ${expected === data.overall ? '✅' : '❌'}\n`);
}
