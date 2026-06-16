# 运势生成全流程逻辑

## 一、完整流程图

```
用户打开首页
    │
    ▼
loadData()
    │
    ├─ 1. 获取用户资料 getUserProfile()
    │     → { sign: "金牛座", birthDate: "1990-05-15", ... }
    │
    ├─ 2. 调用 loadHoroscopeWithTexts(sign, dateStr)
    │     │
    │     ▼
    │   ┌─────────────────────────────────────────────────────┐
    │   │  第一步：本地同步计算（毫秒级）                        │
    │   │                                                     │
    │   │  appService.getDailyHoroscope(sign, dateStr)        │
    │   │     │                                               │
    │   │     ▼                                               │
    │   │  检查缓存（v12_key + sign + date + period）         │
    │   │     │                                               │
    │   │     ├─ 命中且<1小时 → 直接返回                      │
    │   │     │                                               │
    │   │     └─ 未命中 → 调用 astrology.generateHoroscopeData│
    │   │           │                                         │
    │   │           ▼                                         │
    │   │   ┌───────────────────────────────────────────┐     │
    │   │   │  A. 今日运势 (period='daily')              │     │
    │   │   │                                           │     │
    │   │   │  1. 计算种子 seed=signToSeed(sign,date)   │     │
    │   │   │  2. 创建种子随机数 rng=seededRandom(seed)  │     │
    │   │   │  3. 计算当日真实行星位置                    │     │
    │   │   │     - 太阳 calculateSunPosition(date)      │     │
    │   │   │     - 月亮 calculateMoonPosition(date)     │     │
    │   │   │     - 水星 calculatePlanetPosition('水星')  │     │
    │   │   │     - 金星 calculatePlanetPosition('金星')  │     │
    │   │   │     - 木星 calculatePlanetPosition('木星')  │     │
    │   │   │     - 土星 calculatePlanetPosition('土星')  │     │
    │   │   │  4. 计算行星与本命星座的夹角                  │     │
    │   │   │     sunAngle=|sunLon-signLon|              │     │
    │   │   │  5. 计算各行星权重                          │     │
    │   │   │     sunWeight, moonWeight, venusWeight     │     │
    │   │   │     jupiterWeight, saturnWeight            │     │
    │   │   │     mercuryWeight(逆行?0.6:1.0)            │     │
    │   │   │  6. 计算各维度分数 ★详见下方公式★            │     │
    │   │   │  7. 综合运势=加权平均                       │     │
    │   │   │     overall=love*0.3+career*0.25           │     │
    │   │   │           +wealth*0.25+health*0.2          │     │
    │   │   │  8. 计算幸运信息                            │     │
    │   │   │     getAstrologicalLuckyInfo(...)           │     │
    │   │   │  9. 计算速配星座                            │     │
    │   │   │     getTop3Matches(sign)                   │     │
    │   │   │  10. 返回 horoscope 对象（content为空占位）   │     │
    │   │   └───────────────────────────────────────────┘     │
    │   │                                                     │
    │   │   ┌───────────────────────────────────────────┐     │
    │   │   │  B. 周/月运势 (period='weekly'/'monthly')  │     │
    │   │   │                                           │     │
    │   │   │  1. 遍历7/30天，计算每天行星位置            │     │
    │   │   │  2. 用正弦/余弦分量求行星平均位置           │     │
    │   │   │     circularAvg(sinAvg, cosAvg)            │     │
    │   │   │  3. 水星逆行天数>一半则标记逆行             │     │
    │   │   │  4. 计算月相权重                           │     │
    │   │   │     新月0.3 / 上弦0.7 / 满月1.0 / 下弦0.5 │     │
    │   │   │  5. 计算星期几影响（周运特有）              │     │
    │   │   │     weekDayFactor=1-|dayOfWeek-3|*0.03     │     │
    │   │   │  6. 用独立种子保证周/月≠日                  │     │
    │   │   │     periodSeed=seed*100+signIdx+偏移       │     │
    │   │   │  7. 计算分数（同日运公式+月相/星期修正）    │     │
    │   │   │  8. 其余同日运                            │     │
    │   │   └───────────────────────────────────────────┘     │
    │   │                                                     │
    │   │  缓存结果（1小时有效）                               │
    │   └─────────────────────────────────────────────────────┘
    │
    │  setTodayHoroscope(h)  ← 先展示分数和UI框架
    │
    │     │
    │     ▼
    │   ┌─────────────────────────────────────────────────────┐
    │   │  第二步：异步获取文案（1-3秒）                       │
    │   │                                                     │
    │   │  if (h._celestial) {                                │
    │   │    appService.fetchDailyTexts(h, date)              │
    │   │      │                                              │
    │   │      ▼                                              │
    │   │    1. 从 horoscope 提取参数                         │
    │   │       jupiterSign, saturnSign,                     │
    │   │       mercuryRetrograde,                           │
    │   │       scoreOverall/Love/Career/Wealth/Health       │
    │   │       dayOffset, period, dateStr                   │
    │   │                                                     │
    │   │    2. 分数→分数段转换                               │
    │   │       getScoreRange(score)                          │
    │   │       90→"90-100", 84→"80-89", 73→"70-79"         │
    │   │                                                     │
    │   │    3. 调用后端API                                   │
    │   │       GET /api/daily-texts-batch                    │
    │   │       参数：jupiterSign, saturnSign,               │
    │   │             mercuryRetrograde,                     │
    │   │             scoreOverall/Love/...,                 │
    │   │             dayOffset, period, dateStr             │
    │   │                                                     │
    │   │       ┌─────────────────────────────────────┐      │
    │   │       │  后端 AppService.getDailyTextsBatch  │      │
    │   │       │                                     │      │
    │   │       │  1. 选择文案库                       │      │
    │   │       │     daily→dailyTexts                │      │
    │   │       │     weekly→weeklyTexts              │      │
    │   │       │     monthly→monthlyTexts            │      │
    │   │       │                                     │      │
    │   │       │  2. 构造组合Key                      │      │
    │   │       │     "木星星座_土星星座_顺行/逆行"     │      │
    │   │       │                                     │      │
    │   │       │  3. 4级降级查找                      │      │
    │   │       │     ① 精确匹配                      │      │
    │   │       │     ② 同木星+同水星状态              │      │
    │   │       │     ③ 同土星+同水星状态              │      │
    │   │       │     ④ 任意+同水星状态                │      │
    │   │       │     ⑤ 周/月降级到日文案库            │      │
    │   │       │                                     │      │
    │   │       │  4. 计算文案索引                      │      │
    │   │       │     dateSeed=y*10000+m*100+d         │      │
    │   │       │     index=|dateSeed|%7               │      │
    │   │       │                                     │      │
    │   │       │  5. 从文案库取文案                    │      │
    │   │       │     combo["分数段_运势类型"][index]    │      │
    │   │       │     例：combo["80-89_综合运势"][3]    │      │
    │   │       │                                     │      │
    │   │       │  6. 返回5个维度的文案                 │      │
    │   │       │     {overall,love,career,wealth,health}│    │
    │   │       └─────────────────────────────────────┘      │
    │   │                                                     │
    │   │    4. 替换 horoscope.content                        │
    │   │       h.content = newContent                        │
    │   │       delete h._celestial                          │
    │   │       setTodayHoroscope({...h}) ← 更新UI显示文案   │
    │   │                                                     │
    │   │    5. 失败时 → 使用本地文案降级                      │
    │   │   }                                                 │
    │   └─────────────────────────────────────────────────────┘
    │
    ▼
页面完整展示
 - 星盘图（Canvas绘制）
 - 分数（overall/love/career/wealth/health）
 - 文案（从后端文案库获取）
 - 幸运颜色/数字/速配星座
```

