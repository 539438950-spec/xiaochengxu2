
const astrology = require('./src/utils/astrology');

console.log('===== 今天的天象状态 =====');
const today = new Date();

// 获取行星位置
const planetPositions = astrology.getAllPlanetPositions(today);
console.log('行星位置:');
planetPositions.forEach(p =&gt; {
  console.log(`  ${p.name}: ${p.sign} (${p.longitude.toFixed(2)}°)`);
});

// 获取水星逆行状态
const mercuryRetro = astrology.getPlanetInfoByName('水星', today).retrograde;
console.log(`\n水星逆行: ${mercuryRetro ? '是' : '否'}`);

const jupiterPos = planetPositions.find(p =&gt; p.name === '木星');
const saturnPos = planetPositions.find(p =&gt; p.name === '土星');
console.log(`木星在: ${jupiterPos ? jupiterPos.sign : '未知'}`);
console.log(`土星在: ${saturnPos ? saturnPos.sign : '未知'}`);

console.log('\n===== textLibrary里有哪些天象组合 =====');
console.log('木星星座:', Object.keys(astrology.textLibrary));
if (astrology.textLibrary['白羊座']) {
  console.log('白羊座-&gt;土星星座:', Object.keys(astrology.textLibrary['白羊座']));
}
