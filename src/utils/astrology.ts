// @ts-nocheck
// 星座运势小程序 - 占星计算引擎
// 逐行移植自原始 astrology.js，不做任何算法逻辑修改

import { ZODIAC_SIGNS, PLANETS, getSignIndex } from './constants';
import { generatedNatalTexts, generatedAscendantTexts, generatedAspectTexts } from './generated-texts';

var DEG2RAD = Math.PI / 180;
var RAD2DEG = 180 / Math.PI;

function normalizeDeg(d: number): number {
  d = d % 360;
  if (d < 0) d += 360;
  return d;
}

export function dateToJulianDay(date: Date): number {
  var y = date.getUTCFullYear();
  var m = date.getUTCMonth() + 1;
  var d = date.getUTCDate();
  var h = date.getUTCHours() + date.getUTCMinutes() / 60 + date.getUTCSeconds() / 3600;

  if (m <= 2) { y -= 1; m += 12; }
  var A = Math.floor(y / 100);
  var B = 2 - A + Math.floor(A / 4);
  var JD = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + d + h / 24 + B - 1524.5;
  return JD;
}

export function julianDayToT(JD: number): number {
  return (JD - 2451545.0) / 36525.0;
}

export function calcSunLongitude(T: number): number {
  var L0 = normalizeDeg(280.46646 + 36000.76983 * T + 0.0003032 * T * T);
  var M = normalizeDeg(357.52911 + 35999.05029 * T - 0.0001537 * T * T);
  var Mrad = M * DEG2RAD;
  var C = (1.914602 - 0.004817 * T - 0.000014 * T * T) * Math.sin(Mrad)
        + (0.019993 - 0.000101 * T) * Math.sin(2 * Mrad)
        + 0.000289 * Math.sin(3 * Mrad);
  var sunLon = normalizeDeg(L0 + C);
  var omega = normalizeDeg(125.04 - 1934.136 * T);
  sunLon = normalizeDeg(sunLon - 0.00569 - 0.00478 * Math.sin(omega * DEG2RAD));
  return sunLon;
}

export function calcMoonLongitude(T: number): number {
  var Lp = normalizeDeg(218.3165 + 481267.8813 * T);
  var D = normalizeDeg(297.8502 + 445267.1115 * T);
  var M = normalizeDeg(357.5291 + 35999.0503 * T);
  var Mp = normalizeDeg(134.9634 + 477198.8676 * T);
  var F = normalizeDeg(93.2720 + 483202.0175 * T);

  var Drad = D * DEG2RAD;
  var Mrad = M * DEG2RAD;
  var Mprad = Mp * DEG2RAD;
  var Frad = F * DEG2RAD;

  var lon = Lp
    + 6.289 * Math.sin(Mprad)
    + 1.274 * Math.sin(2 * Drad - Mprad)
    + 0.658 * Math.sin(2 * Drad)
    + 0.214 * Math.sin(2 * Mprad)
    - 0.186 * Math.sin(Mrad)
    - 0.114 * Math.sin(2 * Frad)
    + 0.059 * Math.sin(2 * Drad - 2 * Mprad)
    + 0.057 * Math.sin(2 * Drad - Mrad - Mprad)
    + 0.053 * Math.sin(2 * Drad + Mprad)
    + 0.046 * Math.sin(2 * Drad - Mrad)
    - 0.041 * Math.sin(Mprad - Mrad)
    - 0.035 * Math.sin(Drad)
    - 0.031 * Math.sin(Mprad + Mrad)
    - 0.015 * Math.sin(2 * Frad - Drad)
    + 0.011 * Math.sin(Mprad - 2 * Drad);

  return normalizeDeg(lon);
}

export function calcPlanetLongitude(planet: string, T: number): number {
  var elements: Record<string, any> = {
    '水星': { L: 252.251, Lr: 149472.675, a: 0.38710, e: 0.20563, er: 0.000020, w: 77.458, wr: 0.160 },
    '金星': { L: 181.980, Lr: 58517.816, a: 0.72333, e: 0.00677, er: -0.000041, w: 131.564, wr: 0.003 },
    '火星': { L: 355.453, Lr: 19140.303, a: 1.52368, e: 0.09341, er: 0.000008, w: 336.060, wr: 0.444 },
    '木星': { L: 34.404, Lr: 3034.906, a: 5.20260, e: 0.04849, er: -0.000024, w: 14.331, wr: 0.216 },
    '土星': { L: 49.944, Lr: 1222.114, a: 9.55491, e: 0.05551, er: -0.000012, w: 93.057, wr: -0.204 },
    '天王星': { L: 313.232, Lr: 428.482, a: 19.2184, e: 0.04630, er: -0.000003, w: 173.005, wr: 0.092 },
    '海王星': { L: 304.880, Lr: 218.486, a: 30.1104, e: 0.00899, er: 0.000006, w: 48.120, wr: -0.009 },
    '冥王星': { L: 238.929, Lr: 145.175, a: 39.482, e: 0.24885, er: 0.000060, w: 224.075, wr: -0.042 }
  };

  var el = elements[planet];
  if (!el) return 0;

  var L = normalizeDeg(el.L + el.Lr * T);
  var e = el.e + el.er * T;
  var w = normalizeDeg(el.w + el.wr * T);

  var M = normalizeDeg(L - w);
  var Mrad = M * DEG2RAD;

  var E = Mrad;
  for (var iter = 0; iter < 15; iter++) {
    var dE = (E - e * Math.sin(E) - Mrad) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-10) break;
  }

  var v = 2 * Math.atan2(
    Math.sqrt(1 + e) * Math.sin(E / 2),
    Math.sqrt(1 - e) * Math.cos(E / 2)
  );
  var vDeg = normalizeDeg(v * RAD2DEG);

  var lon = normalizeDeg(vDeg + w);
  return lon;
}

export function isPlanetRetrograde(planet: string, T: number): boolean {
  var dt = 0.0001;
  var lon1 = calcPlanetLongitude(planet, T - dt);
  var lon2 = calcPlanetLongitude(planet, T + dt);
  var diff = lon2 - lon1;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return diff < 0;
}

export function calcSiderealTime(JD: number, longitude: number): number {
  var T = julianDayToT(JD);
  var theta0 = 280.46061837 + 360.98564736629 * (JD - 2451545.0)
    + 0.000387933 * T * T - T * T * T / 38710000.0;
  theta0 = normalizeDeg(theta0);
  var lst = normalizeDeg(theta0 + longitude);
  return lst;
}

export function calcAscendant(lst: number, latitude: number): number {
  var lstRad = lst * DEG2RAD;
  var latRad = latitude * DEG2RAD;
  var obliquity = 23.4393 * DEG2RAD;
  var asc = Math.atan2(
    Math.cos(lstRad),
    -(Math.sin(lstRad) * Math.cos(obliquity) + Math.tan(latRad) * Math.sin(obliquity))
  );
  return normalizeDeg(asc * RAD2DEG);
}

export function calcMidheaven(lst: number): number {
  var lstRad = lst * DEG2RAD;
  var obliquity = 23.4393 * DEG2RAD;
  var mc = Math.atan2(Math.sin(lstRad), Math.cos(lstRad) * Math.cos(obliquity));
  return normalizeDeg(mc * RAD2DEG);
}

export function calcPlacidusHouses(ascendant: number, midheaven: number, latitude: number): number[] {
  var houses: number[] = [];
  var obliquity = 23.4393 * DEG2RAD;
  var latRad = latitude * DEG2RAD;
  var mcDeg = midheaven;

  houses[1] = normalizeDeg(ascendant);
  houses[10] = normalizeDeg(mcDeg);

  for (var i = 2; i <= 3; i++) {
    var frac = i / 6.0;
    var ramc = normalizeDeg(mcDeg + frac * 90);
    var ramcRad = ramc * DEG2RAD;
    var x = Math.atan2(Math.cos(ramcRad), -(Math.sin(ramcRad) * Math.cos(obliquity) + Math.tan(latRad) * Math.sin(obliquity)));
    houses[i] = normalizeDeg(x * RAD2DEG);
  }

  for (var i = 1; i <= 3; i++) {
    houses[12 - i] = normalizeDeg(houses[i] + 180);
  }

  houses[4] = normalizeDeg(houses[10] + 180);
  houses[5] = normalizeDeg(houses[11] + 180);
  houses[6] = normalizeDeg(houses[12] + 180);
  houses[7] = normalizeDeg(houses[1] + 180);
  houses[8] = normalizeDeg(houses[2] + 180);
  houses[9] = normalizeDeg(houses[3] + 180);

  var result: number[] = [];
  for (var i = 1; i <= 12; i++) {
    result.push(houses[i]);
  }
  return result;
}