---

## 二、日运势分数计算公式

### 种子
```
seed = signToSeed(sign, targetDate)  // 星座+日期 → 唯一种子
rng = seededRandom(seed)             // 确定性随机数生成器
```

### 行星位置
```
sunPos = calculateSunPosition(targetDate)       // 当天太阳
moonPos = calculateMoonPosition(targetDate)      // 当天月亮
mercuryPos = calculatePlanetPosition('水星', targetDate)
venusPos = calculatePlanetPosition('金星', targetDate)
jupiterPos = calculatePlanetPosition('木星', targetDate)
saturnPos = calculatePlanetPosition('土星', targetDate)
```

### 权重计算
```
sunWeight = sunAngle / 180                           // 太阳越远→越大
moonWeight = (180 - moonAngle) / 180                 // 月亮越近→越大
mercuryWeight = mercuryRetro ? 0.6 : 1.0             // 逆行=0.6
venusWeight = (180 - venusAngle) / 180               // 金星越近→越大
jupiterWeight = (180 - jupiterAngle) / 180           // 木星越近→越大
saturnWeight = saturnAngle / 180                      // 土星越远→越大
```

### 分数公式
```
爱情 = 50 + moonWeight×20 + venusWeight×15 - saturnWeight×5 + rng()×15
事业 = 50 + (1-sunWeight)×15 + mercuryWeight×15 + rng()×15
财运 = 50 + venusWeight×15 + jupiterWeight×15 - saturnWeight×8 + rng()×12
健康 = 50 + (1-saturnWeight)×15 + moonWeight×10 + rng()×15
综合 = love×0.3 + career×0.25 + wealth×0.25 + health×0.2
```

