import Taro from '@tarojs/taro'
import * as astrology from '@/utils/astrology'
import { ZODIAC_SIGNS, PLANETS } from '@/utils/constants'
import { cache, CACHE_TTL } from '@/utils/cache'
import { withResolvedBirthLocation } from '@/utils/location'

  // 评分分段：6段制
function getScoreRange(score: number): string {
  if (score >= 90) return '90-100'
  if (score >= 80) return '80-89'
  if (score >= 70) return '70-79'
  if (score >= 60) return '60-69'
  if (score >= 50) return '50-59'
  return '0-49'
}

// 计算本命盘影响方向：有利/中性/不利
function getNatalInfluence(sign: string): string {
  var profiles = (Taro as any).getStorageSync('user_profiles') || []
  var currentId = (Taro as any).getStorageSync('current_profile_id')
  var profile = currentId && profiles.length ? profiles.find((p: any) => p.id === currentId) : null
  if (!profile && profiles.length) profile = profiles[0]
  if (!profile) profile = (Taro as any).getStorageSync('user_profile') || {}
  if (!profile.birthDate || !profile.sign) return '中性'
  
  try {
    var birthChart = astrology.generateBirthChart(
      profile.birthDate,
      profile.birthTime || '12:00',
      profile.latitude || 39.9042,
      profile.longitude || 116.4074
    )
    if (!birthChart || !birthChart.planets) return '中性'

    // 计算本命盘行星尊贵度总分
    var PLANET_DIGNITIES: any = {
      '太阳': { domicile: ['狮子座'], exaltation: ['白羊座'], detriment: ['水瓶座'], fall: ['天秤座'] },
      '月亮': { domicile: ['巨蟹座'], exaltation: ['金牛座'], detriment: ['摩羯座'], fall: ['天蝎座'] },
      '水星': { domicile: ['双子座', '处女座'], exaltation: ['处女座'], detriment: ['射手座', '双鱼座'], fall: ['双鱼座'] },
      '金星': { domicile: ['金牛座', '天秤座'], exaltation: ['双鱼座'], detriment: ['天蝎座', '白羊座'], fall: ['处女座'] },
      '火星': { domicile: ['白羊座', '天蝎座'], exaltation: ['摩羯座'], detriment: ['天秤座', '金牛座'], fall: ['巨蟹座'] },
      '木星': { domicile: ['射手座', '双鱼座'], exaltation: ['巨蟹座'], detriment: ['双子座', '处女座'], fall: ['摩羯座'] },
      '土星': { domicile: ['摩羯座', '水瓶座'], exaltation: ['天秤座'], detriment: ['巨蟹座', '狮子座'], fall: ['白羊座'] }
    }

    var totalScore = 0
    for (var i = 0; i < birthChart.planets.length; i++) {
      var p = birthChart.planets[i]
      var d = PLANET_DIGNITIES[p.planet]
      if (!d || !p.sign) continue
      if (d.domicile && d.domicile.indexOf(p.sign) >= 0) totalScore += 2
      else if (d.exaltation && d.exaltation.indexOf(p.sign) >= 0) totalScore += 1.5
      else if (d.detriment && d.detriment.indexOf(p.sign) >= 0) totalScore -= 2
      else if (d.fall && d.fall.indexOf(p.sign) >= 0) totalScore -= 1.5
    }

    // 同时考虑本命盘与当前天象的相位
    var todayPositions = astrology.getAllPlanetPositions(new Date())
    if (todayPositions && birthChart.planets) {
      for (var j = 0; j < birthChart.planets.length; j++) {
        var np = birthChart.planets[j]
        if (np.longitude === undefined) continue
        for (var k = 0; k < todayPositions.length; k++) {
          var tp = todayPositions[k]
          if (tp.longitude === undefined) continue
          var diff = Math.abs(np.longitude - tp.longitude)
          if (diff > 180) diff = 360 - diff
          if (diff <= 10) totalScore += 0.5       // 合相
          else if (diff >= 50 && diff <= 70) totalScore += 0.3   // 六分
          else if (diff >= 80 && diff <= 100) totalScore -= 0.3  // 刑
          else if (diff >= 110 && diff <= 130) totalScore += 0.4  // 三合
          else if (diff >= 170 && diff <= 190) totalScore -= 0.4  // 冲
        }
      }
    }

    if (totalScore >= 3) return '有利'
    if (totalScore <= -2) return '不利'
    return '中性'
  } catch (e) {
    return '中性'
  }
}

// 向后兼容的缓存桥接函数（委托给 CacheManager）
function getCache(key: string): any {
  const entry = cache.get(key)
  // CacheManager 存储的是 { data, timestamp, ttl } 格式
  if (entry && entry.data !== undefined) return entry
  return null
}

function setCache(key: string, data: any): void {
  // 兼容两种调用方式：直接存数据 或 存 { data, timestamp } 格式
  if (data && data.data !== undefined && data.timestamp !== undefined) {
    cache.set(key, data)
  } else {
    cache.set(key, { data, timestamp: Date.now() })
  }
}

function removeCache(key: string): void {
  cache.remove(key)
}