export function seededRandom(seed: number): () => number {
  var s = seed;
  return function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

function dateToSeed(date: any): number {
  var d = new Date(date);
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
}

function signToSeed(sign: string, date: any): number {
  return dateToSeed(date) * 100 + getSignIndex(sign);
}

export function calculateSunPosition(date: Date): any {
  var JD = dateToJulianDay(date);
  var T = julianDayToT(JD);
  var lon = calcSunLongitude(T);
  var signIndex = Math.floor(lon / 30);
  var signDegree = lon % 30;
  return {
    planet: '太阳',
    longitude: lon,
    sign: ZODIAC_SIGNS[signIndex].name,
    signIndex: signIndex,
    degree: signDegree,
    retrograde: false
  };
}

export function calculateMoonPosition(date: Date): any {
  var JD = dateToJulianDay(date);
  var T = julianDayToT(JD);
  var lon = calcMoonLongitude(T);
  var signIndex = Math.floor(lon / 30);
  var signDegree = lon % 30;
  return {
    planet: '月亮',
    longitude: lon,
    sign: ZODIAC_SIGNS[signIndex].name,
    signIndex: signIndex,
    degree: signDegree,
    retrograde: false
  };
}

export function calculatePlanetPosition(planet: string, date: Date): any {
  var JD = dateToJulianDay(date);
  var T = julianDayToT(JD);
  var lon = calcPlanetLongitude(planet, T);
  var signIndex = Math.floor(lon / 30);
  var signDegree = lon % 30;
  var retro = isPlanetRetrograde(planet, T);
  return {
    planet: planet,
    longitude: lon,
    sign: ZODIAC_SIGNS[signIndex].name,
    signIndex: signIndex,
    degree: signDegree,
    retrograde: retro
  };
}

export function calcNorthNodeLongitude(T: number): number {
  // Mean longitude of ascending node of Moon (simplified)
  // Reference: Meeus, Astronomical Algorithms
  var Omega = 125.0446 - 1934.1361 * T;
  return normalizeDeg(Omega);
}

export function calculateNorthNodePosition(date: Date): any {
  var JD = dateToJulianDay(date);
  var T = julianDayToT(JD);
  var lon = calcNorthNodeLongitude(T);
  var signIndex = Math.floor(lon / 30);
  var signDegree = lon % 30;
  return {
    planet: '北交点',
    longitude: lon,
    sign: ZODIAC_SIGNS[signIndex].name,
    signIndex: signIndex,
    degree: signDegree,
    retrograde: true // North Node is always retrograde in mean motion
  };
}

export function getAllPlanetPositions(date: Date): any[] {
  var positions: any[] = [];
  positions.push(calculateSunPosition(date));
  positions.push(calculateMoonPosition(date));
  for (var i = 2; i < PLANETS.length; i++) {
    if (PLANETS[i].name === '北交点') {
      positions.push(calculateNorthNodePosition(date));
    } else {
      positions.push(calculatePlanetPosition(PLANETS[i].name, date));
    }
  }
  return positions;
}

export function getAveragePlanetPositions(startDate: Date, days: number): any[] {
  // Collect all planet positions across multiple days
  var allPositions: any[][] = [];
  for (var di = 0; di < days; di++) {
    var d = new Date(startDate.getTime());
    d.setDate(d.getDate() + di);
    allPositions.push(getAllPlanetPositions(d));
  }
  // Average the longitude for each planet
  var avgPositions: any[] = [];
  var planetCount = allPositions[0] ? allPositions[0].length : 0;
  for (var pi = 0; pi < planetCount; pi++) {
    var sinSum = 0, cosSum = 0;
    var name = '', symbol = '';
    var retroCount = 0;
    for (var di2 = 0; di2 < allPositions.length; di2++) {
      var p = allPositions[di2][pi];
      if (p && p.longitude !== undefined) {
        var rad = p.longitude * Math.PI / 180;
        sinSum += Math.sin(rad);
        cosSum += Math.cos(rad);
        name = p.planet || p.name || '';
        symbol = p.symbol || '';
        if (p.retrograde) retroCount++;
      }
    }
    var avgLon = Math.atan2(sinSum, cosSum) * 180 / Math.PI;
    if (avgLon < 0) avgLon += 360;
    avgPositions.push({
      planet: name,
      name: name,
      symbol: symbol,
      longitude: avgLon,
      retrograde: retroCount > days / 2 // majority retrograde
    });
  }
  return avgPositions;
}

export function generateHoroscopeData(sign: string, dateStr?: string, period?: string): any {
  var today = new Date();
  var targetDate = dateStr ? new Date(dateStr.replace(/-/g, '/')) : today;
  var targetPeriod = period || 'daily';

  // 周/月运势：用周/月行星平均位置 + 月相等特有参数直接计算
  if (targetPeriod === 'weekly' || targetPeriod === 'monthly') {
    var days = targetPeriod === 'weekly' ? 7 : 30;

    // 1. 计算周/月内行星的平均位置（用正弦/余弦分量避免跨越0°/360°的问题）
    var sinSun = 0, cosSun = 0, sinMoon = 0, cosMoon = 0;
    var sinMercury = 0, cosMercury = 0, sinVenus = 0, cosVenus = 0;
    var sinJupiter = 0, cosJupiter = 0, sinSaturn = 0, cosSaturn = 0;
    var mercuryRetroCount = 0;
    for (var di = 0; di < days; di++) {
      var d = new Date(targetDate.getTime());
      d.setDate(d.getDate() + di);
      var sRad: number;
      sRad = calculateSunPosition(d).longitude * Math.PI / 180; sinSun += Math.sin(sRad); cosSun += Math.cos(sRad);
      sRad = calculateMoonPosition(d).longitude * Math.PI / 180; sinMoon += Math.sin(sRad); cosMoon += Math.cos(sRad);
      var mp = calculatePlanetPosition('水星', d); sRad = mp.longitude * Math.PI / 180; sinMercury += Math.sin(sRad); cosMercury += Math.cos(sRad);
      if (mp.retrograde) mercuryRetroCount++;
      sRad = calculatePlanetPosition('金星', d).longitude * Math.PI / 180; sinVenus += Math.sin(sRad); cosVenus += Math.cos(sRad);
      sRad = calculatePlanetPosition('木星', d).longitude * Math.PI / 180; sinJupiter += Math.sin(sRad); cosJupiter += Math.cos(sRad);
      sRad = calculatePlanetPosition('土星', d).longitude * Math.PI / 180; sinSaturn += Math.sin(sRad); cosSaturn += Math.cos(sRad);
    }
    function circularAvg(sinAvg: number, cosAvg: number): number {
      return ((Math.atan2(sinAvg, cosAvg) * 180 / Math.PI) + 360) % 360;
    }
    var avgSunLon = circularAvg(sinSun / days, cosSun / days);
    var avgMoonLon = circularAvg(sinMoon / days, cosMoon / days);
    var avgMercuryLon = circularAvg(sinMercury / days, cosMercury / days);
    var avgVenusLon = circularAvg(sinVenus / days, cosVenus / days);
    var avgJupiterLon = circularAvg(sinJupiter / days, cosJupiter / days);
    var avgSaturnLon = circularAvg(sinSaturn / days, cosSaturn / days);
    var mercuryRetro = mercuryRetroCount > days / 2;

    // 2. 计算月相（周运势用本周满月/新月，月运势用本月月相）
    // 月相 = 月亮经度 - 太阳经度，0°=新月，180°=满月
    var moonSunDiff = ((avgMoonLon - avgSunLon) % 360 + 360) % 360;
    var moonPhaseWeight: number;
    if (moonSunDiff < 45 || moonSunDiff > 315) {
      moonPhaseWeight = 0.3; // 新月期：低能量，适合规划
    } else if (moonSunDiff >= 45 && moonSunDiff < 135) {
      moonPhaseWeight = 0.7; // 上弦月：上升能量
    } else if (moonSunDiff >= 135 && moonSunDiff < 225) {
      moonPhaseWeight = 1.0; // 满月期：高峰能量
    } else {
      moonPhaseWeight = 0.5; // 下弦月：释放能量
    }

    // 3. 计算星期几的影响（周运势特有）
    var dayOfWeek = targetDate.getDay();
    // 周中（周三）能量最集中，周末较分散
    var weekDayFactor = 1 - Math.abs(dayOfWeek - 3) * 0.03;

    // 4. 用平均行星位置计算权重（和每日运势同样的逻辑）
    var signIdx = getSignIndex(sign);
    var signLongitude = signIdx * 30;

    var sunWeight = phaseBasedNegWeight(avgSunLon, signLongitude);

    var moonWeight = phaseBasedWeight(avgMoonLon, signLongitude);

    var mercuryWeight = mercuryRetro ? 0.6 : 1.0;

    var mercuryPosWeight = phaseBasedWeight(avgMercuryLon, signLongitude);

    var venusWeight = phaseBasedWeight(avgVenusLon, signLongitude);

    var jupiterWeight = phaseBasedWeight(avgJupiterLon, signLongitude);

    var saturnWeight = phaseBasedNegWeight(avgSaturnLon, signLongitude);

    // 5. 使用独立的种子保证周/月运势和每日运势不同
    var periodSeed = dateToSeed(targetDate) * 100 + getSignIndex(sign) + (targetPeriod === 'weekly' ? 50000 : 100000);
    var periodRng = seededRandom(periodSeed);

    // 6. 计算各维度运势（加入月相和星期几影响）
    var loveBase = 50 + moonWeight * 28 + venusWeight * 22 - saturnWeight * 8 + periodRng() * 20 + (moonPhaseWeight - 0.5) * 14;
    var love = Math.round(Math.max(25, Math.min(98, loveBase)));

    var careerBase = 50 + (1 - sunWeight) * 20 + mercuryWeight * 15 + mercuryPosWeight * 8 + periodRng() * 20 + (weekDayFactor - 1) * 14;
    var career = Math.round(Math.max(25, Math.min(98, careerBase)));

    var wealthBase = 50 + venusWeight * 22 + jupiterWeight * 22 - saturnWeight * 12 + periodRng() * 16 + (moonPhaseWeight - 0.5) * 12;
    var wealth = Math.round(Math.max(25, Math.min(98, wealthBase)));

    var healthBase = 50 + (1 - saturnWeight) * 20 + moonWeight * 15 + periodRng() * 20 + (moonPhaseWeight - 0.5) * 10;
    var health = Math.round(Math.max(25, Math.min(98, healthBase)));

    // 综合运势：加权平均
    var overallBase = love * 0.3 + career * 0.25 + wealth * 0.25 + health * 0.2;
    var overall = Math.round(Math.max(25, Math.min(98, overallBase)));

    // 幸运信息 - 基于行星位置和传统占星算法
    var { luckyColor, luckyNumber, luckyColorReason, luckyNumberReason } = getAstrologicalLuckyInfo(
      sign, targetDate, periodRng,
      avgSunLon, avgMoonLon, avgMercuryLon, 
      avgVenusLon, avgJupiterLon, avgSaturnLon
    );
    var top3Matches = getTop3Matches(sign);
    var luckySign = top3Matches[0]; // 显示第1名
    var speedDate = top3Matches[1]; // 显示第2名

    // 占位符，等 fetchDailyTexts 异步回来填充
    var content = { overall: '', love: '', career: '', wealth: '', health: '' };
    return {
      sign: sign,
      date: formatDate(targetDate),
      period: targetPeriod,
      overall: overall,
      love: love,
      career: career,
      wealth: wealth,
      health: health,
      score: overall,
      content: content,
      luckyColor: luckyColor,
      luckyNumber: luckyNumber,
      luckyColorReason: luckyColorReason,
      luckyNumberReason: luckyNumberReason,
      luckySign: luckySign,
      speedDate: speedDate,
      _celestial: {
        jupiterSign: getSignByLongitude(avgJupiterLon),
        saturnSign: getSignByLongitude(avgSaturnLon),
        mercuryRetrograde: mercuryRetro
      },
      _period: targetPeriod
    };
  }

  var seed = signToSeed(sign, targetDate);
  var rng = seededRandom(seed);

  // 基于天体位置计算运势权重
  var sunPos = calculateSunPosition(targetDate);
  var moonPos = calculateMoonPosition(targetDate);
  var mercuryPos = calculatePlanetPosition('水星', targetDate);
  var venusPos = calculatePlanetPosition('金星', targetDate);
  var jupiterPos = calculatePlanetPosition('木星', targetDate);
  var saturnPos = calculatePlanetPosition('土星', targetDate);

  var signIdx = getSignIndex(sign);
  var signLongitude = signIdx * 30;

  // 太阳与星座的角度关系（对冲/刑克相位得分高，三合/六合低 → 负向行星越远离越好）
  var sunWeight = phaseBasedNegWeight(sunPos.longitude, signLongitude);

  // 月亮影响情绪和爱情
  var moonWeight = phaseBasedWeight(moonPos.longitude, signLongitude);

  // 水星影响沟通和事业
  var mercuryRetro = mercuryPos.retrograde;
  var mercuryWeight = mercuryRetro ? 0.6 : 1.0;

  // 金星影响爱情和财运
  var venusWeight = phaseBasedWeight(venusPos.longitude, signLongitude);

  // 木星影响幸运和扩张
  var jupiterWeight = phaseBasedWeight(jupiterPos.longitude, signLongitude);

  // 土星影响挑战和限制（对冲/刑克相位得高分 → 越远离越好）
  var saturnWeight = phaseBasedNegWeight(saturnPos.longitude, signLongitude);

  // 爱情运势（月亮+金星权重）
  var loveBase = 50 + moonWeight * 28 + venusWeight * 22 - saturnWeight * 8 + rng() * 20;
  var love = Math.round(Math.max(25, Math.min(98, loveBase)));

  // 事业运势（水星+太阳权重）
  var careerBase = 50 + (1 - sunWeight) * 20 + mercuryWeight * 20 + rng() * 20;
  var career = Math.round(Math.max(25, Math.min(98, careerBase)));

  // 财运（金星+木星权重）
  var wealthBase = 50 + venusWeight * 22 + jupiterWeight * 22 - saturnWeight * 12 + rng() * 16;
  var wealth = Math.round(Math.max(25, Math.min(98, wealthBase)));

  // 健康
  var healthBase = 50 + (1 - saturnWeight) * 20 + moonWeight * 15 + rng() * 20;
  var health = Math.round(Math.max(25, Math.min(98, healthBase)));

  // 综合运势：加权平均（爱情30% + 事业25% + 财运25% + 健康20%）
  var overallBase = love * 0.3 + career * 0.25 + wealth * 0.25 + health * 0.2;
  var overall = Math.round(Math.max(25, Math.min(98, overallBase)));

  // 占位符，等 fetchDailyTexts 异步回来填充
  var content = { overall: '', love: '', career: '', wealth: '', health: '' };

  // 幸运信息 - 基于行星位置和传统占星算法
  var { luckyColor, luckyNumber, luckyColorReason, luckyNumberReason } = getAstrologicalLuckyInfo(sign, targetDate, rng, sunPos, moonPos, mercuryPos, venusPos, jupiterPos, saturnPos);
  var top3Matches = getTop3Matches(sign);
  var luckySign = top3Matches[0]; // 显示第1名
  var speedDate = top3Matches[1]; // 显示第2名

  return {
    sign: sign,
    date: formatDate(targetDate),
    period: targetPeriod,
    overall: overall,
    love: love,
    career: career,
    wealth: wealth,
    health: health,
    score: overall,
    content: content,
    luckyColor: luckyColor,
    luckyNumber: luckyNumber,
    luckyColorReason: luckyColorReason,
    luckyNumberReason: luckyNumberReason,
    luckySign: luckySign,
    speedDate: speedDate,
    _celestial: {
      jupiterSign: getSignByLongitude(jupiterPos.longitude),
      saturnSign: getSignByLongitude(saturnPos.longitude),
      mercuryRetrograde: mercuryRetro
    },
    _period: targetPeriod
  };
}

/**
 * 相位峰权重计算 —— 基于高斯分布模拟各相位的影响力峰
 * 替代原来简单的线性角度差权重 (180-angle)/180
 * 
 * @param planetLon  行星黄经 (0-360°)
 * @param signLon    星座起始黄经
 * @returns 权重 0.1~1.0，越接近关键相位角度越高
 */
export function phaseBasedWeight(planetLon: number, signLon: number): number {
  var angle = Math.abs(planetLon - signLon)
  if (angle > 180) angle = 360 - angle
  
  // 高斯峰函数: exp(-0.5 * ((x-mean)/sigma)^2)
  function gaussian(val: number, mean: number, sigma: number): number {
    var z = (val - mean) / sigma
    return Math.exp(-0.5 * z * z)
  }
  
  // 基准权重 0.4 — 无相位时行星对星座仍有微弱的泛影响力
  var weight = 0.4
  
  // 叠加各相位的高斯峰
  weight += 0.6 * gaussian(angle, 0, 6)     // 合相(0°)    +0.6，容许度6°
  weight += 0.35 * gaussian(angle, 60, 5)    // 六合(60°)   +0.35，容许度5°
  weight -= 0.4 * gaussian(angle, 90, 6)     // 刑克(90°)   -0.4
  weight += 0.45 * gaussian(angle, 120, 7)   // 三合(120°)  +0.45
  weight -= 0.5 * gaussian(angle, 180, 7)    // 对冲(180°)  -0.5
  
  return Math.max(0.1, Math.min(1.0, weight))
}

/**
 * 负向相位峰权重 — 用于太阳/土星这类远离越好的行星
 * 对冲/刑克时权重高（负面影响大），三合/六合时权重低（正面影响）
 */
export function phaseBasedNegWeight(planetLon: number, signLon: number): number {
  // 反转正向权重：正向相位得分越高 → 负向权重越低
  var posWeight = phaseBasedWeight(planetLon, signLon)
  return Math.max(0.1, Math.min(1.0, 1.0 - posWeight + 0.2))
}

function getSignByLongitude(longitude: number): string {
  var normalized = ((longitude % 360) + 360) % 360;
  var signIdx = Math.floor(normalized / 30);
  var signNames = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座'];
  return signNames[signIdx] || '白羊座';
}

// 基于行星位置和传统占星算法选择幸运颜色/数字
function getAstrologicalLuckyInfo(
  sign: string, 
  targetDate: Date, 
  rng: any, 
  sunData: any, 
  moonData: any, 
  mercuryData: any, 
  venusData: any, 
  jupiterData: any, 
  saturnData: any
): { luckyColor: string; luckyNumber: number; luckyColorReason: string; luckyNumberReason: string } {
  const signIdx = getSignIndex(sign);
  const signLongitude = signIdx * 30;
  const signData = ZODIAC_SIGNS[signIdx];
  
  // 辅助函数：获取行星经度
  const getLon = (p: any): number => typeof p === 'number' ? p : p.longitude;
  // 辅助函数：获取行星是否逆行
  const isRetro = (p: any): boolean => typeof p === 'number' ? false : (p.retrograde || false);
  
  // 行星位置数据
  const planetPositions = [
    { name: '太阳', lon: getLon(sunData), retro: isRetro(sunData) },
    { name: '月亮', lon: getLon(moonData), retro: isRetro(moonData) },
    { name: '水星', lon: getLon(mercuryData), retro: isRetro(mercuryData) },
    { name: '金星', lon: getLon(venusData), retro: isRetro(venusData) },
    { name: '木星', lon: getLon(jupiterData), retro: isRetro(jupiterData) },
    { name: '土星', lon: getLon(saturnData), retro: isRetro(saturnData) }
  ];
  
  // 计算每个行星与星座的相位得分
  const planetScores = planetPositions.map(p => {
    let angle = Math.abs(p.lon - signLongitude);
    if (angle > 180) angle = 360 - angle;
    
    // 相位评分：合相(0°)、三分相(120°)、六分相(60°)最好
    let aspectScore = 0;
    let aspectDesc = '';
    if (angle <= 8) {
      aspectScore = 10;
      aspectDesc = '合相';
    } else if (angle >= 112 && angle <= 128) {
      aspectScore = 9;
      aspectDesc = '三分相';
    } else if (angle >= 52 && angle <= 68) {
      aspectScore = 8;
      aspectDesc = '六分相';
    } else if (angle >= 172 && angle <= 180) {
      aspectScore = 4;
      aspectDesc = '对分相';
    } else if (angle >= 82 && angle <= 98) {
      aspectScore = 3;
      aspectDesc = '四分相';
    } else {
      aspectScore = 5;
      aspectDesc = '次要相位';
    }
    
    // 木星加分（幸运星）
    if (p.name === '木星') aspectScore += 2;
    
    // 逆行减分
    if (p.retro) aspectScore -= 1;
    
    return { ...p, score: aspectScore, aspectDesc };
  });
  
  // 按得分排序
  planetScores.sort((a, b) => b.score - a.score);
  
  // 获取最好的3个行星
  const bestPlanets = planetScores.slice(0, 3);
  
  // 收集所有候选幸运颜色和数字
  let candidateColors: Array<{ color: string; source: string; reason: string }> = [];
  let candidateNumbers: Array<{ number: number; source: string; reason: string }> = [];
  
  // 1. 加入星座本身的幸运颜色和数字
  candidateColors.push({ 
    color: signData.luckyColor, 
    source: signData.name, 
    reason: `${signData.luckyColor}：${signData.name}专属幸运色，提供稳定能量` 
  });
  candidateNumbers.push({ 
    number: signData.luckyNumber, 
    source: signData.name, 
    reason: `${signData.luckyNumber}：${signData.name}专属幸运数字，代表你的本质` 
  });
  
  // 2. 加入相位最好的行星的幸运颜色和数字
  bestPlanets.forEach(p => {
    const planetData = PLANETS.find(pl => pl.name === p.name);
    if (planetData) {
      planetData.luckyColors.forEach(color => {
        candidateColors.push({
          color: color,
          source: p.name,
          reason: `${color}：${p.name}与${signData.name}形成${p.aspectDesc}${p.name === '木星' ? '（木星是幸运星）' : ''}`
        });
      });
      planetData.luckyNumbers.forEach(num => {
        candidateNumbers.push({
          number: num,
          source: p.name,
          reason: `${num}：${p.name}与${signData.name}形成${p.aspectDesc}${p.name === '木星' ? '（木星是幸运星）' : ''}`
        });
      });
    }
  });
  
  // 3. 去重（按颜色和数字去重）
  const uniqueColors: Array<{ color: string; source: string; reason: string }> = [];
  const seenColors = new Set<string>();
  for (const c of candidateColors) {
    if (!seenColors.has(c.color)) {
      seenColors.add(c.color);
      uniqueColors.push(c);
    }
  }
  
  const uniqueNumbers: Array<{ number: number; source: string; reason: string }> = [];
  const seenNumbers = new Set<number>();
  for (const n of candidateNumbers) {
    if (!seenNumbers.has(n.number)) {
      seenNumbers.add(n.number);
      uniqueNumbers.push(n);
    }
  }
  
  // 4. 使用种子随机选择
  const chosenColor = uniqueColors[Math.floor(rng() * uniqueColors.length)];
  const chosenNumber = uniqueNumbers[Math.floor(rng() * uniqueNumbers.length)];
  
  return { 
    luckyColor: chosenColor.color, 
    luckyNumber: chosenNumber.number,
    luckyColorReason: chosenColor.reason,
    luckyNumberReason: chosenNumber.reason
  };
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function generateHoroscopeContent(sign: string, overall: number, love: number, career: number, wealth: number, health: number, rng: any, mercuryRetro: boolean, moonPos: any, venusPos: any, jupiterPos: any, saturnPos: any): any {
  var signIdx = getSignIndex(sign);
  var signLongitude = signIdx * 30;

  // 计算行星与星座的相位关系
  var venusPhase = getPhaseDesc('金星', venusPos.longitude, signLongitude);
  var jupiterPhase = getPhaseDesc('木星', jupiterPos.longitude, signLongitude);
  var saturnPhase = getPhaseDesc('土星', saturnPos.longitude, signLongitude);

  var moonSign = getSignByLongitude(moonPos.longitude);
  var venusSign = getSignByLongitude(venusPos.longitude);
  var jupiterSign = getSignByLongitude(jupiterPos.longitude);
  var saturnSign = getSignByLongitude(saturnPos.longitude);

  // 综合运势 - 结合太阳位置、木星和土星影响
  var overallTexts: string[] = [];
  if (overall >= 90) {
    overallTexts.push(
      '今天木星在' + jupiterSign + '给你满满的能量，你会感觉浑身充满干劲，想做什么都特别有动力！工作上可能会有新机会主动找上门，记得要自信一点展示自己。感情方面也很明亮，适合跟喜欢的人表达心意。建议今天可以穿得鲜艳一点，让能量更流动起来！',
      '今日天象超棒！太阳与你的星座形成完美和谐相位，木星在' + jupiterSign + '为你带来强大的扩张能量。你的个人魅力和行动力都处于巅峰状态，适合大胆追求目标，宇宙正在为你铺路！建议把握今天，主动出击！',
      '行星排列今天特别眷顾你！太阳赋予你活力，木星的加持让你在各方面都游刃有余。今天做出的决定很可能带来长远的好处。建议保持积极心态，迎接所有可能性！'
    );
  } else if (overall >= 80) {
    overallTexts.push(
      '今天木星在' + jupiterSign + '让你特别有魅力，浑身散发着自信的光芒！工作上进展顺利，之前的努力开始看到成果。感情方面温馨平淡，但很安心。建议中午可以去吃一顿好的，犒劳一下自己！',
      '今日天象很好！太阳与你的星座角度和谐，木星在' + jupiterSign + '提供有力支持。你的个人状态不错，适合推进重要事务或开展新计划。建议保持节奏，欣赏生活中的小美好！',
      '今日行星排列对你很有利！太阳赋予你稳定的能量，木星的加持让你在各方面都很顺利。今天适合做一些重要的决定。建议保持轻松愉快的心情！'
    );
  } else if (overall >= 70) {
    overallTexts.push(
      '今天木星在' + jupiterSign + '让你思维活跃，适合沟通和学习。工作上按部就班，不会有大起大落。感情方面适合跟伴侣聊聊心里话。建议今天可以列一个待办清单，把小事一件一件完成！',
      '今日天象整体平稳。太阳与你的星座角度适中，木星在' + jupiterSign + '提供适度支持。这是一个适合积累和稳定的时期，保持节奏，稳步推进是最佳策略。建议保持耐心，继续努力！',
      '天体能量今天处于中等偏上水平，既无强烈的助力也无明显的阻碍。利用这段时间整理思绪，为接下来的冲刺做好准备。建议专注当下，避免冒进！'
    );
  } else if (overall >= 60) {
    overallTexts.push(
      '今天土星在' + saturnSign + '的能量有点重，可能会感觉有些压力。工作上需要多花点耐心，有些事情可能不会那么顺利。感情方面容易有小摩擦，记得多沟通。建议今天可以做一些简单的小事，给自己建立信心！',
      '今日天象中规中矩，没有太大的波动也没有特别的惊喜。太阳的位置提供了一定支持，但需要你付出更多努力。这是一个适合处理日常事务的日子，把精力放在完善细节上会更有收获。建议调整心态，稳步前进！',
      '天体能量今天处于中等水平，可能会遇到一些小挑战，但都在可控范围内。保持专注和效率，按计划推进即可。不必刻意追求大的突破，把眼前的事情做好最重要。建议专注当下，避免冒进！'
    );
  } else if (overall >= 50) {
    overallTexts.push(
      '今天水星逆行的能量比较明显，沟通容易出误会。工作上重要的事情记得反复确认，不要急着做决定。感情方面容易翻旧账，不如给彼此一点空间。建议今天可以早点回家，好好休息一下！',
      '今日天象较为谨慎。土星在' + saturnSign + '的' + saturnPhase + '带来了一些挑战，但这也是磨练意志的好时机。保持耐心，困难终将过去。建议低调行事，减少风险！',
      '行星排列今天不太有利，土星的压制让事情进展缓慢。但请记住，土星的考验往往带来最坚实的成长。谨慎行事，避免冲动决策。建议保持耐心，等待时机！'
    );
  } else {
    overallTexts.push(
      '今天星象能量比较复杂，建议低调行事。工作上不要做重大决策，适合整理和回顾。感情方面容易有摩擦，不如各自做自己的事。健康方面注意休息，别太累着自己。建议今天可以做做冥想，跟自己待一会儿！',
      '今日天体能量偏低，土星' + saturnPhase + '可能让你感到受限。建议降低预期，专注于自我调整和内在建设，为更好的时机蓄力。建议养精蓄锐，等待时机！',
      '行星排列今天不太友好，可能感到力不从心。调整心态，降低预期，把精力放在最核心的任务上。寻求前辈或同事的建议会有帮助。建议安全第一，保持接纳！'
    );
  }

  // 爱情运势 - 结合月亮和金星位置
  var loveTexts: string[] = [];
  if (love >= 90) {
    loveTexts.push(
      '今天木星在' + jupiterSign + '让你特别有魅力，浑身散发着自信的光芒！单身的你今天适合扩大社交圈，可能会遇到热情开朗的新朋友。有伴的你适合跟伴侣一起做一些新鲜事，能让感情升温。建议今天可以主动一点，喜欢就要表达出来！',
      '月亮在' + moonSign + '为你注入温柔的情感能量，金星在' + venusSign + '更是强化了你的魅力指数！单身者有望遇到心仪对象，有伴者感情甜蜜升温。建议把握今天，大胆表达爱意！',
      '金星' + venusPhase + '，爱情运势超棒！你的感情表达力增强，容易获得他人的好感。适合表白、约会或增进感情深度。建议主动出击，不要错过好机会！'
    );
  } else if (love >= 80) {
    loveTexts.push(
      '今天月亮在' + moonSign + '让你特别温柔，金星在' + venusSign + '也很给力！单身的你适合多参加社交活动，有机会遇到聊得来的人。有伴的你适合跟伴侣一起吃顿好的，能让感情更甜蜜。建议今天可以主动约对方出来！',
      '月亮在' + moonSign + '为你注入温柔的情感能量，金星在' + venusSign + '提供良好支持。单身者有机会遇到不错的对象，有伴者感情温馨甜蜜。建议保持轻松愉快的心情！',
      '金星' + venusPhase + '，爱情运势很好！你的感情表达力不错，容易获得他人的好感。适合约会或增进感情深度。建议主动关心对方！'
    );
  } else if (love >= 70) {
    loveTexts.push(
      '今天月亮在' + moonSign + '，情感状态平稳。单身的你适合多跟朋友聚聚，扩大社交圈。有伴的你适合跟伴侣聊聊日常，虽然平淡但很温馨。建议今天可以主动给对方发个消息！',
      '月亮在' + moonSign + '，情感波动适中。与伴侣的沟通较为顺畅，但需要注意倾听对方的需求。单身者可多参加社交活动增加机会。建议保持耐心，继续努力！',
      '金星在' + venusSign + '，感情运势平稳。已有的关系可以进一步深化，但需要你主动付出更多关心和耐心。建议顺其自然，不要急于推进！'
    );
  } else if (love >= 60) {
    loveTexts.push(
      '今天月亮在' + moonSign + '，情感状态一般。单身的你不要太急于脱单，先跟自己好好相处。有伴的你跟伴侣可能会有小摩擦，记得多沟通。建议今天可以给彼此一点空间！',
      '今日月亮位置对你的情感影响温和，适合维持现有的感情状态。不必急于推进，顺其自然反而会有好的结果。建议调整心态，专注当下！',
      '金星位置适中，感情运势一般。单身者不要太着急，有伴者注意沟通方式。建议保持耐心，避免冲动！'
    );
  } else if (love >= 50) {
    loveTexts.push(
      '今天月亮在' + moonSign + '可能带来情绪波动，金星位置也不太有利。感情中容易产生误解，建议多给对方空间，避免过度敏感。建议今天可以早点回家，自己好好休息！',
      '金星' + venusPhase + '，爱情方面可能遇到一些阻碍。这不是追求浪漫的最佳时机，专注于自我提升和内在平衡更为重要。建议低调行事，减少感情投入！',
      '月亮在' + moonSign + '让你变得敏感多疑。与伴侣沟通时注意措辞，单身者暂缓追求行动更为明智。建议保持耐心，等待更好的时机！'
    );
  } else {
    loveTexts.push(
      '今天月亮在' + moonSign + '让你情绪比较低落，金星位置也不太好。单身的你不要太急于脱单，先照顾好自己的情绪。有伴的你跟伴侣容易吵架，不如各自做自己的事。建议今天可以做做自己喜欢的事，让心情好起来！',
      '今日情感运势偏弱，月亮的相位可能让你变得敏感多疑。与伴侣沟通时注意措辞，单身者暂缓追求行动更为明智。建议给自己多一点空间和时间！',
      '金星位置不利，爱情方面需要低调。这不是推进感情的好时机，专注于自我调整更为重要。建议安全第一，保持接纳！'
    );
  }

  // 事业运势 - 结合水星逆行和太阳位置
  var careerTexts: string[] = [];
  if (mercuryRetro) {
    careerTexts.push(
      '水星逆行中！工作事务需要反复确认，合同文件务必仔细审核。沟通容易产生误解，重要会议建议延期或多次确认细节。旧项目可能回归，这是重新审视的好时机。建议今天可以整理一下之前的工作文件！',
      '水逆期间事业运势受阻，电子设备、通讯和数据备份需格外注意。避免签署重要合同，已签署的需检查条款。利用这段时间复盘过去的工作经验。建议放慢节奏，做决定前三思！',
      '水星逆行带来的混乱可能影响工作效率。建议放慢节奏，做决定前三思。这是修复旧问题和完成未竟之事的好时机，而非开启新项目。建议今天可以整理一下待办清单！'
    );
  } else if (career >= 90) {
    careerTexts.push(
      '今天水星顺行让你思维特别清晰，表达力也超强！工作上适合做演讲、谈判或推进重要项目，同事和上级都会对你刮目相看。建议今天可以主动承担一些重要任务！',
      '水星顺行，沟通效率极高！你的表达力和逻辑思维处于巅峰状态。适合做演讲、谈判或推进重要项目。同事和上级都会对你刮目相看。建议把握今天，主动展现自己！',
      '太阳的有利位置为你的事业注入强大动力。今天适合展现领导力，主动承担重要任务。你的专业能力会得到充分认可。建议抓住机会，大胆尝试！'
    );
  } else if (career >= 80) {
    careerTexts.push(
      '今天水星顺行，沟通顺畅！工作上进展不错，适合跟同事协作或跟上级汇报。你的表达力和逻辑思维都在线，能把想法清楚地传达出去。建议今天可以主动跟同事聊聊工作！',
      '水星顺行，日常工作沟通顺畅。虽然没有突破性的进展，但稳扎稳打可以完成既定目标。适合做规划和协调类工作。建议保持专注和效率！',
      '事业运势很好，太阳的位置提供了有力支持。你的判断力和执行力都不错，抓住机会可能为职业发展打开新局面。建议保持积极心态！'
    );
  } else if (career >= 70) {
    careerTexts.push(
      '今天水星顺行，工作状态平稳！适合处理日常事务，按部就班完成任务。虽然没有特别亮眼的机会，但扎实的工作态度会为你积累好口碑。建议今天可以列一个待办清单，一件一件完成！',
      '事业运势中等偏上，太阳的位置提供了一定支持。保持专注和效率，按计划推进即可。不必刻意追求大的突破。建议保持耐心，继续努力！',
      '今日工作状态稳定，适合处理日常事务和团队协作。虽然没有特别亮眼的机会，但扎实的工作态度会为你积累好口碑。建议专注当下，避免冒进！'
    );
  } else if (career >= 60) {
    careerTexts.push(
      '今天土星在' + saturnSign + '的能量有点重，工作上可能会遇到一些小挑战。不要太着急，慢慢来，把眼前的事情做好就行。建议今天可以做一些简单的、确定的工作！',
      '事业运势一般，工作中的挑战增加。建议避免做重大决策，专注于手头确定的事务。困难时期培养的能力将是你未来的优势。建议调整心态，稳步前进！',
      '天体排列对事业不太友好，可能感到力不从心。调整心态，降低预期，把精力放在最核心的任务上。寻求前辈或同事的建议会有帮助。建议专注当下，避免冒进！'
    );
  } else if (career >= 50) {
    careerTexts.push(
      '今天土星在' + saturnSign + '对事业施加压力，可能遇到瓶颈或阻碍。这不是放弃的时候，而是调整策略、磨练技能的时机。坚持就是胜利。建议今天可以做一些整理和回顾的工作！',
      '今日事业运势偏低，工作中的挑战增加。建议避免做重大决策，专注于手头确定的事务。困难时期培养的能力将是你未来的优势。建议低调行事，减少风险！',
      '土星在' + saturnSign + '的能量比较重，工作上可能会感到有些吃力。不要给自己太大压力，先把最核心的事情做好。建议今天可以寻求前辈或同事的建议！'
    );
  } else {
    careerTexts.push(
      '今天星象对事业不太友好，建议低调行事。不要做重大决策，也不要开启新项目。适合整理和回顾过去的工作，为未来做准备。建议今天可以早点下班，好好休息一下！',
      '天体排列对事业不太友好，可能感到力不从心。调整心态，降低预期，把精力放在最核心的任务上。寻求前辈或同事的建议会有帮助。建议养精蓄锐，等待时机！',
      '今日事业运势很差，土星的压制让事情进展缓慢。建议避免做重大决策，专注于自我调整和内在建设。安全第一，保持接纳！'
    );
  }

  // 财运 - 结合金星和木星位置
  var wealthTexts: string[] = [];
  if (wealth >= 90) {
    wealthTexts.push(
      '今天木星在' + jupiterSign + '为你带来财运加持！金星的位置也特别给力！今天适合处理投资理财事务，可能会有意外之财。建议可以试试抽奖，娱乐为主不要上头！',
      '金星和木星的双重加持让你今天财运超棒！无论是正财还是偏财都有机会，但也要注意理性投资，不要因一时冲动而过度消费。建议今天可以整理一下财务！',
      '木星' + jupiterPhase + '，财源广进之象！适合开拓新的收入渠道，之前的投资可能开始产生回报。但高收益伴随高风险，仍需谨慎。建议保持理性，不要贪心！'
    );
  } else if (wealth >= 80) {
    wealthTexts.push(
      '今天木星在' + jupiterSign + '提供财运支持，金星的位置也不错！正财方面工作上可能有小惊喜，之前的努力开始看到成果。偏财方面适合试试抽奖，娱乐为主。建议今天可以做个简单的财务规划！',
      '财运很好，木星在' + jupiterSign + '提供有力支持。日常收入稳定，适合做长期理财规划。避免冲动消费，量入为出是今天的理财关键词。建议保持理性！',
      '金星位置有利，财务状况不错。这是一个适合做预算和理财规划的好日子，把注意力放在财务健康管理上。建议可以整理一下账单！'
    );
  } else if (wealth >= 70) {
    wealthTexts.push(
      '今天财运平稳，木星在' + jupiterSign + '提供温和支持。日常收入稳定，没有大的波动。适合做长期理财规划，不适合冒险投资。建议今天可以整理一下自己的财务状况！',
      '财运平稳，木星在' + jupiterSign + '提供温和支持。日常收入稳定，适合做长期理财规划。避免冲动消费，量入为出是今天的理财关键词。建议保持耐心！',
      '金星位置适中，财务状况没有太大波动。今日财运中规中矩，没有大起大落。稳健的理财策略最为适合，小额投资可考虑，大额支出建议再观望。建议顺其自然！'
    );
  } else if (wealth >= 60) {
    wealthTexts.push(
      '今天财运一般，土星在' + saturnSign + '有点压力。支出可能会比平时多一点，要注意控制消费欲望。投资方面保持保守策略，不要冒险。建议今天可以列一个消费清单！',
      '财运中等，土星在' + saturnSign + '对财务有一定压力。建议暂缓大额支出和投资决策，先把资金安全放在首位。今天适合清点财务、梳理账目。建议保持谨慎！',
      '今日财运一般，没有大的惊喜也没有大的意外。稳健的理财策略最为适合，大额支出建议再观望。建议量入为出！'
    );
  } else if (wealth >= 50) {
    wealthTexts.push(
      '今天土星在' + saturnSign + '对财务施加压力，支出可能超出预期。今天要特别控制消费欲望，避免冲动购物。投资方面保持保守策略。建议今天可以少花钱，多存钱！',
      '财运偏低，金星位置不太有利。建议暂缓大额支出和投资决策，先把资金安全放在首位。今天适合清点财务、梳理账目。建议低调行事！',
      '土星在' + saturnSign + '对财务施加压力，支出可能超出预期。守财为上，如有必要支出需再三考虑是否真的需要。建议保持谨慎！'
    );
  } else {
    wealthTexts.push(
      '今天土星在' + saturnSign + '对财务压力很大，建议不要做任何重大财务决策。投资方面保持保守，消费方面能省则省。今天适合整理一下自己的财务状况，为未来做规划。建议安全第一，不要冒险！',
      '财运很差，金星位置不利。建议暂缓大额支出和投资决策，先把资金安全放在首位。守财为上，如有必要支出需再三考虑是否真的需要。建议保持保守！',
      '今日不宜做重大财务决策，土星的压制让投资风险增大。安全第一，保持接纳。建议今天不要花钱！'
    );
  }

  // 健康运势 - 结合月亮和土星位置
  var healthTexts: string[] = [];
  if (health >= 90) {
    healthTexts.push(
      '今天月亮在' + moonSign + '为你注入充沛的精力！身体状态超好，充满活力！适合进行运动和户外活动。建议保持作息规律，让好状态持续！',
      '月亮在' + moonSign + '为你注入充沛的精力！身体状态良好，适合进行运动和户外活动。注意保持作息规律，让好状态持续。建议今天可以做一些自己喜欢的运动！',
      '今日身体能量充沛，太阳的有利位置让你充满活力。适合挑战高强度的运动或开始新的健身计划。保持积极的生活方式。建议多喝水，多运动！'
    );
  } else if (health >= 80) {
    healthTexts.push(
      '今天月亮在' + moonSign + '，身体状态不错！精力充沛，适合做一些轻度运动。建议保持规律的三餐和充足的休息，让好状态继续保持！',
      '健康运势很好。月亮在' + moonSign + '为你带来良好的能量。身体状态不错，适合进行适度运动。建议保持作息规律！',
      '今日身体能量良好，太阳的位置让你充满活力。适合做一些自己喜欢的运动。保持积极的生活方式。建议多喝水！'
    );
  } else if (health >= 70) {
    healthTexts.push(
      '今天健康运势平稳。月亮在' + moonSign + '，身体状态中等。适合做一些轻度运动，比如散步、瑜伽。建议保持规律的三餐和充足的休息！',
      '健康运势平稳。月亮在' + moonSign + '，注意情绪对睡眠质量的影响。建议适度运动，保持规律的三餐和充足的休息。建议保持耐心！',
      '身体状态中等，土星的轻微影响可能让你感到些许疲惫。今天不宜过度劳累，适当安排休息时间。散步和轻度运动是不错的选择。建议保持规律作息！'
    );
  } else if (health >= 60) {
    healthTexts.push(
      '今天健康运势一般。月亮在' + moonSign + '，可能会感到些许疲惫。不要太劳累，注意休息。建议早睡早起，保持规律的作息！',
      '健康运势一般。月亮的位置可能让你感到有些疲惫。今天不宜过度劳累，适当安排休息时间。建议多喝水，早点休息！',
      '身体状态一般，可能感到些许疲惫。今天不宜过度劳累，适当安排休息时间。建议保持规律作息，避免熬夜！'
    );
  } else if (health >= 50) {
    healthTexts.push(
      '今天土星在' + saturnSign + '对健康有一定影响，可能会感到疲惫。注意休息，不要太劳累。建议早睡早起，保持规律的作息。今天适合做一些轻松的事情！',
      '健康运势较差。土星在' + saturnSign + '的影响可能让你感到疲惫。注意休息，不要过度劳累。建议多喝水，早点休息！',
      '身体状态偏低，土星的影响可能让你感到疲惫。今天不宜过度劳累，适当安排休息时间。建议保持规律作息，避免熬夜！'
    );
  } else {
    healthTexts.push(
      '今天健康运势不太好，土星在' + saturnSign + '的影响比较明显。建议好好休息，不要太劳累。多喝水，早点睡觉。今天适合静养，为未来的日子蓄力！',
      '健康运势很差。土星在' + saturnSign + '的影响让你感到疲惫。注意休息，不要过度劳累。建议安全第一，保持接纳！',
      '身体状态很差，土星的压制让你感到疲惫。今天不宜过度劳累，适当安排休息时间。建议养精蓄锐，等待时机！'
    );
  }

  return {
    overall: overallTexts[Math.floor(rng() * overallTexts.length)],
    love: loveTexts[Math.floor(rng() * loveTexts.length)],
    career: careerTexts[Math.floor(rng() * careerTexts.length)],
    wealth: wealthTexts[Math.floor(rng() * wealthTexts.length)],
    health: healthTexts[Math.floor(rng() * healthTexts.length)]
  };
}

function getSignInfo(signName: string): any {
  for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
    if (ZODIAC_SIGNS[i].name === signName) {
      return ZODIAC_SIGNS[i];
    }
  }
  // 找不到返回默认值（白羊座）
  return ZODIAC_SIGNS[0];
}

function getProfessionalCompatibilitySections(sign1: string, sign2: string, score: number, aspectDesc: string, qualityDesc: string, elementCompat: string): any {
  var interpretation = '';
  var strengths = '';
  var challenges = '';
  var advice = '';
  
  // 根据分数生成各个部分
  if (score >= 90) {
    interpretation = `【${sign1}】与【${sign2}】是一对极具吸引力的灵魂伴侣组合！${aspectDesc}，${qualityDesc}。${elementCompat} 你们在一起会产生强烈的化学反应，无论是在感情中还是合作中都能碰撞出耀眼的火花。`;
    strengths = '你们是天造地设的一对！初次见面就能产生强烈的心灵感应，仿佛认识了很久。在相处中，你们能自然地理解对方的需求，无需过多言语就能达成默契。事业上能互相扶持，生活中能彼此照顾，是能共同成长的灵魂伴侣组合。你们的价值观高度一致，对未来的规划也不谋而合，在一起时总能感受到深深的归属感。';
    challenges = '即使如此契合，也需要给彼此一些私人空间。过度依赖可能会让双方在分离时感到不安，建议培养一些各自的兴趣爱好，保持独立的社交圈。偶尔也会因为太了解对方而忽视了表达爱意，记得时常给对方一些小惊喜，保持感情的新鲜感。不要把对方的付出视为理所当然，要常怀感恩之心。';
    advice = '保持初见时的新鲜感，定期安排约会之夜，一起尝试新事物——新餐厅、新运动、新旅行目的地。遇到分歧时，用幽默化解矛盾，不要让小事影响感情。记住，即使是灵魂伴侣，也需要用心经营。每天说一句"我爱你"，每天给对方一个拥抱，这些小细节能让感情持续升温。建立共同的生活仪式感，比如一起做早餐、一起看电影、一起规划未来。当对方遇到困难时，第一时间给予支持和鼓励，成为对方最坚实的后盾。珍惜在一起的每一刻，因为你们的缘分是如此珍贵。';
  } else if (score >= 80) {
    interpretation = `【${sign1}】与【${sign2}】的组合非常和谐！${aspectDesc}，${qualityDesc}。${elementCompat} 你们在性格上有很多共同之处，相处起来轻松自在，是非常有潜力的一对。`;
    strengths = '你们的组合非常和谐，性格上有很多契合点。在一起时总能感到轻松愉快，有聊不完的话题。你们能欣赏彼此的优点，包容对方的小缺点，是让周围人羡慕的一对。你们的生活节奏很合拍，能一起享受平静的时光，也能一起探索外面的世界。在朋友和家人眼中，你们是非常般配的一对。';
    challenges = '相处久了可能会进入平淡期，需要主动制造一些浪漫和惊喜。有时可能会因为太了解对方而忽视了表达爱意，记得时常告诉对方你的欣赏和感激。偶尔也会因为一些生活琐事产生摩擦，不要让这些小事积累成大问题。要保持对彼此的好奇心，不要觉得已经完全了解对方了。';
    advice = '定期一起旅行或参加新活动，给感情注入新鲜感——每年至少计划一次长途旅行，每季度安排一次短途出游。建立共同的生活目标，一起规划未来——买房、养宠物、学习新技能。学会在平凡的日子里发现彼此的闪光点，感恩对方的陪伴——每天睡前想想对方今天为你做的三件小事。制造专属的浪漫回忆，比如在重要纪念日准备惊喜，在对方生日时精心安排。多培养共同的兴趣爱好，一起运动、一起阅读、一起看电影。当对方工作忙碌时，给予理解和支持，不要抱怨陪伴时间少。保持独立的社交圈，有自己的朋友和爱好，这样在一起时会有更多话题可聊。';
  } else if (score >= 70) {
    interpretation = `【${sign1}】与【${sign2}】的组合有很好的成长基础！${aspectDesc}，${qualityDesc}。${elementCompat} 你们需要一点时间磨合，但只要双方都愿意付出，关系会越来越稳定。`;
    strengths = '你们有很好的互补性！对方身上有你缺少的特质，在一起能让彼此变得更完整。虽然需要一些磨合，但正是这些差异让关系充满新鲜感和成长空间。你们能从对方身上学到很多东西，拓展自己的视野。在关键时刻，你们能互相支持，成为彼此的依靠。';
    challenges = '初期可能会因为性格差异产生一些小摩擦，需要耐心磨合。有时可能会觉得对方不够理解自己，这时要主动沟通，不要让误会积累。生活习惯的不同也可能带来一些困扰，比如作息时间、消费观念、家务分工等。不要试图改变对方，而是要找到双方都能接受的折中方案。';
    advice = '多站在对方的角度思考问题，尝试用对方的方式看待世界——如果对方是内向的，试着享受安静的时光；如果对方是外向的，试着参加一些社交活动。给彼此一些适应和调整的时间，不要急于改变对方——设定合理的期望值，不要期待一蹴而就。庆祝你们的差异，因为正是这些不同让关系更有趣——把差异当成探索对方世界的机会，而不是障碍。建立健康的冲突解决机制，比如"吵架不过夜"，睡前一定要和好。学会用"我语句"表达感受，而不是指责对方——说"我觉得难过"而不是"你总是让我难过"。寻找共同的日常仪式，比如一起做饭、一起散步、一起睡前聊天。当对方做了让你欣赏的事情时，及时表达赞美，不要吝啬你的夸奖。给彼此一些私人空间，不要24小时黏在一起，有自己的时间和空间会让在一起的时光更美好。';
  } else if (score >= 60) {
    interpretation = `【${sign1}】与【${sign2}】的组合需要一些用心经营！${aspectDesc}，${qualityDesc}。${elementCompat} 你们在性格上有明显差异，但正是这些差异可以相互补充，让关系更有深度。`;
    strengths = '你们的组合有独特的挑战性，但也蕴含着巨大的成长潜力！对方会让你看到不同的世界，拓展你的视野。虽然需要努力，但克服困难后的感情会更加坚固。你们会从这段关系中学到很多，变得更成熟、更包容。这段经历会成为你人生中宝贵的财富。';
    challenges = '沟通可能会遇到障碍，需要花更多时间理解对方的想法。生活习惯和价值观的差异可能会导致分歧，需要找到双方都能接受的平衡点。有时可能会感到疲惫，想要放弃，这时候要想想当初为什么在一起。不要拿对方和别人比较，接受对方的独特性。';
    advice = '保持耐心，不要急于求成——好的关系也需要时间慢慢培养。学会倾听对方的观点，即使不同意也要尊重——设身处地地理解对方为什么会有这样的想法。寻找共同的目标和兴趣，作为关系的纽带——哪怕只有一个共同点，也要好好培养。记住，真正的爱包含接受和包容——接受对方本来的样子，而不是你希望他成为的样子。建立"沟通时间"，每周固定一个小时，专门用来坦诚交流，不玩手机，不分心。学习一些沟通技巧，比如先复述对方的话再表达自己的观点，确保真的理解了对方。当发生冲突时，先冷静10分钟再沟通，不要在气头上说伤人的话。主动承担自己的责任，不要把所有问题都推给对方。庆祝每一个小进步——哪怕只是一次没有吵架的沟通，也要给予肯定。记住，每一段关系都有困难时期，坚持过去就会看到彩虹。';
  } else {
    interpretation = `【${sign1}】与【${sign2}】的组合是一段深刻的成长之旅！${aspectDesc}，${qualityDesc}。${elementCompat} 你们可能会遇到不少摩擦，但不代表没有可能——相反，这可能是最能让你们成长的关系。`;
    strengths = '你们的组合虽然充满挑战，但也会带来最深刻的成长！这段关系会迫使你面对自己的盲点，突破舒适区。如果能一起克服困难，你们会成为彼此生命中最重要的人。这段经历会让你变得更强大、更慈悲、更懂得爱。你们的故事会成为激励他人的榜样。';
    challenges = '摩擦和争执可能会比较频繁，需要强大的情绪管理能力。有时可能会感到疲惫，想要放弃，这时候要想想当初为什么在一起。周围的人可能会不理解你们的关系，要做好心理准备。不要期待立刻看到改变，成长需要时间。';
    advice = '正视差异，不要试图改变对方，寻找双方都能接受的相处方式——真正的爱是接受，不是改造。建立健康的冲突解决机制，学会吵架后快速和好——约定"停战信号"，当一方喊出时，双方都要冷静下来。给彼此足够的个人空间，不要让感情成为束缚——有自己的生活、朋友、爱好，这样你们才能以更好的状态在一起。最重要的是，无论发生什么，都不要忘记爱的初衷——回想一下最初是什么让你们走到一起。考虑寻求专业帮助，如果自己解决不了，不要羞于找心理咨询师。练习感恩，每天写下对方让你感激的三件事，哪怕很小。学会自我关怀，照顾好自己才能更好地照顾关系。设定合理的期望，不要期待完美的关系，真实的关系有苦有甜。庆祝小胜利——每一次成功的沟通、每一次互相支持，都值得庆祝。记住，真正的英雄不是从不放弃的人，而是即使想放弃一百次，依然第一百零一次选择在一起的人。你们的关系可能比别人艰难，但也可能比别人更深刻、更珍贵。';
  }
  
  return {
    interpretation: interpretation,
    strengths: strengths,
    challenges: challenges,
    advice: advice
  };
}

function getPhaseDesc(planetName: string, planetLongitude: number, signLongitude: number): string {
  var angle = Math.abs(planetLongitude - signLongitude);
  if (angle > 180) angle = 360 - angle;
  if (angle < 10) return '与你的星座合相';
  if (angle < 30) return '与你的星座紧密相连';
  if (angle < 60) return '与你的星座形成半六分相';
  if (angle < 80) return '与你的星座形成六分相';
  if (angle < 100) return '与你的星座形成四分相';
  if (angle < 120) return '与你的星座形成三分相';
  if (angle < 150) return '与你的星座形成补十二分相';
  return '与你的星座对冲';
}


export function getCompatibility(sign1: string, sign2: string): any {
  // 获取两个星座的完整信息
  var sign1Info = getSignInfo(sign1);
  var sign2Info = getSignInfo(sign2);
  var index1 = getSignIndex(sign1);
  var index2 = getSignIndex(sign2);
  
  // 1. 计算基础分
  var baseScore = 50;
  
  // 2. 计算相位角度（基于星座索引，0-11）
  var angleDiff = Math.abs(index1 - index2) * 30; // 每个星座30度
  if (angleDiff > 180) angleDiff = 360 - angleDiff;
  
  var aspectScore = 0;
  var aspectDesc = '';
  
  if (angleDiff === 120) { // 三分相（同元素，传统最佳配对）
    aspectScore = 20;
    aspectDesc = '三分相，天然和谐';
  } else if (angleDiff === 60) { // 六分相（和谐元素）
    aspectScore = 12;
    aspectDesc = '六分相，互补性强';
  } else if (angleDiff === 0) { // 合相（同星座）
    aspectScore = 12;
    aspectDesc = '合相，能量共振';
  } else if (angleDiff === 90) { // 四分相（冲突元素）
    aspectScore = -12;
    aspectDesc = '四分相，需磨合';
  } else if (angleDiff === 180) { // 对分相（相反元素）
    aspectScore = -8;
    aspectDesc = '对分相，吸引但有张力';
  } else {
    // 其他角度：按距离分
    if (angleDiff < 45) {
      aspectScore = 5;
      aspectDesc = '相位和谐';
    } else if (angleDiff < 90) {
      aspectScore = 0;
      aspectDesc = '相位中性';
    } else if (angleDiff < 135) {
      aspectScore = -5;
      aspectDesc = '相位需调整';
    } else {
      aspectScore = -3;
      aspectDesc = '相位有张力';
    }
  }
  
  // 3. 计算模式兼容性分（本位/固定/变动）
  var quality1 = sign1Info.quality;
  var quality2 = sign2Info.quality;
  var qualityScore = 0;
  var qualityDesc = '';
  
  if (quality1 === quality2) {
    qualityScore = 10;
    qualityDesc = '同模式，能量协调';
  } else if (
    (quality1 === 'cardinal' && quality2 === 'fixed') ||
    (quality1 === 'fixed' && quality2 === 'cardinal') ||
    (quality1 === 'mutable' && quality2 === 'fixed') ||
    (quality1 === 'fixed' && quality2 === 'mutable') ||
    (quality1 === 'cardinal' && quality2 === 'mutable') ||
    (quality1 === 'mutable' && quality2 === 'cardinal')
  ) {
    qualityScore = 5;
    qualityDesc = '模式互补';
  } else {
    qualityScore = 0;
    qualityDesc = '模式中性';
  }
  
  // 4. 元素兼容性分
  var element1 = sign1Info.element;
  var element2 = sign2Info.element;
  var elementScore = 0;
  var elementCompat = getElementCompatibility(element1, element2);
  
  if (element1 === element2) {
    elementScore = 12;
  } else if (
    (element1 === 'fire' && element2 === 'air') ||
    (element1 === 'air' && element2 === 'fire') ||
    (element1 === 'earth' && element2 === 'water') ||
    (element1 === 'water' && element2 === 'earth')
  ) {
    elementScore = 8;
  } else if (
    (element1 === 'fire' && element2 === 'water') ||
    (element1 === 'water' && element2 === 'fire') ||
    (element1 === 'earth' && element2 === 'air') ||
    (element1 === 'air' && element2 === 'earth')
  ) {
    elementScore = -8;
  } else {
    elementScore = 0;
  }
  
  // 5. 综合计算最终分
  var score = baseScore + aspectScore + qualityScore + elementScore;
  
  // 确保分数在合理范围内（20-99）
  score = Math.max(20, Math.min(99, Math.round(score)));
  
  var sections = getProfessionalCompatibilitySections(sign1, sign2, score, aspectDesc, qualityDesc, elementCompat);
  
  var result = {
    score: score,
    aspectDesc: aspectDesc,
    qualityDesc: qualityDesc,
    elementCompat: elementCompat,
    interpretation: sections.interpretation,
    strengths: sections.strengths,
    challenges: sections.challenges,
    advice: sections.advice,
    description: sections.interpretation + '\n\n' + sections.strengths + '\n\n' + sections.challenges + '\n\n' + sections.advice,
    details: getCompatibilityDetails(sign1, sign2, score)
  };

  return result;
}



function getCompatibilityScore(sign1: string, sign2: string): number {
  // 获取两个星座的完整信息
  var sign1Info = getSignInfo(sign1);
  var sign2Info = getSignInfo(sign2);
  var index1 = getSignIndex(sign1);
  var index2 = getSignIndex(sign2);
  
  // 1. 计算基础分
  var baseScore = 50;
  
  // 2. 计算相位角度（基于星座索引，0-11）
  var angleDiff = Math.abs(index1 - index2) * 30; // 每个星座30度
  if (angleDiff > 180) angleDiff = 360 - angleDiff;
  
  var aspectScore = 0;
  
  if (angleDiff === 120) { // 三分相（同元素，传统最佳配对）
    aspectScore = 20;
  } else if (angleDiff === 60) { // 六分相（和谐元素）
    aspectScore = 12;
  } else if (angleDiff === 0) { // 合相（同星座）
    aspectScore = 12;
  } else if (angleDiff === 90) { // 四分相（冲突元素）
    aspectScore = -12;
  } else if (angleDiff === 180) { // 对分相（相反元素）
    aspectScore = -8;
  } else {
    // 其他角度：按距离分
    if (angleDiff < 45) {
      aspectScore = 5;
    } else if (angleDiff < 90) {
      aspectScore = 0;
    } else if (angleDiff < 135) {
      aspectScore = -5;
    } else {
      aspectScore = -3;
    }
  }
  
  // 3. 计算模式兼容性分（本位/固定/变动）
  var quality1 = sign1Info.quality;
  var quality2 = sign2Info.quality;
  var qualityScore = 0;
  
  if (quality1 === quality2) {
    qualityScore = 10;
  } else if (
    (quality1 === 'cardinal' && quality2 === 'fixed') ||
    (quality1 === 'fixed' && quality2 === 'cardinal') ||
    (quality1 === 'mutable' && quality2 === 'fixed') ||
    (quality1 === 'fixed' && quality2 === 'mutable') ||
    (quality1 === 'cardinal' && quality2 === 'mutable') ||
    (quality1 === 'mutable' && quality2 === 'cardinal')
  ) {
    qualityScore = 5;
  } else {
    qualityScore = 0;
  }
  
  // 4. 元素兼容性分
  var element1 = sign1Info.element;
  var element2 = sign2Info.element;
  var elementScore = 0;
  
  if (element1 === element2) {
    elementScore = 12;
  } else if (
    (element1 === 'fire' && element2 === 'air') ||
    (element1 === 'air' && element2 === 'fire') ||
    (element1 === 'earth' && element2 === 'water') ||
    (element1 === 'water' && element2 === 'earth')
  ) {
    elementScore = 8;
  } else if (
    (element1 === 'fire' && element2 === 'water') ||
    (element1 === 'water' && element2 === 'fire') ||
    (element1 === 'earth' && element2 === 'air') ||
    (element1 === 'air' && element2 === 'earth')
  ) {
    elementScore = -8;
  } else {
    elementScore = 0;
  }
  
  // 5. 综合计算最终分
  var score = baseScore + aspectScore + qualityScore + elementScore;
  
  // 确保分数在合理范围内（20-99）
  score = Math.max(20, Math.min(99, Math.round(score)));
  
  return score;
}

function getTop3Matches(sign: string): string[] {
  // 计算和所有其他星座的配对分数
  var matches: { sign: string; score: number }[] = [];
  
  for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
    var otherSign = ZODIAC_SIGNS[i].name;
    if (otherSign === sign) continue; // 跳过自己
    var score = getCompatibilityScore(sign, otherSign);
    matches.push({ sign: otherSign, score: score });
  }
  
  // 按分数从高到低排序
  matches.sort(function(a, b) {
    return b.score - a.score;
  });
  
  // 取前3个
  var top3 = matches.slice(0, 3);
  
  // 只返回星座名字
  return top3.map(function(m) { return m.sign; });
}