### 范围限制
```
每个维度: max(30, min(98, score))
```

---

## 三、周/月运势分数计算公式

### 种子（★ 与日运不同！）
```
periodSeed = dateToSeed(targetDate) * 100 + getSignIndex(sign) + (weekly ? 50000 : 100000)
periodRng = seededRandom(periodSeed)
```

### 行星位置（平均位置）
```
遍历7/30天，用正弦/余弦分量求平均:
for (di = 0; di < days; di++) {
  累加 sin(行星经度) / cos(行星经度)
}
avgSunLon = circularAvg(sinSum/days, cosSum/days)
avgMoonLon = circularAvg(sinSum/days, cosSum/days)
// ... 同理其他行星
mercuryRetro = mercuryRetroCount > days/2
```

### 权重计算（同日运公式，但用平均位置）
```
sunWeight = sunAngle / 180
moonWeight = (180 - moonAngle) / 180                 // ★ 但月亮平均位置 vs 当天位置差异大！
mercuryWeight = mercuryRetro ? 0.6 : 1.0
mercuryPosWeight = (180 - mercuryAngle) / 180        // ★ 日运没有这个！
venusWeight = (180 - venusAngle) / 180
jupiterWeight = (180 - jupiterAngle) / 180
saturnWeight = saturnAngle / 180
```

### 月相权重（日运没有！）
```
moonSunDiff = (avgMoonLon - avgSunLon) % 360
新月期(<45° or >315°):    moonPhaseWeight = 0.3  // 低能量，适合规划
上弦月(45°~135°):         moonPhaseWeight = 0.7  // 上升能量
满月期(135°~225°):        moonPhaseWeight = 1.0  // 高峰能量
下弦月(225°~315°):        moonPhaseWeight = 0.5  // 释放能量
```

### 星期几影响（周运特有）
```
dayOfWeek = targetDate.getDay()
weekDayFactor = 1 - |dayOfWeek - 3| × 0.03
// 周三=1.0, 周二/四=0.97, 周一/五=0.94, 周日/六=0.91
```

### 分数公式（★ 多了月相和星期修正）
```
爱情 = 50 + moonWeight×20 + venusWeight×15 - saturnWeight×5 + periodRng()×15 + (moonPhaseWeight-0.5)×10
事业 = 50 + (1-sunWeight)×15 + mercuryWeight×10 + mercuryPosWeight×5 + periodRng()×15 + (weekDayFactor-1)×10
财运 = 50 + venusWeight×15 + jupiterWeight×15 - saturnWeight×8 + periodRng()×12 + (moonPhaseWeight-0.5)×8
健康 = 50 + (1-saturnWeight)×15 + moonWeight×10 + periodRng()×15 + (moonPhaseWeight-0.5)×6
综合 = love×0.3 + career×0.25 + wealth×0.25 + health×0.2
```

---

## 四、各行星权重的影响

| 行星 | 权重名 | 影响的维度 | 权重范围 | 影响逻辑 |
|------|--------|-----------|---------|---------|
| 太阳 | sunWeight | 事业 | 0~1 | 与星座越近权重越高→事业越好 |
| 月亮 | moonWeight | 爱情、健康 | 0~1 | 与星座越近权重越高→爱情/健康越好 |
| 水星 | mercuryWeight | 事业 | 0.6/1.0 | 逆行=0.6→事业降分 |
| 金星 | venusWeight | 爱情、财运 | 0~1 | 与星座越近权重越高→爱情/财运越好 |
| 木星 | jupiterWeight | 财运 | 0~1 | 与星座越近权重越高→财运越好 |
| 土星 | saturnWeight | 爱情、财运、健康 | 0~1 | 与星座越近→爱情/财运/健康越低（挑战） |