export const appService = {
  ZODIAC_SIGNS: ZODIAC_SIGNS,
  PLANETS: PLANETS,

  // ===== 用户资料（支持多个） =====

  // 获取所有个人资料
  getAllProfiles: function(): any[] {
    try {
      var profiles = Taro.getStorageSync('user_profiles') || []
      // 如果没有数据，检查旧格式数据并迁移
      if (profiles.length === 0) {
        var oldProfile = Taro.getStorageSync('user_profile')
        if (oldProfile && oldProfile.name) {
          var migratedProfile = withResolvedBirthLocation({
            id: 'default_' + Date.now(),
            name: oldProfile.name || '我的资料',
            ...oldProfile,
            createdAt: oldProfile.createdAt || new Date().toISOString(),
            updatedAt: oldProfile.updatedAt || new Date().toISOString()
          })
          profiles = [migratedProfile]
          Taro.setStorageSync('user_profiles', profiles)
          Taro.setStorageSync('current_profile_id', migratedProfile.id)
        }
      }
      return profiles
    } catch (e) {
      return []
    }
  },

  // 获取当前选中的个人资料
  getCurrentProfile: function(): any {
    try {
      var profiles = this.getAllProfiles()
      if (profiles.length === 0) return {}
      
      var currentId = Taro.getStorageSync('current_profile_id')
      if (currentId) {
        var profile = profiles.find((p: any) => p.id === currentId)
        if (profile) return profile
      }
      // 如果没有找到，返回第一个
      return profiles[0] || {}
    } catch (e) {
      return {}
    }
  },

  // 设置当前选中的个人资料
  setCurrentProfileId: function(id: string): boolean {
    try {
      Taro.setStorageSync('current_profile_id', id)
      this.clearBirthChartCache()
      return true
    } catch (e) {
      return false
    }
  },

  // 添加新的个人资料
  addProfile: function(profile: any): any {
    try {
      var profiles = this.getAllProfiles()
      var normalized = withResolvedBirthLocation(profile)
      var newProfile = {
        id: 'profile_' + Date.now(),
        name: normalized.name || '新资料',
        ...normalized,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      profiles.push(newProfile)
      Taro.setStorageSync('user_profiles', profiles)
      Taro.setStorageSync('current_profile_id', newProfile.id)
      this.clearBirthChartCache()
      return newProfile
    } catch (e) {
      return null
    }
  },

  // 更新个人资料
  updateProfile: function(id: string, profile: any): any {
    try {
      var profiles = this.getAllProfiles()
      var index = profiles.findIndex((p: any) => p.id === id)
      if (index === -1) return null
      var normalized = withResolvedBirthLocation(profile)
      
      var updatedProfile = {
        ...profiles[index],
        ...normalized,
        updatedAt: new Date().toISOString()
      }
      profiles[index] = updatedProfile
      Taro.setStorageSync('user_profiles', profiles)
      this.clearBirthChartCache()
      return updatedProfile
    } catch (e) {
      return null
    }
  },

  // 删除个人资料
  deleteProfile: function(id: string): boolean {
    try {
      var profiles = this.getAllProfiles()
      var filtered = profiles.filter((p: any) => p.id !== id)
      
      if (filtered.length === 0) {
        // 删除了最后一个资料，清除所有数据
        Taro.removeStorageSync('user_profiles')
        Taro.removeStorageSync('current_profile_id')
        Taro.removeStorageSync('user_profile')
      } else {
        // 如果删除了当前选中的资料，切换到第一个
        var currentId = Taro.getStorageSync('current_profile_id')
        if (currentId === id) {
          Taro.setStorageSync('current_profile_id', filtered[0].id)
        }
        Taro.setStorageSync('user_profiles', filtered)
      }
      
      this.clearBirthChartCache()
      return true
    } catch (e) {
      return false
    }
  },

  // ===== 兼容性方法（保持现有功能） =====

  // 兼容旧方法：getUserProfile 返回当前选中的资料
  getUserProfile: function(): any {
    return this.getCurrentProfile()
  },

  // 兼容旧方法：saveUserProfile 更新当前选中的资料
  saveUserProfile: function(profile: any): boolean {
    try {
      var current = this.getCurrentProfile()
      if (current && current.id) {
        // 更新现有资料
        this.updateProfile(current.id, profile)
      } else {
        // 没有资料，创建新的
        var profiles = this.getAllProfiles()
        if (profiles.length === 0) {
          this.addProfile(profile)
        }
      }
      return true
    } catch (e) {
      return false
    }
  },

  hasUserProfile: function(): boolean {
    return !!this.getCurrentProfile().sign
  },

  // ===== 运势推算 =====

  // 首页专属：个性化运势（基于本命盘行星尊贵度调整权重）
  getPersonalizedHoroscope: function(sign: string, date?: Date, period?: string): any {
    date = date || new Date()
    period = period || 'daily'

    // 检查是否有出生资料
    var profile = this.getUserProfile()
    var hasBirthChart = profile && profile.birthDate && profile.sign

    if (!hasBirthChart) {
      // 没有出生资料：使用通用算法
      return this.getHoroscopeByDate(sign, date, period)
    }

    // 有本命盘：基于本命盘行星尊贵度调整权重，重新计算分数
    var birthChart = this.getUserBirthChart()
    if (!birthChart || !birthChart.planets) {
      return this.getHoroscopeByDate(sign, date, period)
    }

    // === 1. 计算本命盘行星尊贵度（Dignity）→ 权重倍率 ===
    // 行星入庙/旺相则该行星影响力翻倍，失势/落陷则削弱
    var PLANET_DIGNITIES = {
      '太阳': { domicile: ['狮子座'], exaltation: ['白羊座'], detriment: ['水瓶座'], fall: ['天秤座'] },
      '月亮': { domicile: ['巨蟹座'], exaltation: ['金牛座'], detriment: ['摩羯座'], fall: ['天蝎座'] },
      '水星': { domicile: ['双子座', '处女座'], exaltation: ['处女座'], detriment: ['射手座', '双鱼座'], fall: ['双鱼座'] },
      '金星': { domicile: ['金牛座', '天秤座'], exaltation: ['双鱼座'], detriment: ['天蝎座', '白羊座'], fall: ['处女座'] },
      '火星': { domicile: ['白羊座', '天蝎座'], exaltation: ['摩羯座'], detriment: ['天秤座', '金牛座'], fall: ['巨蟹座'] },
      '木星': { domicile: ['射手座', '双鱼座'], exaltation: ['巨蟹座'], detriment: ['双子座', '处女座'], fall: ['摩羯座'] },
      '土星': { domicile: ['摩羯座', '水瓶座'], exaltation: ['天秤座'], detriment: ['巨蟹座', '狮子座'], fall: ['白羊座'] }
    }

    // 从本命盘行星的星座位置计算尊贵度倍率
    function getNatalPlanetMultiplier(planetName: string, planetSign: string): number {
      var dignities = PLANET_DIGNITIES[planetName]
      if (!dignities) return 1.0
      if (dignities.domicile && dignities.domicile.indexOf(planetSign) >= 0) return 2.0   // 入庙：满力
      if (dignities.exaltation && dignities.exaltation.indexOf(planetSign) >= 0) return 1.7 // 旺相：强力
      if (dignities.detriment && dignities.detriment.indexOf(planetSign) >= 0) return 0.5   // 失势：弱力
      if (dignities.fall && dignities.fall.indexOf(planetSign) >= 0) return 0.3             // 落陷：极弱
      return 1.0  // 中性
    }

    // 从本命盘中获取各行星的尊贵度倍率
    var natalMultipliers: Record<string, number> = {
      sun: 1.0, moon: 1.0, mercury: 1.0, venus: 1.0, mars: 1.0, jupiter: 1.0, saturn: 1.0
    }
    var planetKeyMap: Record<string, string> = {
      '太阳': 'sun', '月亮': 'moon', '水星': 'mercury', '金星': 'venus',
      '火星': 'mars', '木星': 'jupiter', '土星': 'saturn'
    }
    for (var i = 0; i < birthChart.planets.length; i++) {
      var p = birthChart.planets[i]
      var key = planetKeyMap[p.planet]
      if (key && p.sign) {
        natalMultipliers[key] = getNatalPlanetMultiplier(p.planet, p.sign)
      }
    }

    // === 2. 计算本命盘行星相位修正 ===
    // 本命盘内行星之间的相位也会影响权重
    // 和谐相位（三分/六分/合相）→ 额外加成；紧张相位（刑/冲）→ 额外削弱
    var aspectBonus: Record<string, number> = {
      sun: 0, moon: 0, mercury: 0, venus: 0, mars: 0, jupiter: 0, saturn: 0
    }
    if (birthChart.aspects && birthChart.aspects.length > 0) {
      for (var ai = 0; ai < birthChart.aspects.length; ai++) {
        var asp = birthChart.aspects[ai]
        var key1 = planetKeyMap[asp.planet1]
        var key2 = planetKeyMap[asp.planet2]
        if (!key1 || !key2) continue
        // 和谐相位：合/三分/六分 → 加成
        if (asp.type === 'conjunction' || asp.type === 'trine' || asp.type === 'sextile') {
          aspectBonus[key1] += 0.15
          aspectBonus[key2] += 0.15
        }
        // 紧张相位：刑/冲 → 削弱
        else if (asp.type === 'square' || asp.type === 'opposition') {
          aspectBonus[key1] -= 0.1
          aspectBonus[key2] -= 0.1
        }
      }
    }

    // 最终权重倍率 = 尊贵度倍率 × (1 + 相位修正)，下限0.3，上限2.5
    function finalMultiplier(planetKey: string): number {
      var base = natalMultipliers[planetKey] || 1.0
      var bonus = aspectBonus[planetKey] || 0
      return Math.max(0.3, Math.min(2.5, base * (1 + bonus)))
    }

    var mulSun = finalMultiplier('sun')
    var mulMoon = finalMultiplier('moon')
    var mulMercury = finalMultiplier('mercury')
    var mulVenus = finalMultiplier('venus')
    var mulJupiter = finalMultiplier('jupiter')
    var mulSaturn = finalMultiplier('saturn')

    // === 3. 用修改后的权重重新计算运势分数 ===
    // 复用通用算法的天文计算逻辑，但权重由本命盘决定
    // 获取当日天象行星位置（通用算法的同一套天文计算）
    var signIdx = -1
    for (var si = 0; si < ZODIAC_SIGNS.length; si++) {
      if (ZODIAC_SIGNS[si].name === sign) { signIdx = si; break }
    }
    if (signIdx < 0) signIdx = 0
    var signLongitude = signIdx * 30

    var currentT = astrology.julianDayToT(astrology.dateToJulianDay(date))
    var curSunLon = astrology.calcSunLongitude(currentT)
    var curMoonLon = astrology.calcMoonLongitude(currentT)
    var curMercuryLon = astrology.calcPlanetLongitude('水星', currentT)
    var curVenusLon = astrology.calcPlanetLongitude('金星', currentT)
    var curJupiterLon = astrology.calcPlanetLongitude('木星', currentT)
    var curSaturnLon = astrology.calcPlanetLongitude('土星', currentT)
    var curUranusLon = astrology.calcPlanetLongitude('天王星', currentT)
    var curNeptuneLon = astrology.calcPlanetLongitude('海王星', currentT)
    var curPlutoLon = astrology.calcPlanetLongitude('冥王星', currentT)
    var curMercuryRetro = curMercuryLon < 0 // 简化判断，取绝对值
    curMercuryLon = Math.abs(curMercuryLon)

    // 周月运：使用正弦余弦分量平均（避免0°/360°跳变）
    var moonPhaseWeight = 0.5
    var weekDayFactor = 1.0
    if (period === 'weekly' || period === 'monthly') {
      var days = period === 'weekly' ? 7 : 30
      var sinS = 0, cosS = 0, sinM = 0, cosM = 0
      var sinV = 0, cosV = 0, sinJ = 0, cosJ = 0, sinSa = 0, cosSa = 0, sinMe = 0, cosMe = 0
      for (var d = 0; d < days; d++) {
        var dDate = new Date(date.getTime() + d * 86400000)
        var dT = astrology.julianDayToT(astrology.dateToJulianDay(dDate))
        var dSun = astrology.calcSunLongitude(dT)
        var dMoon = astrology.calcMoonLongitude(dT)
        var dVenus = astrology.calcPlanetLongitude('金星', dT)
        var dJupiter = astrology.calcPlanetLongitude('木星', dT)
        var dSaturn = astrology.calcPlanetLongitude('土星', dT)
        var dMercury = astrology.calcPlanetLongitude('水星', dT)
        dMercury = Math.abs(dMercury)
        var r2d = Math.PI / 180
        sinS += Math.sin(dSun * r2d); cosS += Math.cos(dSun * r2d)
        sinM += Math.sin(dMoon * r2d); cosM += Math.cos(dMoon * r2d)
        sinV += Math.sin(dVenus * r2d); cosV += Math.cos(dVenus * r2d)
        sinJ += Math.sin(dJupiter * r2d); cosJ += Math.cos(dJupiter * r2d)
        sinSa += Math.sin(dSaturn * r2d); cosSa += Math.cos(dSaturn * r2d)
        sinMe += Math.sin(dMercury * r2d); cosMe += Math.cos(dMercury * r2d)
      }
      curSunLon = Math.atan2(sinS, cosS) * 180 / Math.PI; if (curSunLon < 0) curSunLon += 360
      curMoonLon = Math.atan2(sinM, cosM) * 180 / Math.PI; if (curMoonLon < 0) curMoonLon += 360
      curVenusLon = Math.atan2(sinV, cosV) * 180 / Math.PI; if (curVenusLon < 0) curVenusLon += 360
      curJupiterLon = Math.atan2(sinJ, cosJ) * 180 / Math.PI; if (curJupiterLon < 0) curJupiterLon += 360
      curSaturnLon = Math.atan2(sinSa, cosSa) * 180 / Math.PI; if (curSaturnLon < 0) curSaturnLon += 360
      curMercuryLon = Math.atan2(sinMe, cosMe) * 180 / Math.PI; if (curMercuryLon < 0) curMercuryLon += 360

      // 月相权重
      var moonSunDiff = Math.abs(curMoonLon - curSunLon)
      if (moonSunDiff > 180) moonSunDiff = 360 - moonSunDiff
      if (moonSunDiff < 45) moonPhaseWeight = 0.3       // 新月
      else if (moonSunDiff < 100) moonPhaseWeight = 0.7  // 上弦
      else if (moonSunDiff < 135) moonPhaseWeight = 1.0  // 满月
      else moonPhaseWeight = 0.5                          // 下弦

      // 星期几因子
      weekDayFactor = 1 - Math.abs(date.getDay() - 3) * 0.03
    }

    var moonWeight = astrology.phaseBasedWeight(curMoonLon, signLongitude)
    var venusWeight = astrology.phaseBasedWeight(curVenusLon, signLongitude)
    var sunWeight = astrology.phaseBasedNegWeight(curSunLon, signLongitude)
    var jupiterWeight = astrology.phaseBasedWeight(curJupiterLon, signLongitude)
    var saturnWeight = astrology.phaseBasedNegWeight(curSaturnLon, signLongitude)
    var mercuryWeight = curMercuryRetro ? 0.6 : 1.0


    // === 4. 本命盘活跃度（Transit-to-Natal Aspects）===
    // 当天天象行星与本命盘行星形成相位 → 该维度被"激活"或"压制"
    // 这是通用算法完全没有的维度，是拉开分数差距的核心机制
    // 传统占星学中，行运（Transit）与本命盘（Natal）的相位是推运的核心方法

    // 4.1 提取本命盘行星黄经
    var natalLongitudes: Record<string, number> = {}
    for (var ni = 0; ni < birthChart.planets.length; ni++) {
      var np = birthChart.planets[ni]
      var nKey = planetKeyMap[np.planet]
      if (nKey && np.longitude != null) {
        natalLongitudes[nKey] = np.longitude
      }
    }

    // 4.2 相位强度计算：两颗行星的夹角与目标相位角度越接近，强度越高
    function calcAspectStrength(lon1: number, lon2: number, targetAngle: number, orb: number): number {
      var diff = Math.abs(lon1 - lon2)
      if (diff > 180) diff = 360 - diff
      var deviation = Math.abs(diff - targetAngle)
      if (deviation <= orb) return 1 - deviation / orb  // 越精确越强，0~1
      return 0
    }

    // 4.3 相位定义：目标角度 + 容许度 + 正负属性
    var ASPECTS = [
      { angle: 0,   orb: 8, type: 'harmonious' },  // 合相
      { angle: 60,  orb: 6, type: 'harmonious' },  // 六分
      { angle: 90,  orb: 7, type: 'tense' },       // 刑
      { angle: 120, orb: 8, type: 'harmonious' },  // 三分
      { angle: 180, orb: 8, type: 'tense' },       // 冲
    ]

    // 4.4 计算两颗行星间的最强相位
    // 返回 { strength: 0~1, isHarmonious: boolean }
    function getStrongestAspect(transitLon: number, natalLon: number): { strength: number, isHarmonious: boolean } {
      var bestStrength = 0
      var bestHarmonious = true
      for (var axi = 0; axi < ASPECTS.length; axi++) {
        var axAsp = ASPECTS[axi]
        var s = calcAspectStrength(transitLon, natalLon, axAsp.angle, axAsp.orb)
        if (s > bestStrength) {
          bestStrength = s
          bestHarmonious = axAsp.type === 'harmonious'
        }
      }
      return { strength: bestStrength, isHarmonious: bestHarmonious }
    }

    // 4.5 各维度活跃度计算
    // 每个维度由特定的"当天行星 × 本命盘行星"对决定
    // 和谐相位激活 → 加分；紧张相位压制 → 减分

    // --- 爱情活跃度 ---
    // 当天金星 vs 本命月亮：金星是爱情之星，月亮是情感核心，和谐→情感共振强
    // 当天木星 vs 本命金星：木星扩展金星的爱与美，和谐→恋爱运提升
    // 当天土星 vs 本命金星：土星限制金星，紧张→感情压抑
    var loveActivity = 0
    if (natalLongitudes.moon != null) {
      var loveAsp = getStrongestAspect(curVenusLon, natalLongitudes.moon)
      loveActivity += loveAsp.isHarmonious ? loveAsp.strength * 12 : -loveAsp.strength * 8
    }
    if (natalLongitudes.venus != null) {
      var asp2 = getStrongestAspect(curJupiterLon, natalLongitudes.venus)
      loveActivity += asp2.isHarmonious ? asp2.strength * 10 : -asp2.strength * 6
      var asp3 = getStrongestAspect(curSaturnLon, natalLongitudes.venus)
      loveActivity += asp3.isHarmonious ? asp3.strength * 4 : -asp3.strength * 8
    }

    // --- 事业活跃度 ---
    // 当天木星 vs 本命太阳：木星扩展太阳的自我实现，和谐→事业突破
    // 当天土星 vs 本命太阳：土星考验太阳，紧张→压力大但有磨练
    // 当天水星 vs 本命木星：水星沟通+木星扩展，和谐→谈判/学习运好
    var careerActivity = 0
    if (natalLongitudes.sun != null) {
      var asp4 = getStrongestAspect(curJupiterLon, natalLongitudes.sun)
      careerActivity += asp4.isHarmonious ? asp4.strength * 12 : -asp4.strength * 6
      var asp5 = getStrongestAspect(curSaturnLon, natalLongitudes.sun)
      careerActivity += asp5.isHarmonious ? asp5.strength * 6 : -asp5.strength * 10
    }
    if (natalLongitudes.jupiter != null) {
      var asp6 = getStrongestAspect(curMercuryLon, natalLongitudes.jupiter)
      careerActivity += asp6.isHarmonious ? asp6.strength * 8 : -asp6.strength * 4
    }

    // --- 财运活跃度 ---
    // 当天金星 vs 本命木星：金星价值+木星扩展，和谐→财运亨通
    // 当天木星 vs 本命金星：木星扩展金星的财富吸引力
    // 当天土星 vs 本命木星：土星限制木星的扩张，紧张→破财/保守
    var wealthActivity = 0
    if (natalLongitudes.jupiter != null) {
      var asp7 = getStrongestAspect(curVenusLon, natalLongitudes.jupiter)
      wealthActivity += asp7.isHarmonious ? asp7.strength * 12 : -asp7.strength * 6
      var asp8 = getStrongestAspect(curSaturnLon, natalLongitudes.jupiter)
      wealthActivity += asp8.isHarmonious ? asp8.strength * 4 : -asp8.strength * 10
    }
    if (natalLongitudes.venus != null) {
      var asp9 = getStrongestAspect(curJupiterLon, natalLongitudes.venus)
      wealthActivity += asp9.isHarmonious ? asp9.strength * 10 : -asp9.strength * 5
    }

    // --- 健康活跃度 ---
    // 当天土星 vs 本命月亮：土星压制月亮的滋养，紧张→身心疲惫
    // 当天月亮 vs 本命太阳：日月关系影响精力，和谐→精力充沛
    // 当天火星 vs 本命月亮：火星刺激月亮，紧张→情绪波动/失眠
    var healthActivity = 0
    if (natalLongitudes.moon != null) {
      var asp10 = getStrongestAspect(curSaturnLon, natalLongitudes.moon)
      healthActivity += asp10.isHarmonious ? asp10.strength * 4 : -asp10.strength * 10
      if (natalLongitudes.mars != null) {
        // 火星不在通用计算中但本命盘可能有
        var asp11 = getStrongestAspect(curMoonLon, natalLongitudes.mars)
        healthActivity += asp11.isHarmonious ? asp11.strength * 4 : -asp11.strength * 6
      }
    }
    if (natalLongitudes.sun != null) {
      var asp12 = getStrongestAspect(curMoonLon, natalLongitudes.sun)
      healthActivity += asp12.isHarmonious ? asp12.strength * 8 : -asp12.strength * 4
    }

    // --- 外行星活跃度（天王/海王/冥王） ---
    // 天王星 × 本命太阳 → 事业突发转折、意外机遇
    if (natalLongitudes.sun != null) {
      var uranusAsp = getStrongestAspect(curUranusLon, natalLongitudes.sun)
      careerActivity += uranusAsp.isHarmonious ? uranusAsp.strength * 8 : -uranusAsp.strength * 4
    }
    // 海王星 × 本命金星 → 浪漫幻想、爱情灵感
    if (natalLongitudes.venus != null) {
      var neptuneAsp = getStrongestAspect(curNeptuneLon, natalLongitudes.venus)
      loveActivity += neptuneAsp.isHarmonious ? neptuneAsp.strength * 7 : -neptuneAsp.strength * 4
    }
    // 冥王星 × 本命太阳 → 深层转变，精密相位时才有显著感知（强度>0.7才触发）
    if (natalLongitudes.sun != null) {
      var plutoAsp = getStrongestAspect(curPlutoLon, natalLongitudes.sun)
      if (plutoAsp.strength > 0.7) {
        careerActivity += plutoAsp.isHarmonious ? 6 : -3
        wealthActivity += plutoAsp.isHarmonious ? 4 : -2
      }
    }

    // --- 宫位加成：行运行星落本命盘宫位 ---
    // 专业占星中，行运行星落在哪个宫位决定了对哪个生活领域产生影响
    // 这是相位之外最重要的推运维度
    var houseBoost: Record<string, number> = { love: 0, career: 0, wealth: 0, health: 0 }
    if (birthChart.houses && birthChart.houses.length === 12 && birthChart.ascendant != null) {
      // 宫位查找：根据黄经返回行星落在第几宫（1-based）
      function findHouse(lon: number, houses: number[]): number {
        var n = ((lon % 360) + 360) % 360
        for (var hi = 1; hi < 12; hi++) {
          var cuspStart = houses[hi - 1]
          var cuspEnd = houses[hi]
          // 处理宫位跨越0°边界的情况
          if (cuspStart <= cuspEnd) {
            if (n >= cuspStart && n < cuspEnd) return hi
          } else {
            if (n >= cuspStart || n < cuspEnd) return hi
          }
        }
        return 12  // 兜底：第12宫
      }

      // —— 木星宫位（扩张/机遇） ——
      var jupiterHouse = findHouse(curJupiterLon, birthChart.houses)
      // 每宫映射到1~2个生活维度
      var jupiterMap: Record<number, Record<string, number>> = {
        1:  { health: 5, career: 3 },     // 命宫：活力+自我展现
        2:  { wealth: 7 },                 // 财帛宫：收入增长
        3:  { career: 3, love: 2 },       // 兄弟/学习宫：沟通+短途出行
        4:  { health: 4, love: 4 },       // 家庭宫：安全感+情感根基
        5:  { love: 7 },                   // 恋爱/创作宫
        6:  { career: 4, health: 5 },     // 工作/健康宫
        7:  { love: 6, career: 3 },       // 婚姻/合作宫
        8:  { wealth: 6, love: 3 },       // 偏财/深层关系宫
        9:  { career: 4, love: 3 },       // 远行/高等教育宫
        10: { career: 7 },                 // 事业/公众形象宫
        11: { career: 3, wealth: 4 },     // 社交/人脉宫
        12: { health: 2, love: 2 },       // 潜意识/灵性宫（温和加成）
      }
      var jB = jupiterMap[jupiterHouse] || {}
      for (var dim in jB) { if (jB.hasOwnProperty(dim)) houseBoost[dim] = (houseBoost[dim] || 0) + jB[dim] }

      // —— 土星宫位（压力/考验） ——
      // 土星落在哪个宫位，就给那个领域施加减压（-分），但同时也是磨练的机会（微量+分）
      var saturnHouse = findHouse(curSaturnLon, birthChart.houses)
      var saturnMap: Record<number, Record<string, number>> = {
        1:  { health: -3, career: -2 },   // 命宫：自我约束感强
        2:  { wealth: -4 },               // 财帛宫：财务紧缩
        4:  { health: -3, love: -2 },     // 家庭宫：家庭责任重
        6:  { health: -4, career: -3 },   // 健康/工作宫
        7:  { love: -4, career: -2 },     // 婚姻/合作宫：关系考验
        8:  { wealth: -3, love: -2 },     // 偏财宫：共享资源紧张
        10: { career: -4 },               // 事业宫：职场压力
        12: { health: -3 },               // 潜意识宫：心理内耗
      }
      var sB = saturnMap[saturnHouse] || {}
      for (var dim in sB) { if (sB.hasOwnProperty(dim)) houseBoost[dim] = (houseBoost[dim] || 0) + sB[dim] }

      // 宫位加成范围 [-12, +15]（扩宽）
      for (var dim in houseBoost) {
        if (houseBoost.hasOwnProperty(dim)) {
          houseBoost[dim] = Math.max(-12, Math.min(15, houseBoost[dim]))
        }
      }
    }

    // 活跃度 clamp 到 ±22 范围（扩宽后区分度更大）
    loveActivity = Math.max(-22, Math.min(22, loveActivity))
    careerActivity = Math.max(-22, Math.min(22, careerActivity))
    wealthActivity = Math.max(-22, Math.min(22, wealthActivity))
    healthActivity = Math.max(-22, Math.min(22, healthActivity))

    // === 5. 核心差异：权重 × 本命盘倍率 + 本命盘活跃度，去掉随机项 ===
    // 通用算法: love = 50 + moonWeight×20 + venusWeight×15 - saturnWeight×5 + rng×15
    // 个性化算法: love = 50 + moonWeight×(20×月亮倍率) + venusWeight×(15×金星倍率) - saturnWeight×(5×土星倍率) + loveActivity + 5
    // 两个差异化维度：① 权重倍率（长期稳定）② 活跃度（每天变化）
    // 个性化去掉rng随机项，让分数完全由星象+本命盘决定

    var loveBase = 50 + moonWeight * (28 * mulMoon) + venusWeight * (22 * mulVenus) - saturnWeight * (8 * mulSaturn) + loveActivity + 6 + (moonPhaseWeight - 0.5) * 14 + houseBoost.love
    var love = Math.round(Math.max(25, Math.min(98, loveBase)))

    var mercuryPosWeight = astrology.phaseBasedWeight(curMercuryLon, signLongitude)
    var careerBase = 50 + (1 - sunWeight) * (20 * mulSun) + mercuryWeight * (15 * mulMercury) + mercuryPosWeight * 8 + careerActivity + 6 + (weekDayFactor - 1) * 14 + houseBoost.career
    var career = Math.round(Math.max(25, Math.min(98, careerBase)))

    var wealthBase = 50 + venusWeight * (22 * mulVenus) + jupiterWeight * (22 * mulJupiter) - saturnWeight * (12 * mulSaturn) + wealthActivity + 5 + (moonPhaseWeight - 0.5) * 12 + houseBoost.wealth
    var wealth = Math.round(Math.max(25, Math.min(98, wealthBase)))

    var healthBase = 50 + (1 - saturnWeight) * (20 * mulSaturn) + moonWeight * (15 * mulMoon) + healthActivity + 6 + (moonPhaseWeight - 0.5) * 10 + houseBoost.health
    var health = Math.round(Math.max(25, Math.min(98, healthBase)))

    // 综合运势：加权平均
    var overallBase = love * 0.3 + career * 0.25 + wealth * 0.25 + health * 0.2
    var overall = Math.round(Math.max(25, Math.min(98, overallBase)))

    // === 5. 组装结果 ===
    // 获取通用算法结果以复用幸运信息等字段
    var baseHoroscope = this.getHoroscopeByDate(sign, date, period)

    return {
      ...baseHoroscope,
      overall: overall,
      love: love,
      career: career,
      wealth: wealth,
      health: health,
      score: overall,
      _personalized: true,
      _birthChartUsed: true,
      _natalWeightMultipliers: {
        sun: Math.round(mulSun * 100) / 100,
        moon: Math.round(mulMoon * 100) / 100,
        mercury: Math.round(mulMercury * 100) / 100,
        venus: Math.round(mulVenus * 100) / 100,
        jupiter: Math.round(mulJupiter * 100) / 100,
        saturn: Math.round(mulSaturn * 100) / 100
      },
      _natalActivity: {
        love: Math.round(loveActivity * 10) / 10,
        career: Math.round(careerActivity * 10) / 10,
        wealth: Math.round(wealthActivity * 10) / 10,
        health: Math.round(healthActivity * 10) / 10
      }
    }
  },

  getDailyHoroscope: function(sign: string, date?: Date): any {
    date = date || new Date()
    return this.getHoroscopeByDate(sign, date, 'daily')
  },

  getHoroscopeByDate: function(sign: string, date: Date, period?: string): any {
    period = period || 'daily'
    date = date || new Date()
    var dateStr = astrology.formatDate(date)
    
    // 旧缓存清理已迁移到 cache.migrateLegacyKeys()，在 app.tsx 启动时执行一次
    // 不再每次请求都遍历清理旧版本 key
    
    var cacheKey = 'horoscope_' + sign + '_' + dateStr + '_' + period

    var cached = cache.get(cacheKey)
    if (cached && cached.data !== undefined) {
      return cached.data
    }

    var horoscope = astrology.generateHoroscopeData(sign, dateStr, period)
    cache.set(cacheKey, { data: horoscope, timestamp: Date.now() }, CACHE_TTL.HOROSCOPE)
    return horoscope
  },

  // 从后端文案库获取今日运势文案（异步，前端调用后替换content）
  fetchDailyTexts: async function(horoscope: any, date: Date, period?: string): Promise<Record<string, string>> {
    var celestial = horoscope._celestial || {}
    var dayOffset = date.getDay() // 0-6，用于7条轮换
    var currentPeriod = period || horoscope._period || 'daily'
    var dateStr = astrology.formatDate(date) // 具体日期字符串，格式 yyyy-mm-dd
    var { Network } = await import('@/network')

    try {
      var res = await Network.request({
        url: '/api/daily-texts-batch',
        method: 'GET',
        data: {
          jupiterSign: celestial.jupiterSign || '双子座',
          saturnSign: celestial.saturnSign || '双鱼座',
          mercuryRetrograde: celestial.mercuryRetrograde ? 'true' : 'false',
          scoreOverall: getScoreRange(horoscope.overall),
          scoreLove: getScoreRange(horoscope.love),
          scoreCareer: getScoreRange(horoscope.career),
          scoreWealth: getScoreRange(horoscope.wealth),
          scoreHealth: getScoreRange(horoscope.health),
          dayOffset: dayOffset,
          period: currentPeriod,
          dateStr: dateStr
        },
        timeout: 8000
      })
      console.log('批量文案库API返回, statusCode:', res.statusCode)
      if (res.statusCode === 200 && res.data && res.data.status === 'success' && res.data.data) {
        var batchData = res.data.data || {}
        var newContent: Record<string, string> = {}
        var types = ['overall', 'love', 'career', 'wealth', 'health']
        for (var i = 0; i < types.length; i++) {
          var t = types[i]
          newContent[t] = batchData[t] || (horoscope.content[t] || '')
        }
        return newContent
      }
    } catch (e) {
      console.log('批量文案库请求失败', e)
    }
    // 失败返回原内容
    var fallback: Record<string, string> = {}
    for (var t of ['overall', 'love', 'career', 'wealth', 'health']) {
      fallback[t] = horoscope.content[t] || ''
    }
    return fallback
  },

  // 拼接版大众文案获取（星座详情页使用）
  fetchAssembledPublicTexts: async function(horoscope: any, date: Date, period?: string, sign?: string): Promise<Record<string, string>> {
    var celestial = horoscope._celestial || {}
    var dateStr = astrology.formatDate(date)
    var { Network } = await import('@/network')

    try {
      var res = await Network.request({
        url: '/api/assembled-public-texts',
        method: 'GET',
        data: {
          sign: sign || '',
          jupiterSign: celestial.jupiterSign || '双子座',
          saturnSign: celestial.saturnSign || '双鱼座',
          mercuryRetrograde: celestial.mercuryRetrograde ? 'true' : 'false',
          scoreOverall: getScoreRange(horoscope.overall),
          scoreLove: getScoreRange(horoscope.love),
          scoreCareer: getScoreRange(horoscope.career),
          scoreWealth: getScoreRange(horoscope.wealth),
          scoreHealth: getScoreRange(horoscope.health),
          dateStr: dateStr,
          period: period || 'daily'
        },
        timeout: 8000
      })
      console.log('拼接版大众文案API返回, statusCode:', res.statusCode)
      if (res.statusCode === 200 && res.data && res.data.status === 'success' && res.data.data) {
        var batchData = res.data.data || {}
        var newContent: Record<string, string> = {}
        var types = ['overall', 'love', 'career', 'wealth', 'health']
        for (var i = 0; i < types.length; i++) {
          var t = types[i]
          newContent[t] = batchData[t] || (horoscope.content[t] || '')
        }
        return newContent
      }
    } catch (e) {
      console.log('拼接版大众文案请求失败', e)
    }
    // 失败时回退到旧接口
    return appService.fetchPublicDailyTexts(horoscope, date, period, sign)
  },

  // 拼接版个性化文案获取（首页使用）
  fetchAssembledPersonalTexts: async function(horoscope: any, date: Date, period?: string, sign?: string, natalInfluence?: string): Promise<Record<string, string>> {
    var celestial = horoscope._celestial || {}
    var dateStr = astrology.formatDate(date)
    var { Network } = await import('@/network')

    try {
      var res = await Network.request({
        url: '/api/assembled-personal-texts',
        method: 'GET',
        data: {
          sign: sign || '',
          jupiterSign: celestial.jupiterSign || '双子座',
          saturnSign: celestial.saturnSign || '双鱼座',
          mercuryRetrograde: celestial.mercuryRetrograde ? 'true' : 'false',
          scoreOverall: getScoreRange(horoscope.overall),
          scoreLove: getScoreRange(horoscope.love),
          scoreCareer: getScoreRange(horoscope.career),
          scoreWealth: getScoreRange(horoscope.wealth),
          scoreHealth: getScoreRange(horoscope.health),
          natalInfluence: natalInfluence || '中性',
          dateStr: dateStr,
          period: period || 'daily'
        },
        timeout: 8000
      })
      console.log('拼接版个性化文案API返回, statusCode:', res.statusCode)
      if (res.statusCode === 200 && res.data && res.data.status === 'success' && res.data.data) {
        var batchData = res.data.data || {}
        var newContent: Record<string, string> = {}
        var types = ['overall', 'love', 'career', 'wealth', 'health']
        for (var i = 0; i < types.length; i++) {
          var t = types[i]
          newContent[t] = batchData[t] || (horoscope.content[t] || '')
        }
        return newContent
      }
    } catch (e) {
      console.log('拼接版个性化文案请求失败', e)
    }
    // 失败时回退到旧接口
    return appService.fetchDailyTexts(horoscope, date, period)
  },

  // 大众版文案获取（星座详情页使用 - 旧版，作为降级）
  fetchPublicDailyTexts: async function(horoscope: any, date: Date, period?: string, sign?: string): Promise<Record<string, string>> {
    var celestial = horoscope._celestial || {}
    var dayOffset = date.getDay()
    var currentPeriod = period || horoscope._period || 'daily'
    var dateStr = astrology.formatDate(date)
    var { Network } = await import('@/network')

    try {
      var res = await Network.request({
        url: '/api/public-texts-batch',
        method: 'GET',
        data: {
          jupiterSign: celestial.jupiterSign || '双子座',
          saturnSign: celestial.saturnSign || '双鱼座',
          mercuryRetrograde: celestial.mercuryRetrograde ? 'true' : 'false',
          scoreOverall: getScoreRange(horoscope.overall),
          scoreLove: getScoreRange(horoscope.love),
          scoreCareer: getScoreRange(horoscope.career),
          scoreWealth: getScoreRange(horoscope.wealth),
          scoreHealth: getScoreRange(horoscope.health),
          dayOffset: dayOffset,
          period: currentPeriod,
          dateStr: dateStr,
          sign: sign || ''
        },
        timeout: 8000
      })
      console.log('大众版文案API返回, statusCode:', res.statusCode)
      if (res.statusCode === 200 && res.data && res.data.status === 'success' && res.data.data) {
        var batchData = res.data.data || {}
        var newContent: Record<string, string> = {}
        var types = ['overall', 'love', 'career', 'wealth', 'health']
        for (var i = 0; i < types.length; i++) {
          var t = types[i]
          newContent[t] = batchData[t] || (horoscope.content[t] || '')
        }
        return newContent
      }
    } catch (e) {
      console.log('大众版文案请求失败', e)
    }
    // 失败返回原内容
    var fallback: Record<string, string> = {}
    for (var t of ['overall', 'love', 'career', 'wealth', 'health']) {
      fallback[t] = horoscope.content[t] || ''
    }
    return fallback
  },

  // 新增：使用AI生成运势的异步方法
  getHoroscopeByAI: async function(sign: string, date: Date, period?: string): Promise<any> {
    period = period || 'daily'
    date = date || new Date()
    var dateStr = astrology.formatDate(date)
    var cacheKey = 'horoscope_ai_' + sign + '_' + dateStr + '_' + period

    var cached = cache.get(cacheKey)
    if (cached && cached.data !== undefined && cached.version === 'ai_v3') {
      return cached.data
    }

    var requestAttempt = async function(attempt: number): Promise<any> {
      try {
        const { Network } = await import('@/network')
        const res = await Network.request({
          url: '/api/horoscope',
          method: 'GET',
          data: {
            sign: sign,
            date: dateStr,
            period: period
          },
          timeout: 120000
        })
        
        console.log('后端运势API statusCode:', res.statusCode, 'attempt:', attempt)
        
        const responseData = res.data
        if (res.statusCode === 200 && responseData && responseData.status === 'success' && responseData.data) {
          console.log('AI运势数据解析成功! overall:', responseData.data.overall, 'wealth:', responseData.data.wealth, 'health:', responseData.data.health)
          const horoscope = responseData.data
          cache.set(cacheKey, { data: horoscope, timestamp: Date.now(), version: 'ai_v3' }, CACHE_TTL.AI_HOROSCOPE)
          return horoscope
        } else if (res.statusCode === 500 && attempt < 2) {
          console.log('API返回500，重试中...')
          await new Promise(function(r) { setTimeout(r, 2000) })
          return requestAttempt(attempt + 1)
        } else {
          console.log('API返回格式不匹配, statusCode:', res.statusCode, 'data:', JSON.stringify(responseData).substring(0, 200))
          throw new Error('API返回格式错误')
        }
      } catch (error) {
        if (attempt < 2) {
          console.log('API调用失败，重试中...', error)
          await new Promise(function(r) { setTimeout(r, 2000) })
          return requestAttempt(attempt + 1)
        }
        throw error
      }
    }

    try {
      return await requestAttempt(1)
    } catch (error) {
      console.log('AI运势生成失败，使用本地算法:', error)
      var horoscope = astrology.generateHoroscopeData(sign, dateStr, period)
      cache.set(cacheKey, { data: horoscope, timestamp: Date.now() - 55 * 60 * 1000 })
      return horoscope
    }
  },

  // ===== 本命盘 =====

  getUserBirthChart: function(): any {
    var profile = this.getUserProfile()
    if (!profile.birthDate || !profile.sign) return null

    var latitude = profile.latitude || 39.9042
    var longitude = profile.longitude || 116.4074
    var locationKey = profile.birthLocation || 'default'
    var cacheKey = 'birth_chart_' + profile.sign + '_' + profile.birthDate + '_' + (profile.birthTime || '12:00') + '_' + locationKey + '_' + latitude + '_' + longitude
    var cached = cache.get(cacheKey)
    if (cached && cached.data !== undefined) return cached.data

    var chart = astrology.generateBirthChart(
      profile.birthDate,
      profile.birthTime || '12:00',
      latitude,
      longitude
    )

    cache.set(cacheKey, { data: chart, timestamp: Date.now() }, CACHE_TTL.BIRTH_CHART)
    return chart
  },

  // 计算本命盘影响方向：有利/中性/不利
  getNatalInfluence: function(sign?: string): string {
    return getNatalInfluence(sign || '')
  },

  getNatalHoroscope: function(sign?: string, birthDate?: string): any {
    var profile = this.getUserProfile()
    var targetSign = sign || profile.sign || '白羊座'
    var targetBirthDate = birthDate || profile.birthDate
    var targetBirthTime = profile.birthTime || '12:00'
    var targetLatitude = profile.latitude || 39.9042
    var targetLongitude = profile.longitude || 116.4074
    
    var cacheKey = 'natal_horoscope_' + targetSign + '_' + (targetBirthDate || 'no-date') + '_' + targetBirthTime + '_' + targetLatitude + '_' + targetLongitude
    
    // 正常读取缓存（不再每次 removeCache 导致缓存失效）
    var cached = cache.get(cacheKey)
    if (cached && cached.data !== undefined) {
      return cached.data
    }
    
    var natalHoroscope = astrology.generateNatalHoroscope(targetSign, targetBirthDate, targetBirthTime, targetLatitude, targetLongitude)
    cache.set(cacheKey, { data: natalHoroscope, timestamp: Date.now() }, CACHE_TTL.NATAL_HOROSCOPE)
    return natalHoroscope
  },

  clearBirthChartCache: function(): void {
    var profile = this.getUserProfile()
    if (profile.sign && profile.birthDate) {
      var latitude = profile.latitude || 39.9042
      var longitude = profile.longitude || 116.4074
      var locationKey = profile.birthLocation || 'default'
      var key = 'birth_chart_' + profile.sign + '_' + profile.birthDate + '_' + (profile.birthTime || '12:00') + '_' + locationKey + '_' + latitude + '_' + longitude
      cache.remove(key)
    }
  },

  clearProfileRelatedCache: function(profile?: any): void {
    var target = profile || this.getUserProfile()
    if (!target) return

    if (target.sign) {
      cache.invalidatePattern('horoscope_' + target.sign + '_')
      cache.invalidatePattern('horoscope_ai_' + target.sign + '_')
      cache.invalidatePattern('natal_horoscope_' + target.sign + '_')
      cache.invalidatePattern('birth_chart_' + target.sign + '_')
    }

    if (target.birthDate) {
      cache.invalidatePattern(target.birthDate)
    }
  },

  // ===== 天象事件 =====

  getCurrentCelestialEvents: function(): any[] {
    return astrology.generateCelestialEvents(new Date())
  },

  // ===== 行星位置 =====

  getCurrentPlanetPositions: function(): any[] {
    return astrology.getAllPlanetPositions(new Date())
  },

  // ===== 星座配对 =====

  getCompatibility: function(sign1: string, sign2: string): any {
    var cacheKey = 'compatibility_' + sign1 + '_' + sign2
    var cached = cache.get(cacheKey)
    if (cached && cached.data !== undefined) {
      return cached.data
    }

    var result = astrology.getCompatibility(sign1, sign2)
    cache.set(cacheKey, { data: result, timestamp: Date.now() }, CACHE_TTL.COMPATIBILITY)
    return result
  },

  // ===== 事件图标 =====

  getEventIcon: function(type: string): string {
    var icons = {
      eclipse: '🌑',
      meteor_shower: '☄️',
      conjunction: '⭐',
      opposition: '🌗',
      retrograde: '🔄',
      full_moon: '🌕',
      new_moon: '🌑',
      fullmoon: '🌕',
      newmoon: '🌑'
    }
    return icons[type] || '✨'
  },

  // ===== 初见运势 =====

  // 检查是否是初次进入
  isFirstVisit: function(): boolean {
    try {
      var firstVisitTime = Taro.getStorageSync('first_visit_time')
      return !firstVisitTime
    } catch (e) {
      return true
    }
  },

  // 记录初次进入时间
  recordFirstVisit: function(): void {
    try {
      var firstVisitTime = Taro.getStorageSync('first_visit_time')
      if (!firstVisitTime) {
        Taro.setStorageSync('first_visit_time', new Date().toISOString())
      }
    } catch (e) {}
  },

  // 获取初次进入时间
  getFirstVisitTime: function(): Date | null {
    try {
      var timeStr = Taro.getStorageSync('first_visit_time')
      if (timeStr) {
        return new Date(timeStr)
      }
    } catch (e) {}
    return null
  },

  // 生成初见运势
  generateFirstMeetingFortune: function(birthDate: string, birthTime?: string, birthPlace?: string): any {
    var firstVisitTime = this.getFirstVisitTime() || new Date()
    
    // 根据生日确定星座
    var sign = astrology.getZodiacSignByDate(birthDate)
    
    // 生成基于初见时间的运势
    var baseHoroscope = this.getHoroscopeByDate(sign, firstVisitTime, 'daily')
    
    // 幸运元素
    var luckyColors = ['樱花粉', '玫瑰红', '薰衣草紫', '天空蓝', '薄荷绿']
    var luckyNumbers = [3, 7, 8, 9, 12, 21, 23, 28]
    var luckyDirections = ['东', '南', '西', '北', '东南', '西南', '东北', '西北']
    
    // 根据初见时间的分钟数选择幸运元素
    var minute = firstVisitTime.getMinutes()
    var luckyColor = luckyColors[minute % luckyColors.length]
    var luckyNumber = luckyNumbers[minute % luckyNumbers.length]
    var luckyDirection = luckyDirections[minute % luckyDirections.length]
    
    // 计算综合分数（基于初见时间和星座）
    var dayOfYear = Math.floor((firstVisitTime.getTime() - new Date(firstVisitTime.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24))
    var overallScore = 70 + (dayOfYear % 30)
    
    // 各维度分数
    var loveScore = Math.min(100, overallScore + 5 + (minute % 10))
    var careerScore = Math.min(100, overallScore - 5 + (minute % 8))
    var wealthScore = Math.min(100, overallScore + (minute % 12))
    var healthScore = Math.min(100, overallScore - 3 + (minute % 7))
    
    // 初见寄语
    var messages = [
      '在这个特别的时刻相遇，是命运最美的安排。珍惜这份缘分，用真心去呵护，让爱情之花在时光中绽放得更加绚烂。',
      '每一次初见都是久别重逢。愿你们的故事从这一刻开始，书写出最美丽的篇章。',
      '缘分让我们相遇，时光让我们相知。愿这份初见的美好，成为你们永恒的回忆。',
      '在茫茫人海中相遇，本身就是一种奇迹。愿你们珍惜这份缘分，携手走过人生的每一个春夏秋冬。',
      '初见是惊鸿一瞥，愿这份惊艳能延续成一生的陪伴。'
    ]
    var message = messages[minute % messages.length]
    
    return {
      firstVisitTime: firstVisitTime.toISOString(),
      firstVisitTimeDisplay: formatFirstVisitTime(firstVisitTime),
      birthDate: birthDate,
      birthTime: birthTime || '12:00',
      birthPlace: birthPlace || '',
      sign: sign,
      overall: overallScore,
      love: loveScore,
      career: careerScore,
      wealth: wealthScore,
      health: healthScore,
      luckyColor: luckyColor,
      luckyNumber: luckyNumber,
      luckyDirection: luckyDirection,
      message: message,
      _celestial: baseHoroscope._celestial || {}
    }
  },

  // 标记已完成初见运势
  setHasCompletedFirstMeeting: function() {
    Taro.setStorageSync('has_completed_first_meeting', true)
  },

  // 检查是否已完成初见运势
  hasCompletedFirstMeeting: function(): boolean {
    return !!Taro.getStorageSync('has_completed_first_meeting')
  }
}

// 格式化初见时间显示
function formatFirstVisitTime(date: Date): string {
  var year = date.getFullYear()
  var month = date.getMonth() + 1
  var day = date.getDate()
  var hour = date.getHours().toString().padStart(2, '0')
  var minute = date.getMinutes().toString().padStart(2, '0')
  return `${year}年${month}月${day}日 ${hour}:${minute}`
}