function getCompatibilityDetails(sign1: string, sign2: string, score: number): any {
  var loveDesc, commDesc, trustDesc, growthDesc;
  
  if (score >= 90) {
    loveDesc = '爱情方面：你们的爱情如同童话故事般美好！初见时就能感受到强烈的化学反应，眼神交汇的瞬间仿佛时间静止。在一起时总有说不完的话，即使沉默也不会感到尴尬。肢体接触自然而甜蜜，牵手、拥抱都能感受到对方的爱意。性生活和谐美满，能很好地满足彼此的需求。';
    commDesc = '沟通方面：你们的沟通异常顺畅！一个眼神、一个动作，对方就能明白你的意思。即使有不同意见，也能通过理性讨论达成共识。你们愿意倾听对方的想法，尊重彼此的观点，不会把自己的意志强加给对方。遇到问题时，会一起面对，而不是互相指责。';
    trustDesc = '信任方面：你们的信任基础非常牢固！彼此都有很强的安全感，不会轻易怀疑对方。即使对方晚归或与异性交往，也能给予充分的信任。你们会坦诚分享自己的过去、现在和未来，不会隐瞒重要事情。这种相互信任让关系非常稳定。';
    growthDesc = '成长方面：你们是彼此最好的成长伙伴！对方能激发你最好的一面，让你变得更优秀。在事业上互相支持，在生活中彼此鼓励。一起学习新技能，一起探索新领域，共同成长进步。你们的关系不是彼此的束缚，而是让双方都能展翅高飞的动力。';
  } else if (score >= 80) {
    loveDesc = '爱情方面：你们的爱情甜蜜而稳定！在一起时总是充满欢声笑语，能把平凡的日子过得有滋有味。你们懂得制造浪漫，会记得重要的纪念日，给对方惊喜。感情虽然不是轰轰烈烈，但细水长流的温暖更让人珍惜。性生活和谐，能彼此满足。';
    commDesc = '沟通方面：你们的沟通很顺畅！大多数时候都能理解对方的意思，有良好的对话习惯。遇到分歧时，会坐下来好好谈，不会让矛盾升级。你们愿意分享自己的感受，也会认真倾听对方的想法。偶尔可能会有误解，但都能及时澄清。';
    trustDesc = '信任方面：你们的信任度很高！彼此都很放心对方，不会无端猜疑。你们会给对方一定的私人空间，不会过度干涉。重要的事情会商量着来，不会瞒着对方做决定。虽然不是百分百毫无保留，但已经建立了坚实的信任基础。';
    growthDesc = '成长方面：你们能互相促进成长！对方身上有你欣赏的优点，能潜移默化地影响你变得更好。在对方遇到困难时，会给予支持和鼓励。一起设定目标，一起努力实现。你们的关系让双方都有动力成为更好的自己，共同进步。';
  } else if (score >= 70) {
    loveDesc = '爱情方面：你们的爱情有苦有甜，真实而动人！初期可能需要一些时间找到相处的节奏，但随着了解加深，感情会越来越深厚。你们有自己表达爱的方式，虽然有时会让对方误解，但心意是真诚的。需要多学习对方的爱的语言，让爱意更好地传达。性生活需要一些磨合，但会越来越好。';
    commDesc = '沟通方面：你们的沟通需要一些磨合！有时可能会鸡同鸭讲，觉得对方不理解自己。但只要愿意花时间，学习对方的沟通方式，情况会改善。建议多使用"我语句"表达感受，而不是指责对方。耐心倾听，不打断对方，让沟通更顺畅。';
    trustDesc = '信任方面：你们的信任需要逐步建立！初期可能会有一些保留，不会完全敞开心扉。但随着时间推移，感受到对方的真诚，信任会慢慢建立。不要急着要求对方完全信任你，用行动证明自己值得信赖。诚实是建立信任的基石。';
    growthDesc = '成长方面：你们能从对方身上学到很多！对方的不同视角能让你看到不同的世界，拓展你的视野。虽然有时会因为差异产生摩擦，但正是这些差异让你有机会突破自己的局限。保持开放的心态，把差异当成成长的机会，你们都会变得更成熟。';
  } else if (score >= 60) {
    loveDesc = '爱情方面：你们的爱情需要更多的用心经营！表达爱意的方式可能大不相同，容易让对方感受不到爱。需要主动学习对方的爱的语言，用对方需要的方式表达关心。不要把对方的付出视为理所当然，时常表达感激。多创造共同的美好回忆，给感情升温。';
    commDesc = '沟通方面：你们的沟通面临一些挑战！经常会有误解，需要反复澄清。建议每次沟通时确认对方是否真的理解了你的意思。不要带着情绪沟通，先冷静下来再谈。学习用对方能接受的方式表达，而不是只图自己说得痛快。耐心是关键。';
    trustDesc = '信任方面：你们的信任比较脆弱！容易因为一些小事产生怀疑。需要多给对方一些安全感，做不到的事情不要轻易承诺，承诺了就要做到。及时回应对方的疑虑，不要让猜测发酵。透明和诚实是重建信任的最好方式。';
    growthDesc = '成长方面：这段关系会给你带来深刻的成长！虽然过程可能有些痛苦，但你会学会很多东西。你会更了解自己，也会更懂得如何与不同的人相处。把每一次冲突都当成学习的机会，你会变得更成熟、更包容。这段经历会让你成为更好的自己。';
  } else {
    loveDesc = '爱情方面：你们的爱情之路比较坎坷！表达爱的方式差异很大，容易让对方感受不到爱意。需要非常主动地去了解对方的需求，用对方能接受的方式表达爱。不要期待对方主动改变，先从自己做起。每一点小小的努力都很重要，不要放弃。';
    commDesc = '沟通方面：你们的沟通非常困难！经常是鸡同鸭讲，互相不理解。建议学习一些沟通技巧，比如先倾听再表达，用"我语句"代替指责。不要在情绪激动时沟通，先冷静下来。如果实在无法直接沟通，可以尝试通过第三方或文字方式表达。';
    trustDesc = '信任方面：你们的信任几乎没有建立！需要非常大的努力才能让对方信任你。不要有任何欺骗，哪怕是善意的谎言也可能毁掉仅存的信任。用行动说话，说到做到。信任的重建需要时间，要有耐心，不要急着求回报。';
    growthDesc = '成长方面：这段关系会给你带来最深刻的成长！它会迫使你面对自己不愿意面对的问题，突破自己的舒适区。虽然过程非常痛苦，但成长也是最大的。如果你能坚持下来，你会变成一个更强大、更包容、更懂得爱的人。这段经历会成为你人生中宝贵的财富。';
  }
  
  var details: Record<string, any> = {
    love: { score: Math.max(30, Math.min(99, Math.round(score * (0.8 + Math.random() * 0.4)))), description: loveDesc },
    communication: { score: Math.max(30, Math.min(99, Math.round(score * (0.8 + Math.random() * 0.4)))), description: commDesc },
    trust: { score: Math.max(30, Math.min(99, Math.round(score * (0.8 + Math.random() * 0.4)))), description: trustDesc },
    growth: { score: Math.max(30, Math.min(99, Math.round(score * (0.8 + Math.random() * 0.4)))), description: growthDesc }
  };
  
  return details;
}