---

## 五、种子随机数机制

```
seed = signToSeed(sign, date)  // 星座+日期 → 唯一种子
rng = seededRandom(seed)       // 确定性随机数生成器

特点：
- 同一星座+同一日期 → 永远生成相同分数
- 不同日期 → 不同分数（rng()*15带来0~15分波动）
- 同一天刷新 → 分数不变（一致性保证）
```

---

## 六、文案索引机制

```
dateSeed = y*10000 + m*100 + d  // 2024-05-20 → 20240520
index = |dateSeed| % 7           // 20240520 % 7 = 3 → 第4条文案

特点：
- 同一日期永远返回同一条文案
- 不同日期返回不同条文案
- 7天一个循环
```

---

## 七、后端文案库查找机制

### 1. 组合Key构造
```
"木星星座_土星星座_顺行/逆行"
例: "双子座_双鱼座_顺行"
```

### 2. 4级降级查找
```
① 精确匹配: "双子座_双鱼座_顺行"
② 同木星+同水星: "双子座_*_顺行"
③ 同土星+同水星: "*_双鱼座_顺行"
④ 任意+同水星: "*_*_顺行"
⑤ 周/月降级到日文案库
```

### 3. 文案Key格式
```
"分数段_运势类型"
例: "80-89_综合运势", "90-100_爱情运势"
```

---

## 八、缓存策略

| 缓存位置 | Key格式 | 有效期 | 说明 |
|---------|---------|-------|------|
| 内存+Storage | `horoscope_cache_v12_金牛座_2024-05-20_daily` | 1小时 | 分数+占位文案 |
| 后端文案库 | 无缓存（直接查对象） | 永久 | 静态文案数据 |

---

## 九、日/周/月核心差异总结

| 差异点 | 日运势 | 周/月运势 | 影响程度 |
|--------|--------|----------|---------|
| 种子 | `signToSeed(sign, date)` | `dateToSeed(date)*100+signIdx+偏移` | ★★★ rng()波动完全独立 |
| 行星位置 | 当天位置 | 7/30天平均位置 | ★ 月亮差异大(90°+)，其他小 |
| 月相权重 | 无 | `moonPhaseWeight` (0.3~1.0) | ★★ 爱情最多影响+5分 |
| 星期几 | 无 | `weekDayFactor` (0.91~1.0) | ★ 事业最多影响-0.9分 |
| 水星位置权重 | 无 | `mercuryPosWeight` (0~1) | ★ 事业额外+0~5分 |
| rng()波动 | `rng()×12~15` | `periodRng()×12~15` | ★★★ 最大0~15分差异 |

### 最大脱节幅度
```
爱情: |rng_A()-rng_B()|×15 + 月相修正 ≈ 最大20分
事业: |rng_A()-rng_B()|×15 + 星期修正 ≈ 最大16分
财运: |rng_A()-rng_B()|×12 + 月相修正 ≈ 最大16分
健康: |rng_A()-rng_B()|×15 + 月相修正 ≈ 最大18分
```

**极端情况下，日运和周/月运同一个维度可以差 16~20 分！**

---

## 十、文案库数量

### 后端运势文案库
| 周期 | 组合数 | 分数段 | 维度 | 条数/条件 | 小计 |
|------|--------|--------|------|----------|------|
| 日运势 | 12 | 6 | 5 | 7 | 2,520 |
| 周运势 | 12 | 6 | 5 | 1 | 360 |
| 月运势 | 12 | 6 | 5 | 1 | 360 |
| 小计 | | | | | 3,240 |

### 本地生成文案库
| 本地库 | 数量 | 条数/条 | 总计 |
|--------|------|---------|------|
| 相位文案 | 5 | 7 | 35 |
| 上升星座 | 12 | 7 | 84 |
| 本命盘 | 12×5 | 7 | 420 |
| 小计 | | | 539 |

### 总计: 3,779 条