export function generateCelestialEvents(date?: Date): any[] {
  var today = date || new Date();
  var events: any[] = [];

  // 检查水星逆行
  var JD = dateToJulianDay(today);
  var T = julianDayToT(JD);
  var mercuryRetro = isPlanetRetrograde('水星', T);
  if (mercuryRetro) {
    events.push({
      type: 'retrograde',
      planet: '水星',
      title: '水星逆行',
      description: '水星逆行期间，沟通、交通和电子设备可能受到影响。注意备份重要数据，避免签署重要合同。',
      date: formatDate(today),
      impact: '沟通、出行、电子设备',
      severity: 'high'
    });
  }

  // 检查月相
  var sunLon = calcSunLongitude(T);
  var moonLon = calcMoonLongitude(T);
  var moonPhase = normalizeDeg(moonLon - sunLon);

  if (Math.abs(moonPhase) < 15 || Math.abs(moonPhase - 360) < 15) {
    events.push({
      type: 'newmoon',
      title: '新月',
      description: '新月象征新的开始，适合制定计划和播种愿望。能量内敛，适合内省和冥想。',
      date: formatDate(today),
      impact: '新计划、愿望',
      severity: 'medium'
    });
  } else if (Math.abs(moonPhase - 180) < 15) {
    events.push({
      type: 'fullmoon',
      title: '满月',
      description: '满月象征收获和完成，事情往往达到高潮。情绪波动较大，适合释放和完成。',
      date: formatDate(today),
      impact: '情绪、收获',
      severity: 'medium'
    });
  }

  // 检查行星合相
  var planets = ['金星', '火星', '木星', '土星'];
  for (var i = 0; i < planets.length; i++) {
    for (var j = i + 1; j < planets.length; j++) {
      var lon1 = calcPlanetLongitude(planets[i], T);
      var lon2 = calcPlanetLongitude(planets[j], T);
      var diff = Math.abs(lon1 - lon2);
      if (diff > 180) diff = 360 - diff;
      if (diff < 3) {
        events.push({
          type: 'conjunction',
          title: planets[i] + '合' + planets[j],
          description: planets[i] + '与' + planets[j] + '相合，两颗行星的能量融合，带来特殊的影响和机遇。',
          date: formatDate(today),
          impact: PLANETS.find(function(p: any) { return p.name === planets[i]; })?.significance + ' + ' + PLANETS.find(function(p: any) { return p.name === planets[j]; })?.significance,
          severity: 'medium'
        });
      }
    }
  }

  // 如果没有特殊天象，生成一般性事件
  if (events.length === 0) {
    events.push({
      type: 'normal',
      title: '星象平稳',
      description: '当前天象较为平稳，没有显著的行星逆行或特殊相位。适合按计划行事，保持日常节奏。',
      date: formatDate(today),
      impact: '日常生活',
      severity: 'low'
    });
  }

  return events;
}

export function generateBirthChart(birthDate: string, birthTime: string, latitude?: number, longitude?: number): any {
  var dateStr = birthDate.replace(/-/g, '/') + ' ' + (birthTime || '12:00');
  var date = new Date(dateStr);
  var JD = dateToJulianDay(date);
  var planets = getAllPlanetPositions(date);

  var lst = calcSiderealTime(JD, longitude || 116.4074);
  var ascendant = calcAscendant(lst, latitude || 39.9042);
  var midheaven = calcMidheaven(lst);

  var houses = calcPlacidusHouses(ascendant, midheaven, latitude || 39.9042);

  for (var p = 0; p < planets.length; p++) {
    var houseFound = -1;
    for (var h = 0; h < 12; h++) {
      var hCurrent = houses[h];
      var hNext = houses[(h + 1) % 12];
      if (hCurrent < hNext) {
        if (planets[p].longitude >= hCurrent && planets[p].longitude < hNext) {
          houseFound = h;
          break;
        }
      } else {
        if (planets[p].longitude >= hCurrent || planets[p].longitude < hNext) {
          houseFound = h;
          break;
        }
      }
    }
    planets[p].house = houseFound === -1 ? 0 : houseFound + 1;
  }

  var aspects: any[] = [];
  var aspectTypes = [
    { type: 'conjunction', angle: 0, orb: 8 },
    { type: 'sextile', angle: 60, orb: 6 },
    { type: 'square', angle: 90, orb: 7 },
    { type: 'trine', angle: 120, orb: 8 },
    { type: 'opposition', angle: 180, orb: 8 }
  ];

  for (var i = 0; i < planets.length; i++) {
    for (var j = i + 1; j < planets.length; j++) {
      var diff = Math.abs(planets[i].longitude - planets[j].longitude);
      if (diff > 180) diff = 360 - diff;

      for (var a = 0; a < aspectTypes.length; a++) {
        var aspect = aspectTypes[a];
        if (Math.abs(diff - aspect.angle) <= aspect.orb) {
          aspects.push({
            planet1: planets[i].planet,
            planet2: planets[j].planet,
            type: aspect.type,
            angle: aspect.angle,
            orb: diff - aspect.angle
          });
          break;
        }
      }
    }
  }

  return {
    planets: planets,
    houses: houses,
    ascendant: ascendant,
    midheaven: midheaven,
    aspects: aspects
  };
}

export function formatDate(date: Date): string {
  var d = new Date(date);
  var year = d.getFullYear();
  var month = d.getMonth() + 1;
  var day = d.getDate();
  return year + '-' + (month < 10 ? '0' + month : '' + month) + '-' + (day < 10 ? '0' + day : '' + day);
}

// 根据分数获取分数段字符串
export function getScoreRange(score: number): string {
  if (score >= 90) return '90-100'
  if (score >= 80) return '80-89'
  if (score >= 70) return '70-79'
  if (score >= 60) return '60-69'
  if (score >= 50) return '50-59'
  return '0-49'
}

// Namespace export for compatibility with pages that import { astrology }
export const astrology = {
  dateToJulianDay,
  julianDayToT,
  calcSunLongitude,
  calcMoonLongitude,
  calcPlanetLongitude,
  calcSiderealTime,
  calcAscendant,
  calcMidheaven,
  calcPlacidusHouses,
  seededRandom,
  getAllPlanetPositions,
  generateHoroscopeData,
  getCompatibility,
  generateCelestialEvents,
  generateBirthChart,
  formatDate,
  getSignByDate,
  getZodiacSignByDate: getSignByDate,
  getTarotLibrary,
  drawTarotCards,
  interpretTarotReading,
  getLearnArticles,
  getHoroscope: generateHoroscopeData,
  getUpcomingEvents: generateCelestialEvents,
  getCurrentPlanetPositions: getAllPlanetPositions,
  getBirthChart: generateBirthChart,
  getScoreRange,
}

// Additional methods used by pages
export function getSignByDate(dateStr: string): any {
  var d = new Date(dateStr.replace(/-/g, '/'))
  var month = d.getMonth() + 1
  var day = d.getDate()
  for (var i = 0; i < ZODIAC_SIGNS.length; i++) {
    var sign = ZODIAC_SIGNS[i]
    var parts = sign.dateRange.split('-')
    var startParts = parts[0].trim().split('.')
    var endParts = parts[1].trim().split('.')
    var startMonth = parseInt(startParts[0])
    var startDay = parseInt(startParts[1])
    var endMonth = parseInt(endParts[0])
    var endDay = parseInt(endParts[1])
    if (startMonth === endMonth) {
      if (month === startMonth && day >= startDay && day <= endDay) return sign
    } else if (startMonth < endMonth) {
      if ((month === startMonth && day >= startDay) || (month === endMonth && day <= endDay)) return sign
    } else {
      if ((month === startMonth && day >= startDay) || (month === endMonth && day <= endDay)) return sign
    }
  }
  return ZODIAC_SIGNS[0]
}

export const getZodiacSignByDate = getSignByDate

// Tarot card library (78 cards: 22 Major + 56 Minor Arcana)
var TAROT_CARDS = [
  // ==================== Major Arcana (大阿尔卡那) ====================
  { id: 0, name: '愚者', nameEn: 'The Fool', suit: 'major', suitName: '大阿卡纳', symbol: '🌟', keywords: '新的开始、自由、冒险', upright: '新的开始、自由、冒险精神、天真无邪', reversed: '鲁莽、不计后果、缺乏方向、幼稚', meaningUpright: '新的旅程即将开启，充满无限可能。保持纯真和勇气，敢于跳出舒适圈。', meaningReversed: '可能过于冲动或缺乏计划，需要在冒险与谨慎间找到平衡。', advice: '勇敢迈出第一步，但记得带上智慧' },
  { id: 1, name: '魔术师', nameEn: 'The Magician', suit: 'major', suitName: '大阿卡纳', symbol: '✨', keywords: '创造力、技能、自信', upright: '创造力、技能、自信、意志力', reversed: '欺骗、缺乏行动力、才能未被发挥', meaningUpright: '你拥有实现目标所需的一切资源，将创意转化为行动的时机已到。', meaningReversed: '可能在浪费天赋或被表象迷惑，需要诚实面对自己的能力。', advice: '你已经拥有所需的工具，是时候行动了' },
  { id: 2, name: '女祭司', nameEn: 'The High Priestess', suit: 'major', suitName: '大阿卡纳', symbol: '🌙', keywords: '直觉、神秘、内在智慧', upright: '直觉、神秘、内在智慧、潜意识', reversed: '忽视直觉、表面化、秘密被揭示', meaningUpright: '倾听内心的声音，潜意识的智慧正在引导你。保持静默，答案会自然浮现。', meaningReversed: '可能忽视了直觉的提示，或过度依赖外在信息而忽略内在感受。', advice: '倾听内心的声音，答案就在心中' },
  { id: 3, name: '女皇', nameEn: 'The Empress', suit: 'major', suitName: '大阿卡纳', symbol: '👑', keywords: '丰饶、母性、创造力', upright: '丰饶、母性、自然、创造力', reversed: '依赖、过度保护、创造力受阻', meaningUpright: '丰收与成长的时期，创造力旺盛，生活充满温暖与美好。', meaningReversed: '可能过度付出而忽略自身需求，或在物质享受中迷失。', advice: '善待自己，享受生活的美好' },
  { id: 4, name: '皇帝', nameEn: 'The Emperor', suit: 'major', suitName: '大阿卡纳', symbol: '🏛️', keywords: '权威、秩序、领导力', upright: '权威、结构、秩序、领导力', reversed: '专制、僵化、控制欲过强', meaningUpright: '稳定的结构和秩序带来安全感，是展现领导力的好时机。', meaningReversed: '可能过于固执或控制欲太强，需要学会灵活和授权。', advice: '建立秩序，但保持灵活性' },
  { id: 5, name: '教皇', nameEn: 'The Hierophant', suit: 'major', suitName: '大阿卡纳', symbol: '📿', keywords: '传统、信仰、指导', upright: '传统、信仰、指导、教育', reversed: '教条主义、反叛、自由思考', meaningUpright: '从传统和导师那里获得智慧和指引，精神世界正在成长。', meaningReversed: '可能过于依赖教条，或需要打破陈规寻找自己的道路。', advice: '在传统与创新间寻找平衡' },
  { id: 6, name: '恋人', nameEn: 'The Lovers', suit: 'major', suitName: '大阿卡纳', symbol: '💕', keywords: '爱情、选择、和谐', upright: '爱情、选择、和谐、价值观', reversed: '失衡、错误选择、价值观冲突', meaningUpright: '面临重要的选择，尤其是感情方面。遵从内心，选择真正契合的。', meaningReversed: '可能在选择中犹豫不决，或价值观与现实产生冲突。', advice: '遵从内心做出选择' },
  { id: 7, name: '战车', nameEn: 'The Chariot', suit: 'major', suitName: '大阿卡纳', symbol: '⚡', keywords: '意志力、胜利、决心', upright: '意志力、胜利、决心、控制', reversed: '失去方向、失控、攻击性', meaningUpright: '凭借坚定的意志和决心，你将克服障碍取得胜利。', meaningReversed: '可能方向不明或内心冲突，需要重新找到前进的目标。', advice: '坚定信念，勇往直前' },
  { id: 8, name: '力量', nameEn: 'Strength', suit: 'major', suitName: '大阿卡纳', symbol: '🦁', keywords: '勇气、内在力量、耐心', upright: '勇气、内在力量、耐心、柔和', reversed: '自我怀疑、脆弱、缺乏自制', meaningUpright: '真正的力量来自内心的平静与温柔，以柔克刚。', meaningReversed: '可能缺乏自信或容易失控，需要培养内在的坚韧。', advice: '用温柔的力量面对挑战' },
  { id: 9, name: '隐者', nameEn: 'The Hermit', suit: 'major', suitName: '大阿卡纳', symbol: '🏔️', keywords: '内省、智慧、独处', upright: '内省、智慧、独处、指引', reversed: '孤立、逃避、固执己见', meaningUpright: '独处和反思的时期，在静默中寻找人生的真谛。', meaningReversed: '可能过度封闭自己，或用独处来逃避现实问题。', advice: '暂时远离喧嚣，深入思考' },
  { id: 10, name: '命运之轮', nameEn: 'Wheel of Fortune', suit: 'major', suitName: '大阿卡纳', symbol: '🎡', keywords: '转变、机遇、命运', upright: '转变、机遇、命运循环', reversed: '逆境、抗拒改变、厄运', meaningUpright: '命运的齿轮正在转动，好运即将降临，抓住机遇。', meaningReversed: '可能正处于低谷期，但一切都会过去，顺应变化。', advice: '接受变化，抓住机遇' },
  { id: 11, name: '正义', nameEn: 'Justice', suit: 'major', suitName: '大阿卡纳', symbol: '⚖️', keywords: '公正、真相、因果', upright: '公正、真相、因果、平衡', reversed: '不公、逃避责任、偏见', meaningUpright: '公正的审判即将到来，付出与回报将成正比。', meaningReversed: '可能感到不公或需要面对自己逃避的责任。', advice: '公正对待每件事，承担应尽责任' },
  { id: 12, name: '倒吊人', nameEn: 'The Hanged Man', suit: 'major', suitName: '大阿卡纳', symbol: '🔄', keywords: '牺牲、等待、新视角', upright: '牺牲、等待、新视角、放下', reversed: '拖延、无谓牺牲、抗拒放手', meaningUpright: '换个角度看问题，在等待中获得新的领悟。放下执念。', meaningReversed: '可能陷入了无意义的等待，或不愿做出必要的牺牲。', advice: '换个角度看问题，学会放下' },
  { id: 13, name: '死神', nameEn: 'Death', suit: 'major', suitName: '大阿卡纳', symbol: '🦋', keywords: '结束、转变、重生', upright: '结束、转变、重生、放下过去', reversed: '抗拒变化、停滞、恐惧结束', meaningUpright: '旧的篇章即将结束，新的轮回即将开始。这不是死亡而是蜕变。', meaningReversed: '可能不愿接受必要的结束，或在变化中挣扎。', advice: '旧的不去新的不来，拥抱改变' },
  { id: 14, name: '节制', nameEn: 'Temperance', suit: 'major', suitName: '大阿卡纳', symbol: '🏺', keywords: '平衡、适度、耐心', upright: '平衡、适度、耐心、调和', reversed: '失衡、过度、缺乏耐心', meaningUpright: '在对立中找到和谐，以耐心和节制实现内心的平衡。', meaningReversed: '可能走了极端，或无法调和矛盾的力量。', advice: '保持中庸之道，不急不躁' },
  { id: 15, name: '恶魔', nameEn: 'The Devil', suit: 'major', suitName: '大阿卡纳', symbol: '⛓️', keywords: '束缚、欲望、诱惑', upright: '束缚、欲望、物质主义、诱惑', reversed: '解放、突破限制、觉醒', meaningUpright: '可能被物质欲望或不良习惯束缚，需要审视自己的执念。', meaningReversed: '正从束缚中挣脱，觉醒和解放的时机已到。', advice: '审视什么在束缚你，寻找突破' },
  { id: 16, name: '塔', nameEn: 'The Tower', suit: 'major', suitName: '大阿卡纳', symbol: '🌩️', keywords: '突变、崩塌、启示', upright: '突变、崩塌、启示、解放', reversed: '恐惧变化、逃避灾难、延迟崩塌', meaningUpright: '突如其来的变化打破现有结构，但崩塌中蕴含着重建的契机。', meaningReversed: '可能在逃避不可避免的变革，或恐惧中拖延。', advice: '废墟中重建，危机也是转机' },
  { id: 17, name: '星星', nameEn: 'The Star', suit: 'major', suitName: '大阿卡纳', symbol: '⭐', keywords: '希望、灵感、治愈', upright: '希望、灵感、宁静、治愈', reversed: '失去信心、绝望、断开连接', meaningUpright: '暴风雨后的宁静，希望之光重新照亮前路，身心正在疗愈。', meaningReversed: '可能暂时失去了希望，或与内在的灵感断开了连接。', advice: '保持希望，星光终会照亮前路' },
  { id: 18, name: '月亮', nameEn: 'The Moon', suit: 'major', suitName: '大阿卡纳', symbol: '🌕', keywords: '幻象、恐惧、直觉', upright: '幻象、恐惧、潜意识、直觉', reversed: '释放恐惧、真相显现、走出迷雾', meaningUpright: '事物并非表面所见，潜意识中有需要面对的恐惧和幻象。', meaningReversed: '迷雾正在散去，真相逐渐浮现，恐惧开始消散。', advice: '面对恐惧，追寻真相' },
  { id: 19, name: '太阳', nameEn: 'The Sun', suit: 'major', suitName: '大阿卡纳', symbol: '☀️', keywords: '成功、快乐、光明', upright: '成功、快乐、活力、光明', reversed: '暂时的挫折、自信不足、快乐延迟', meaningUpright: '光明和温暖的时期，成功与快乐触手可及，一切都在向好的方向发展。', meaningReversed: '快乐可能被乌云暂时遮蔽，但阳光仍在，只是需要等待。', advice: '阳光终会到来，保持积极' },
  { id: 20, name: '审判', nameEn: 'Judgement', suit: 'major', suitName: '大阿卡纳', symbol: '📯', keywords: '觉醒、重生、反思', upright: '觉醒、重生、反思、召唤', reversed: '自我怀疑、拒绝反思、无法释怀', meaningUpright: '灵魂的召唤已经响起，是时候反思过去、迎接新的开始了。', meaningReversed: '可能不愿面对过去的错误，或无法从自我怀疑中走出来。', advice: '正视过去，迎接新的召唤' },
  { id: 21, name: '世界', nameEn: 'The World', suit: 'major', suitName: '大阿卡纳', symbol: '🌍', keywords: '完成、成就、圆满', upright: '完成、成就、圆满、旅行', reversed: '未完成、缺乏闭合、半途而废', meaningUpright: '一个重要的循环即将完成，成就感与圆满感油然而生。', meaningReversed: '可能差一步就能到达终点，或缺少一个了结。', advice: '一个循环即将完成，准备迎接新的开始' },

  // ==================== Wands (权杖) - Fire Element ====================
  { id: 22, name: '权杖Ace', nameEn: 'Ace of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '灵感、新机遇、创造力', upright: '灵感的火花、新的创业机会、创造力的迸发', reversed: '创意受阻、机会流失、缺乏动力', meaningUpright: '一股强大的创造能量正在涌来，新的项目或冒险即将开始。抓住这股热情！', meaningReversed: '灵感可能暂时枯竭，或错过了某个重要的机会。', advice: '追随内心的热情，大胆行动' },
  { id: 23, name: '权杖二', nameEn: 'Two of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '规划、决策、远见', upright: '战略规划、果断决策、对未来有远见', reversed: '犹豫不决、缺乏规划、安于现状', meaningUpright: '站在决策的十字路口，拥有清晰的目标和规划将带来成功。', meaningReversed: '可能过于保守或缺乏明确方向，不敢迈出关键一步。', advice: '制定清晰的计划，勇敢执行' },
  { id: 24, name: '权杖三', nameEn: 'Three of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '扩展、远见、进展', upright: '事业扩展、远航、计划初见成效', reversed: '进展受阻、缺乏远见、计划落空', meaningUpright: '你播下的种子开始发芽，前景光明，继续坚持方向。', meaningReversed: '可能遭遇延迟或计划不如预期，需要调整策略。', advice: '保持耐心，等待成果成熟' },
  { id: 25, name: '权杖四', nameEn: 'Four of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '庆祝、和谐、归属', upright: '庆典、家庭和谐、安定的归属感', reversed: '家庭矛盾、缺乏安全感、取消庆典', meaningUpright: '一个值得庆祝的时刻，家庭和睦，生活安定而温馨。', meaningReversed: '可能家中存在不和谐，或缺乏归属感和安全感。', advice: '珍惜眼前的幸福，与亲近的人分享喜悦' },
  { id: 26, name: '权杖五', nameEn: 'Five of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '竞争、冲突、挑战', upright: '激烈的竞争、意见分歧、通过挑战成长', reversed: '冲突缓和、逃避竞争、避免对抗', meaningUpright: '竞争中磨砺自己，不同的声音虽然刺耳但能促进成长。', meaningReversed: '可能选择逃避竞争，或冲突正在逐渐平息。', advice: '在竞争中学习，冲突中寻找共识' },
  { id: 27, name: '权杖六', nameEn: 'Six of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '胜利、认可、荣耀', upright: '胜利归来、获得认可、众望所归', reversed: '失败、缺乏认可、自负骄傲', meaningUpright: '你的努力终于得到了回报和认可，享受属于你的荣耀时刻。', meaningReversed: '可能因为骄傲而失去支持，或未能获得预期的认可。', advice: '享受成功的同时保持谦逊' },
  { id: 28, name: '权杖七', nameEn: 'Seven of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '防御、坚持、立场', upright: '坚守立场、以一敌众、不畏挑战', reversed: '放弃立场、不堪重负、屈服于压力', meaningUpright: '面对众多反对仍然坚持自己的信念，你的坚持终将被证明是正确的。', meaningReversed: '可能感到力不从心，或在压力下放弃了自己的立场。', advice: '坚持你认为对的事情，不要轻易妥协' },
  { id: 29, name: '权杖八', nameEn: 'Eight of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '速度、行动、进展', upright: '快速进展、消息传来、行动加速', reversed: '延迟、阻碍、计划搁置', meaningUpright: '事态发展迅速，好消息即将传来，抓住这股势头快速行动。', meaningReversed: '可能进展不如预期般顺利，或需要等待更好的时机。', advice: '趁势而为，快速行动' },
  { id: 30, name: '权杖九', nameEn: 'Nine of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '坚韧、警惕、毅力', upright: '虽疲惫但坚持、保持警惕、最后的考验', reversed: '筋疲力尽、放弃抵抗、过度防备', meaningUpright: '你已经经历了许多考验，虽然疲惫但胜利近在咫尺，再坚持一下。', meaningReversed: '可能已经精疲力竭，或过度防御而无法前进。', advice: '再坚持一下，胜利就在前方' },
  { id: 31, name: '权杖十', nameEn: 'Ten of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '重担、压力、责任', upright: '不堪重负、承担过多、责任的压力', reversed: '放下重担、学会委托、减轻负担', meaningUpright: '你可能承担了太多的责任和压力，需要学会分配和放下。', meaningReversed: '正逐渐放下不必要的负担，或将责任合理分配给他人。', advice: '学会说不，合理分配责任' },
  { id: 32, name: '权杖侍从', nameEn: 'Page of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '好奇、探索、热情', upright: '充满好奇、新的热情、渴望探索', reversed: '缺乏方向、三分钟热度、过于鲁莽', meaningUpright: '内心燃起了新的热情，渴望探索未知的领域。保持这股好奇心！', meaningReversed: '可能兴趣来得快去得也快，或行动过于鲁莽。', advice: '追随好奇心，但要有始有终' },
  { id: 33, name: '权杖骑士', nameEn: 'Knight of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '行动、冲动、冒险', upright: '精力充沛、勇敢行动、冒险精神', reversed: '冲动鲁莽、虎头蛇尾、缺乏计划', meaningUpright: '充满行动力的时期，大胆向前冲，但要注意方向。', meaningReversed: '可能过于冲动而忽略了风险，或做事不够持久。', advice: '保持热情但注意节奏，避免盲目冒进' },
  { id: 34, name: '权杖王后', nameEn: 'Queen of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '自信、魅力、热情', upright: '自信魅力、热情洋溢、吸引力强', reversed: '嫉妒心重、占有欲强、自我中心', meaningUpright: '你散发出自信和热情的光芒，吸引着周围的人。展现你的魅力！', meaningReversed: '可能过于在意他人的目光，或因嫉妒而失去内心的平静。', advice: '做真实而自信的自己' },
  { id: 35, name: '权杖国王', nameEn: 'King of Wands', suit: 'wands', suitName: '权杖', symbol: '🔥', keywords: '领导、远见、魄力', upright: '卓越领导力、雄心壮志、远见卓识', reversed: '专制霸道、独断专行、过度自信', meaningUpright: '天生的领袖气质，你的远见和魄力将引领团队走向成功。', meaningReversed: '可能因过度自信而忽略他人意见，或变得专横独断。', advice: '以榜样带领他人，倾听不同的声音' },

  // ==================== Cups (圣杯) - Water Element ====================
  { id: 36, name: '圣杯Ace', nameEn: 'Ace of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '爱、情感、新关系', upright: '新的感情、情感的涌动、爱的礼物', reversed: '情感封闭、压抑感受、爱情受阻', meaningUpright: '一段新的情感旅程即将开始，内心充满了爱与感动。打开心扉接受这份礼物。', meaningReversed: '可能因为害怕受伤而封闭了自己的情感，或一段感情遇到了阻碍。', advice: '敞开心扉，让爱流淌' },
  { id: 37, name: '圣杯二', nameEn: 'Two of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '结合、伙伴、吸引', upright: '互相吸引、和谐伙伴、灵魂连接', reversed: '关系失衡、缺乏信任、分离', meaningUpright: '一段深刻的连接正在形成，两个人之间有着真挚的吸引和理解。', meaningReversed: '可能关系出现了裂痕，或双方的需求无法对等。', advice: '珍惜彼此的连接，用心经营关系' },
  { id: 38, name: '圣杯三', nameEn: 'Three of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '友谊、庆祝、欢乐', upright: '友谊的庆祝、欢聚一堂、分享喜悦', reversed: '友谊破裂、过度享乐、孤立', meaningUpright: '与好友欢聚的快乐时光，分享生活中的美好与成就。', meaningReversed: '可能因为误解而疏远了朋友，或过度沉溺于享乐。', advice: '与朋友分享快乐，珍惜友谊' },
  { id: 39, name: '圣杯四', nameEn: 'Four of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '不满、冷漠、重新审视', upright: '倦怠不满、忽视机会、需要重新审视', reversed: '走出倦怠、接受新可能、重拾热情', meaningUpright: '可能对现状感到倦怠，而忽略了身边正在出现的新机会。', meaningReversed: '正从消沉中走出来，开始看到新的可能性。', advice: '放下成见，留意身边被忽视的机会' },
  { id: 40, name: '圣杯五', nameEn: 'Five of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '悲伤、失去、遗憾', upright: '悲伤失落、专注于失去、遗憾', reversed: '走出悲伤、接受现实、找到希望', meaningUpright: '为失去的东西感到悲伤，但别忘了还有剩下的值得珍惜的。', meaningReversed: '正逐渐从悲伤中走出来，开始接受现实并向前看。', advice: '允许自己悲伤，但也要看到仍在的美好' },
  { id: 41, name: '圣杯六', nameEn: 'Six of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '怀旧、纯真、回忆', upright: '美好回忆、童年纯真、怀旧情感', reversed: '沉溺过去、逃避现实、无法放手', meaningUpright: '回忆起过去的美好时光，那些纯真的情感温暖着现在的你。', meaningReversed: '可能过于沉溺在过去，而无法面对当下的生活。', advice: '从美好回忆中汲取力量，但不要困在过去' },
  { id: 42, name: '圣杯七', nameEn: 'Seven of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '幻想、选择、迷惘', upright: '众多选择、幻想与现实、白日梦', reversed: '做出决定、回归现实、放弃幻想', meaningUpright: '眼前有太多选择和诱惑，需要分清幻想与现实。', meaningReversed: '正从迷惘中清醒过来，开始做出实际的选择。', advice: '分清梦想与幻想，做出脚踏实地的选择' },
  { id: 43, name: '圣杯八', nameEn: 'Eight of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '离去、追寻、放下', upright: '离开舒适区、追寻更高目标、放弃不再适合的', reversed: '害怕改变、停滞不前、逃避放下', meaningUpright: '虽然现有的已足够好，但内心在召唤你去追寻更深的意义。', meaningReversed: '可能害怕离开熟悉的环境，或不愿放下已经不再适合的东西。', advice: '勇敢追寻内心的呼唤，放下不再适合的' },
  { id: 44, name: '圣杯九', nameEn: 'Nine of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '满足、愿望成真、幸福', upright: '心满意足、愿望实现、情感丰盈', reversed: '不满、贪心不足、内心空虚', meaningUpright: '你的愿望正在实现，情感上的满足让你感到无比幸福。', meaningReversed: '外在的满足可能掩盖了内心的空虚，或总觉得自己不够。', advice: '感恩已经拥有的，真正的满足来自内心' },
  { id: 45, name: '圣杯十', nameEn: 'Ten of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '圆满、家庭幸福、和谐', upright: '家庭圆满、情感和谐、幸福的结局', reversed: '家庭矛盾、感情破裂、不和谐', meaningUpright: '家庭生活的圆满与和谐，与所爱之人共享幸福的时光。', meaningReversed: '可能家庭中存在矛盾，或感情关系出现了裂痕。', advice: '珍惜家庭的温暖，用心维护每一段关系' },
  { id: 46, name: '圣杯侍从', nameEn: 'Page of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '敏感、直觉、创意', upright: '敏感直觉、创意灵感、内心信息', reversed: '情绪化、不成熟、忽视直觉', meaningUpright: '内心收到了一条来自潜意识的信息，注意你的直觉和梦境。', meaningReversed: '可能情绪波动较大，或因不成熟而忽视内心的声音。', advice: '关注内心的声音，培养敏感的直觉' },
  { id: 47, name: '圣杯骑士', nameEn: 'Knight of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '浪漫、追求、理想', upright: '浪漫追求、理想主义、优雅风度', reversed: '不切实际、感情用事、虚情假意', meaningUpright: '一位浪漫的追寻者，带着理想和温柔走向你。', meaningReversed: '可能过于理想化而忽略了现实，或感情用事。', advice: '保持浪漫的心，但也要脚踏实地' },
  { id: 48, name: '圣杯王后', nameEn: 'Queen of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '温柔、直觉、关怀', upright: '温柔体贴、直觉敏锐、情感深邃', reversed: '过度敏感、情绪依赖、自我牺牲', meaningUpright: '用温柔和直觉来理解世界，你的情感深度是独特的天赋。', meaningReversed: '可能过于在意他人感受而忽略自己，或被情绪所控制。', advice: '用温柔的力量关怀他人，也关爱自己' },
  { id: 49, name: '圣杯国王', nameEn: 'King of Cups', suit: 'cups', suitName: '圣杯', symbol: '💧', keywords: '智慧、平衡、慈悲', upright: '情感智慧、内外平衡、宽容慈悲', reversed: '情绪失控、虚伪、操控情感', meaningUpright: '在理性与感性之间找到了完美的平衡，以智慧和慈悲行事。', meaningReversed: '可能内心波涛汹涌却表面平静，或用情感操控他人。', advice: '以智慧和慈悲领导，保持内心的平静' },

  // ==================== Swords (宝剑) - Air Element ====================
  { id: 50, name: '宝剑Ace', nameEn: 'Ace of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '真相、突破、决心', upright: '真相的力量、突破困境、清晰的决心', reversed: '混乱、暴力、滥用权力', meaningUpright: '真理之剑为你劈开迷雾，是时候以清晰的头脑面对一切了。', meaningReversed: '可能思维混乱，或用言语和权力伤害他人。', advice: '用智慧和真相斩断困惑' },
  { id: 51, name: '宝剑二', nameEn: 'Two of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '僵局、选择、平衡', upright: '僵持不下、艰难选择、保持平衡', reversed: '做出决定、打破僵局、不再逃避', meaningUpright: '两难的选择让你陷入僵局，需要理性分析来打破平衡。', meaningReversed: '终于做出了艰难的决定，不再在两个选项间摇摆。', advice: '面对选择，理性分析后果断行动' },
  { id: 52, name: '宝剑三', nameEn: 'Three of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '心碎、悲伤、痛苦', upright: '心碎悲伤、痛苦分离、受伤', reversed: '疗愈创伤、走出痛苦、恢复', meaningUpright: '内心的痛苦是真实的，允许自己去感受和经历这段悲伤。', meaningReversed: '心碎的伤口正在愈合，痛苦的时期即将过去。', advice: '允许自己悲伤，伤痛终会过去' },
  { id: 53, name: '宝剑四', nameEn: 'Four of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '休息、恢复、冥想', upright: '休养生息、冥想静修、恢复精力', reversed: '不安焦虑、急于行动、缺乏休息', meaningUpright: '是时候停下来休息了，在安静中恢复身心的能量。', meaningReversed: '可能过于焦虑而无法休息，或过早地返回战场。', advice: '给自己充分的休息，养精蓄锐' },
  { id: 54, name: '宝剑五', nameEn: 'Five of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '失败、冲突、空虚胜利', upright: '空虚的胜利、人际冲突、失败感', reversed: '和解、放下争执、从失败中学习', meaningUpright: '即使赢了争斗也可能失去更多，考虑真正的代价。', meaningReversed: '开始放下争斗的心态，寻求和解与理解。', advice: '赢了争论输了关系，值得吗？' },
  { id: 55, name: '宝剑六', nameEn: 'Six of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '过渡、旅程、离开', upright: '过渡时期、离开困境、向更好的方向前行', reversed: '被困住、无法前行、反复犹豫', meaningUpright: '正在从困境中慢慢走出来，虽然旅途不易但方向是对的。', meaningReversed: '可能仍被困在过去的问题中，无法开始新的旅程。', advice: '接受过渡期的不适，前方有更好的风景' },
  { id: 56, name: '宝剑七', nameEn: 'Seven of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '策略、欺骗、隐秘', upright: '巧妙策略、隐秘行动、有所隐瞒', reversed: '坦白真相、放弃欺骗、策略失败', meaningUpright: '可能需要用策略而非正面冲突来解决问题，但要注意道德边界。', meaningReversed: '真相终将大白，隐瞒和欺骗无法长久。', advice: '谨慎行事，但不要违背良心' },
  { id: 57, name: '宝剑八', nameEn: 'Eight of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '束缚、恐惧、限制', upright: '自我束缚、恐惧限制、感到被困', reversed: '挣脱束缚、看清真相、重获自由', meaningUpright: '大部分限制来自你自己的恐惧和想法，试着换个角度看。', meaningReversed: '正在从思维的牢笼中挣脱出来，看清了限制自己的只是恐惧。', advice: '你的束缚大多来自内心，试着突破思维的限制' },
  { id: 58, name: '宝剑九', nameEn: 'Nine of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '焦虑、噩梦、担忧', upright: '深度焦虑、噩梦缠身、过度担忧', reversed: '走出焦虑、放下担忧、恢复平静', meaningUpright: '深夜的焦虑和担忧正在吞噬你，但大部分恐惧只存在于想象中。', meaningReversed: '焦虑的阴云正在散去，你开始从担忧中走出来。', advice: '不要被想象中的恐惧吓倒，事情往往没有你想的那么糟' },
  { id: 59, name: '宝剑十', nameEn: 'Ten of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '终结、谷底、重生', upright: '痛苦的终结、跌入谷底、最坏已过', reversed: '拒绝接受终结、避免崩塌、缓慢恢复', meaningUpright: '已经到了最低点，但从这里开始，一切都只能向上。最坏的时刻已过。', meaningReversed: '可能不愿接受某个终结，或在痛苦中缓慢恢复。', advice: '已经触底，接下来只能向上' },
  { id: 60, name: '宝剑侍从', nameEn: 'Page of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '好奇、警觉、观察', upright: '思维敏捷、好奇观察、警觉性高', reversed: '多疑猜忌、口舌是非、过于尖锐', meaningUpright: '你的思维非常敏锐，对新信息充满好奇。保持这份警觉。', meaningReversed: '可能过于多疑，或言辞过于尖锐而伤害他人。', advice: '保持敏锐的头脑，但不要过于多疑' },
  { id: 61, name: '宝剑骑士', nameEn: 'Knight of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '迅速、果断、锐利', upright: '行动迅速、果断决策、思维锐利', reversed: '鲁莽冲动、不考虑后果、急躁', meaningUpright: '以闪电般的速度和锐利的思维行动，抓住时机！', meaningReversed: '可能过于急躁而忽略了后果，或行动过于鲁莽。', advice: '速度是优势，但别忘了方向' },
  { id: 62, name: '宝剑王后', nameEn: 'Queen of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '独立、清晰、公正', upright: '独立思考、洞察力强、客观公正', reversed: '冷酷无情、过于挑剔、孤立', meaningUpright: '以理性和洞察力来看清事物本质，你的独立思考是宝贵的。', meaningReversed: '可能因过于理性而显得冷酷，或因挑剔而疏远了他人。', advice: '用理性的力量看清真相，但保持温度' },
  { id: 63, name: '宝剑国王', nameEn: 'King of Swords', suit: 'swords', suitName: '宝剑', symbol: '🌬️', keywords: '权威、理性、判断', upright: '理性权威、公正判断、清晰思维', reversed: '独断专行、冷酷无情、滥用权力', meaningUpright: '以理性和公正来领导，清晰的判断力让你在复杂中找到方向。', meaningReversed: '可能以理性之名行专制之实，或用言语权力压制他人。', advice: '以理服人，公正行事' },

  // ==================== Pentacles (星币) - Earth Element ====================
  { id: 64, name: '星币Ace', nameEn: 'Ace of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '财富、新机遇、根基', upright: '新的财务机会、稳固根基、物质丰收', reversed: '财务损失、错失机会、基础不稳', meaningUpright: '一个新的财富机会正在出现，为你未来的繁荣打下坚实基础。', meaningReversed: '可能错过了重要的财务机会，或基础不够稳固。', advice: '抓住新的机遇，为未来打下基础' },
  { id: 65, name: '星币二', nameEn: 'Two of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '平衡、调整、灵活', upright: '灵活应变、多方平衡、适应变化', reversed: '失去平衡、捉襟见肘、过于勉强', meaningUpright: '在多个目标之间灵活切换，保持平衡是关键。', meaningReversed: '可能顾此失彼，或在多方压力下无法应对。', advice: '保持灵活，在变化中找到平衡' },
  { id: 66, name: '星币三', nameEn: 'Three of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '合作、技能、建设', upright: '团队合作、精进技能、共同建设', reversed: '团队不和、质量不佳、缺乏协作', meaningUpright: '与他人合作能产生更好的成果，你的专业技能正在被认可。', meaningReversed: '可能团队中出现摩擦，或工作质量有待提高。', advice: '发挥你的专长，与他人协作创造价值' },
  { id: 67, name: '星币四', nameEn: 'Four of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '守财、安全、固执', upright: '财务安全、守财、追求稳定', reversed: '过度吝啬、不愿分享、放手改变', meaningUpright: '你对物质安全的需求可以理解，但不要因恐惧失去而过度保守。', meaningReversed: '可能需要放下对物质的执着，学会分享和放手。', advice: '保障安全没错，但不要因恐惧而错过更多' },
  { id: 68, name: '星币五', nameEn: 'Five of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '困难、匮乏、孤立', upright: '物质困难、健康问题、感到孤立', reversed: '走出困境、接受帮助、恢复', meaningUpright: '可能正经历物质或健康上的困难，但帮助就在你身边。', meaningReversed: '困境正在好转，愿意接受他人的帮助是走出困境的第一步。', advice: '不要独自承受困境，寻求帮助并不丢人' },
  { id: 69, name: '星币六', nameEn: 'Six of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '慷慨、给予、平衡', upright: '慷慨给予、物质分享、收支平衡', reversed: '不公平交易、一方付出过多、吝啬', meaningUpright: '给予和接受都是美好的，在物质上保持慷慨和平衡。', meaningReversed: '可能关系中存在不平等的付出，或过于吝啬。', advice: '慷慨给予，也坦然接受' },
  { id: 70, name: '星币七', nameEn: 'Seven of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '耐心、投资、等待', upright: '耐心等待收获、审视投资、长期规划', reversed: '急于求成、投资无回报、缺乏耐心', meaningUpright: '你已经付出了努力，现在是耐心等待收获的时候。', meaningReversed: '可能过于急切地想要结果，或投资的方向需要调整。', advice: '耕耘需要时间，耐心等待收获' },
  { id: 71, name: '星币八', nameEn: 'Eight of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '精进、专注、工艺', upright: '精进技艺、专注工作、追求卓越', reversed: '缺乏动力、敷衍了事、懒散', meaningUpright: '专注于提升自己的技能，精益求精的态度将带来丰厚的回报。', meaningReversed: '可能对工作缺乏热情，或不够用心。', advice: '用心打磨技艺，追求卓越' },
  { id: 72, name: '星币九', nameEn: 'Nine of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '独立、富足、优雅', upright: '独立富足、优雅生活、享受成果', reversed: '过度依赖、财务问题、失去品味', meaningUpright: '凭借自己的努力创造了富足的生活，享受独立与优雅。', meaningReversed: '可能失去了经济独立，或生活质量下降。', advice: '享受自己创造的丰足，保持优雅' },
  { id: 73, name: '星币十', nameEn: 'Ten of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '传承、家族、长久', upright: '家族财富、传承积累、长久的成功', reversed: '家族纷争、遗产问题、财务不稳', meaningUpright: '长期的积累带来了家族的富足，传承的智慧是宝贵的财富。', meaningReversed: '可能家族中出现财务纷争，或继承的问题让人困扰。', advice: '珍惜传承，为后人留下有价值的财富' },
  { id: 74, name: '星币侍从', nameEn: 'Page of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '学习、实践、踏实', upright: '踏实学习、新的技能、认真实践', reversed: '缺乏目标、学习受阻、不切实际', meaningUpright: '带着踏实的心态学习新的技能，认真对待每一个机会。', meaningReversed: '可能学习缺乏方向，或好高骛远不切实际。', advice: '脚踏实地学习，打好基础' },
  { id: 75, name: '星币骑士', nameEn: 'Knight of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '勤勉、可靠、坚持', upright: '勤勉可靠、脚踏实地、坚持不懈', reversed: '懒惰拖延、缺乏进取、固步自封', meaningUpright: '以勤恳和可靠赢得信任，稳扎稳打是最可靠的成功之道。', meaningReversed: '可能变得懒散或不愿改变，安于现状而失去进步。', advice: '保持勤奋和可靠，坚持就是胜利' },
  { id: 76, name: '星币王后', nameEn: 'Queen of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '富足、务实、照顾', upright: '务实富足、善于照顾、理财有道', reversed: '过度物质、忽视精神、自我忽略', meaningUpright: '在物质和精神之间找到平衡，你的务实和关怀让生活丰盈。', meaningReversed: '可能过于关注物质而忽略精神需求，或忘记照顾自己。', advice: '照顾好自己和家人，物质与精神并重' },
  { id: 77, name: '星币国王', nameEn: 'King of Pentacles', suit: 'pentacles', suitName: '星币', symbol: '🌍', keywords: '富足、成就、稳定', upright: '财富成就、稳固地位、商业成功', reversed: '贪婪腐败、财务失控、物质至上', meaningUpright: '通过努力和智慧达到了物质的成功，你的成就是实至名归的。', meaningReversed: '可能因贪婪而失去已有的一切，或过于看重物质而迷失方向。', advice: '享受丰厚的成果，但不要被物质所奴役' }
]

// 给塔罗牌补充元素属性
var ELEMENT_MAP: Record<string, string> = {
  wands: 'fire',     // 权杖 → 火
  cups: 'water',     // 圣杯 → 水
  swords: 'air',     // 宝剑 → 风
  pentacles: 'earth'  // 星币 → 土
}
var MAJOR_ARCANA_ELEMENTS: Record<number, string> = {
  0: 'air',    // 愚者
  1: 'fire',   // 魔术师
  2: 'water',  // 女祭司
  3: 'earth',  // 女皇
  4: 'fire',   // 皇帝
  5: 'earth',  // 教皇
  6: 'air',    // 恋人
  7: 'fire',   // 战车
  8: 'fire',   // 力量
  9: 'earth',  // 隐者
  10: 'fire',  // 命运之轮
  11: 'air',   // 正义
  12: 'water', // 倒吊人
  13: 'water', // 死神
  14: 'fire',  // 节制
  15: 'earth', // 恶魔
  16: 'fire',  // 塔
  17: 'water', // 星星
  18: 'water', // 月亮
  19: 'fire',  // 太阳
  20: 'fire',  // 审判
  21: 'earth'  // 世界
}

export function getTarotLibrary(): any[] {
  return TAROT_CARDS.map(function(card) {
    var element = 'air'
    if (card.suit === 'major') {
      element = MAJOR_ARCANA_ELEMENTS[card.id] || 'air'
    } else {
      element = ELEMENT_MAP[card.suit] || 'air'
    }
    return Object.assign({}, card, { element: element })
  })
}

export function drawTarotCards(count: number, seed?: number): any[] {
  // 先确保每张牌都有 element 属性
  var cardsWithElement = TAROT_CARDS.map(function(card) {
    var element = 'air'
    if (card.suit === 'major') {
      element = MAJOR_ARCANA_ELEMENTS[card.id] || 'air'
    } else {
      element = ELEMENT_MAP[card.suit] || 'air'
    }
    return Object.assign({}, card, { element: element })
  })
  
  var cards = cardsWithElement.slice()
  var rng = seed ? seededRandom(seed) : seededRandom(Date.now())
  // Fisher-Yates shuffle
  for (var i2 = cards.length - 1; i2 > 0; i2--) {
    var j2 = Math.floor(rng() * (i2 + 1))
    var temp2 = cards[i2]
    cards[i2] = cards[j2]
    cards[j2] = temp2
  }
  var drawn = cards.slice(0, count)
  // Determine upright/reversed — 62% upright, 38% reversed for better user experience
  for (var k2 = 0; k2 < drawn.length; k2++) {
    drawn[k2] = Object.assign({}, drawn[k2], {
      isReversed: Math.random() > 0.62,
      position: k2 + 1
    })
  }
  return drawn
}

export function interpretTarotReading(drawnCards: any[], spreadType?: string): string {
  var positionNames: Record<string, string[]> = {
    single: ['指引'],
    three: ['过去', '现在', '未来'],
    love: ['你', '对方', '关系'],
    career: ['现状', '挑战', '建议']
  }
  var labels = positionNames[spreadType || 'three'] || positionNames.three
  var themeIntro: Record<string, string> = {
    love: '🔮 感情解读\n\n',
    career: '💼 事业解读\n\n',
    single: '🌟 今日指引\n\n',
    three: '🃏 三牌展开\n\n'
  }
  var interpretation = themeIntro[spreadType || 'three'] || themeIntro.three

  // 1. 单张牌解读
  for (var i3 = 0; i3 < drawnCards.length; i3++) {
    var card3 = drawnCards[i3]
    var posName3 = labels[i3] || ('第' + (i3 + 1) + '张')
    interpretation += '【' + posName3 + '】' + card3.name + (card3.isReversed ? '（逆位）' : '（正位）') + '\n'
    if (spreadType === 'love') {
      interpretation += card3.isReversed ? (card3.reversed || '') : (card3.upright || '')
      interpretation += '\n情感建议：' + (card3.advice || '') + '\n\n'
    } else if (spreadType === 'career') {
      interpretation += card3.isReversed ? (card3.reversed || '') : (card3.upright || '')
      interpretation += '\n职场建议：' + (card3.advice || '') + '\n\n'
    } else {
      interpretation += card3.isReversed ? (card3.reversed || '') : (card3.upright || '')
      interpretation += '\n建议：' + (card3.advice || '') + '\n\n'
    }
  }

  // 2. 专业综合分析（新逻辑）
  interpretation += '---\n📋 专业分析\n\n'

  // 2.1 元素组合分析
  var elements = drawnCards.map(function(c) { return c.element || 'air' })
  var elementCounts: Record<string, number> = {}
  elements.forEach(function(e) { elementCounts[e] = (elementCounts[e] || 0) + 1 })
  var dominantElement = Object.keys(elementCounts).sort(function(a, b) { return (elementCounts[b] || 0) - (elementCounts[a] || 0) })[0]
  var elementNames: Record<string, string> = { fire: '🔥 火元素', earth: '🌍 土元素', air: '🌬️ 风元素', water: '💧 水元素' }
  var elementMeanings: Record<string, string> = {
    fire: '能量、行动、激情，代表积极主动但需注意冲动',
    earth: '稳定、务实、物质，代表踏实积累但需避免僵化',
    air: '思维、沟通、智慧，代表理性分析但需避免疏离',
    water: '情感、直觉、潜意识，代表深度共情但需注意情绪波动'
  }
  interpretation += '【元素组合】' + (elementNames[dominantElement] || dominantElement) + '为主导\n'
  interpretation += elementMeanings[dominantElement] || '元素能量平衡，各方面都有涉及'
  interpretation += '\n\n'

  // 2.2 牌阵位置关系分析（三牌/感情/事业牌阵）
  if (drawnCards.length >= 3) {
    interpretation += '【牌阵关系】\n'
    var pastCard = drawnCards[0]
    var presentCard = drawnCards[1]
    var futureCard = drawnCards[2]

    // 过去到现在的变化
    var pastToPresent = ''
    if (pastCard.isReversed && !presentCard.isReversed) {
      pastToPresent = '从逆位转正位，事情正从困境中好转，能量正在向上'
    } else if (!pastCard.isReversed && presentCard.isReversed) {
      pastToPresent = '从正位转逆位，近期需要注意可能出现的问题或阻碍'
    } else {
      pastToPresent = pastCard.isReversed ? '能量持续需要谨慎' : '能量持续积极'
    }
    interpretation += '过去→现在：' + pastToPresent + '\n'

    // 现在到未来的指引
    var presentToFuture = ''
    if (!futureCard.isReversed) {
      presentToFuture = '未来牌为正位，只要积极应对，前景看好'
    } else {
      presentToFuture = '未来牌为逆位，需要提前准备，可能需要调整预期'
    }
    interpretation += '现在→未来：' + presentToFuture + '\n\n'
  }

  // 2.3 逆位/正位比例分析
  var totalCount = drawnCards.length
  var reversedCount = drawnCards.filter(function(c) { return c.isReversed }).length
  var reversedRatio = reversedCount / totalCount

  if (reversedRatio >= 0.66) {
    interpretation += '【能量状态】逆位牌超过2/3，当前可能面临较多挑战或需要深层反思\n'
    interpretation += '建议：放慢脚步，先处理内部问题，不要急于推进\n'
  } else if (reversedRatio >= 0.33) {
    interpretation += '【能量状态】逆位牌占1/3到2/3，有挑战也有机遇\n'
    interpretation += '建议：保持谨慎但不要消极，在挑战中寻找成长机会\n'
  } else if (reversedRatio > 0) {
    interpretation += '【能量状态】只有少量逆位牌，整体积极，局部需要注意\n'
    interpretation += '建议：把握整体好运，同时关注逆位牌提示的细节\n'
  } else {
    interpretation += '【能量状态】全部正位！能量非常积极，是行动的好时机\n'
    interpretation += '建议：抓住机遇，积极推进，保持这份正向能量\n'
  }
  interpretation += '\n'

  // 2.4 牌阵专属总结
  if (spreadType === 'love') {
    interpretation += '💕 感情专属总结\n'
    var youCard = drawnCards[0]
    var themCard = drawnCards[1]
    var relationshipCard = drawnCards[2]

    // 元素互补性
    var yourElement = youCard.element || 'air'
    var theirElement = themCard.element || 'air'
    var elementCompatibility = getElementCompatibility(yourElement, theirElement)
    interpretation += '你和对方的元素：' + (elementNames[yourElement] || yourElement) + ' vs ' + (elementNames[theirElement] || theirElement) + '\n'
    interpretation += '元素互动：' + elementCompatibility + '\n'

    // 关系牌分析
    interpretation += '关系核心：' + relationshipCard.name + (relationshipCard.isReversed ? '（逆位）' : '（正位）') + '\n'
    if (!relationshipCard.isReversed) {
      interpretation += '关系整体积极，有很大的成长空间\n'
    } else {
      interpretation += '关系需要关注和调整，现在是坦诚沟通的好时机\n'
    }
  } else if (spreadType === 'career') {
    interpretation += '💼 事业专属总结\n'
    var statusCard = drawnCards[0]
    var challengeCard = drawnCards[1]
    var adviceCard = drawnCards[2]

    interpretation += '现状：' + statusCard.name + (statusCard.isReversed ? '（逆位）' : '（正位）') + '\n'
    interpretation += '挑战：' + challengeCard.name + (challengeCard.isReversed ? '（逆位）' : '（正位）') + '\n'
    interpretation += '建议：' + adviceCard.name + (adviceCard.isReversed ? '（逆位）' : '（正位）') + '\n'

    if (!challengeCard.isReversed) {
      interpretation += '挑战是可以克服的，按建议行动即可\n'
    } else {
      interpretation += '需要更谨慎地面对挑战，多做准备\n'
    }
  }

  interpretation += '\n\n⚠️ 仅供娱乐参考，请理性判断'
  return interpretation
}

// 辅助函数：分析两个元素的兼容性
function getElementCompatibility(elem1: string, elem2: string): string {
  if (elem1 === elem2) {
    return '同元素，能量共振强烈，容易理解对方，但需注意避免同质化'
  }
  var compatiblePairs = [
    ['fire', 'air'], ['air', 'fire'],  // 火+风
    ['earth', 'water'], ['water', 'earth'] // 土+水
  ]
  var isCompatible = compatiblePairs.some(function(pair) {
    return (pair[0] === elem1 && pair[1] === elem2) || (pair[0] === elem2 && pair[1] === elem1)
  })
  if (isCompatible) {
    return '元素相辅相成，能互相激发和支持'
  }
  var challengingPairs = [
    ['fire', 'water'], ['water', 'fire'], // 火+水
    ['fire', 'earth'], ['earth', 'fire'], // 火+土
    ['air', 'water'], ['water', 'air'],   // 风+水
    ['air', 'earth'], ['earth', 'air']    // 风+土
  ]
  var isChallenging = challengingPairs.some(function(pair) {
    return (pair[0] === elem1 && pair[1] === elem2) || (pair[0] === elem2 && pair[1] === elem1)
  })
  if (isChallenging) {
    return '元素有张力，需要更多理解和磨合，但也能带来成长'
  }
  return '元素互动中性，关系的走向更多取决于具体牌意'
}

// Learn articles
var LEARN_ARTICLES = [
  { id: 1, category: '星座入门', title: '十二星座基础知识', summary: '了解十二星座的基本特征、元素分类和守护星' },
  { id: 2, category: '星座入门', title: '星座四元素详解', summary: '火象、土象、风象、水象星座的特点与互动' },
  { id: 3, category: '星座入门', title: '星座三模式解析', summary: '开创、固定、变动模式如何影响星座性格' },
  { id: 4, category: '行星解读', title: '太阳星座与自我', summary: '太阳星座如何塑造你的核心身份和人生目标' },
  { id: 5, category: '行星解读', title: '月亮星座与情感', summary: '月亮星座如何影响你的内心世界和情感需求' },
  { id: 6, category: '行星解读', title: '上升星座与面具', summary: '上升星座如何决定你给别人的第一印象' },
  { id: 7, category: '行星解读', title: '水星逆行全指南', summary: '水逆期间该注意什么，如何利用这段时光' },
  { id: 8, category: '宫位解读', title: '十二宫位详解', summary: '每个宫位代表的领域和对生活的影响' },
  { id: 9, category: '宫位解读', title: '第一宫：自我之宫', summary: '第一宫如何揭示你的外在形象和行为模式' },
  { id: 10, category: '宫位解读', title: '第七宫：伴侣之宫', summary: '第七宫如何影响你的感情和合作关系' },
  { id: 11, category: '相位解读', title: '相位基础入门', summary: '什么是相位，合相、刑相、冲相各代表什么' },
  { id: 12, category: '相位解读', title: '大三角与T三角', summary: '这两种特殊相位格局如何影响命运走向' }
]

export function getLearnArticles(category?: string): any[] {
  if (category && category !== '全部') {
    return LEARN_ARTICLES.filter(function(a) { return a.category === category })
  }
  return LEARN_ARTICLES
}

// 根据黄经度数获取星座名称
function getZodiacSignName(longitude: number): string {
  // 确保度数在0-360之间
  let l = longitude % 360
  if (l < 0) l += 360
  
  // 星座边界
  if (l < 30) return '白羊座'
  if (l < 60) return '金牛座'
  if (l < 90) return '双子座'
  if (l < 120) return '巨蟹座'
  if (l < 150) return '狮子座'
  if (l < 180) return '处女座'
  if (l < 210) return '天秤座'
  if (l < 240) return '天蝎座'
  if (l < 270) return '射手座'
  if (l < 300) return '摩羯座'
  if (l < 330) return '水瓶座'
  return '双鱼座'
}

// ==================== 本命盘解析文案库（更专业、更丰富） ====================
const zodiacSigns = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座']

// 生成本命盘解析（完整版本：使用generateBirthChart计算完整星盘 + 生成文案库）
export function generateNatalHoroscope(sign: string, birthDate?: string, birthTime?: string, latitude?: number, longitude?: number): any {
  console.log('[debug] generateNatalHoroscope 被调用:', { sign, birthDate, birthTime, latitude, longitude })
  
  // 如果有出生时间和地点，计算完整星盘
  let birthChart: any = null
  let ascendantSign = ''
  let hasAspects: any[] = []
  
  if (birthDate && birthTime) {
    try {
      birthChart = generateBirthChart(birthDate, birthTime, latitude, longitude)
      console.log('[debug] 完整星盘计算结果:', birthChart)
      
      // 计算上升星座
      if (birthChart && birthChart.ascendant !== undefined) {
        const ascDegree = birthChart.ascendant
        ascendantSign = getZodiacSignName(ascDegree)
        console.log('[debug] 上升星座:', ascendantSign, '度数:', ascDegree)
      }
      
      // 获取相位
      if (birthChart && birthChart.aspects) {
        hasAspects = birthChart.aspects
        console.log('[debug] 相位数量:', hasAspects.length)
      }
    } catch (e) {
      console.error('[debug] 计算完整星盘失败:', e)
    }
  }
  
  // 基于出生日期的确定性选择（本命盘永远不变！）
  const birthSeed = (birthDate || sign).split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)
  const deterministicPick = (arr: string[], offset: number) => {
    if (!arr || arr.length === 0) return ''
    const index = (birthSeed + offset) % arr.length
    return arr[index]
  }

  // 从生成文案库获取本命盘文案（优先使用生成的文案库）
  const natalTexts = generatedNatalTexts[sign] || generatedNatalTexts['白羊座'] || {}
  const overallText = deterministicPick(natalTexts['性格本质'] || ['你有着独特的性格和天赋，深入了解自己会发现更多可能性。'], 0)
  const loveText = deterministicPick(natalTexts['情感模式'] || ['你在感情中有自己独特的方式，找到契合的伴侣很重要。'], 1)
  const careerText = deterministicPick(natalTexts['天赋事业'] || ['你天生擅长某些领域，找到适合的方向能发挥最大潜力。'], 2)
  const wealthText = deterministicPick(natalTexts['财富格局'] || ['建立健康的金钱观，平衡消费和储蓄是关键。'], 3)
  const healthText = deterministicPick(natalTexts['健康提示'] || ['关注身体信号，保持规律作息和适当运动。'], 4)

  // 基于出生日期确定性计算评分（本命盘永远不变）
  const zodiacIndex = zodiacSigns.indexOf(sign)
  const overall = 70 + (zodiacIndex * 3 + birthSeed) % 21  // 70-90
  const love = 65 + (zodiacIndex * 5 + birthSeed) % 26     // 65-90
  const career = 68 + (zodiacIndex * 7 + birthSeed) % 23   // 68-90
  const wealth = 60 + (zodiacIndex * 11 + birthSeed) % 28  // 60-87
  const health = 72 + (zodiacIndex * 2 + birthSeed) % 19   // 72-90

  // 基于出生日期确定性的幸运信息（本命盘永远不变）
  const luckyColors = ['红色', '橙色', '黄色', '绿色', '蓝色', '紫色', '粉色', '白色', '金色']
  const luckySigns = ['白羊座', '金牛座', '双子座', '巨蟹座', '狮子座', '处女座', '天秤座', '天蝎座', '射手座', '摩羯座', '水瓶座', '双鱼座']
  
  const result: any = {
    sign: sign,
    date: '本命盘',
    period: '本命盘',
    overall: overall,
    love: love,
    career: career,
    wealth: wealth,
    health: health,
    score: overall,
    content: {
      overall: overallText,
      love: loveText,
      career: careerText,
      wealth: wealthText,
      health: healthText
    },
    luckyColor: luckyColors[(zodiacIndex + birthSeed) % luckyColors.length],
    luckyNumber: ((zodiacIndex * 3 + birthSeed) % 9) + 1,
    luckySign: luckySigns[(zodiacIndex * 7 + birthSeed) % 12],
    speedDate: luckySigns[(zodiacIndex * 5 + birthSeed) % 12]
  }
  
  // 如果有完整星盘，添加上升星座和相位信息
  if (birthChart) {
    result.ascendant = ascendantSign || '未知'
    // 使用生成的上升星座文案库
    const ascTexts = generatedAscendantTexts[ascendantSign] || generatedAscendantTexts['白羊座'] || ['上升星座代表你的外在表现和给人的第一印象。']
    result.ascendantText = deterministicPick(ascTexts, 5)
    
    // 添加最重要的3个相位
    if (hasAspects.length > 0) {
      const mainAspects = hasAspects.slice(0, 3).map((a: any, i4: number) => {
        const aspectKeyMap: Record<string, string> = {
          'conjunction': 'conjunction',
          'sextile': 'sextile',
          'square': 'square',
          'trine': 'trine',
          'opposition': 'opposition',
        }
        const aspectKey = aspectKeyMap[a.type] || a.type
        const texts = generatedAspectTexts[aspectKey] || ['相位代表行星能量的互动方式。']
        return {
          planet1: a.planet1,
          planet2: a.planet2,
          type: a.type,
          typeText: deterministicPick(texts, 6 + i4)
        }
      })
      result.mainAspects = mainAspects
    }
    
    // 添加行星在宫位的信息（简化版）
    if (birthChart.planets) {
      result.planetHouses = birthChart.planets.slice(0, 5).map((p: any) => ({
        name: p.name,
        sign: p.sign,
        house: p.house || 1
      }))
    }
  }
  
  return result
}
