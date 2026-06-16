// @ts-nocheck
import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import './index.css'

type ChartMode = 'natal' | 'transit' | 'overlay'
type DayKey = 'yesterday' | 'today' | 'tomorrow' | 'custom'

const natalState = {
  label: '本命盘',
  summary: '太阳白羊、月亮巨蟹、上升天秤：核心主动，情绪重安全感，外在重关系平衡。',
  score: '88',
  title: '本命盘优势：主动、敏锐、会照顾关系氛围',
  text: '本命盘默认文案强调长期人格结构；切到行运盘后才显示随日期变化的当日运势。',
  note: '默认显示本命盘和本命盘文案。切到行运盘后，时间按钮会联动星盘、评分、文案。',
  summaryLabel: '展开本命盘明细',
  sunLabel: '本命太阳',
  moonLabel: '本命月亮',
  planets: ['白羊 18° · 第七宫', '巨蟹 06° · 第十宫', '双鱼 22° · 第六宫', '金牛 11° · 第八宫', '射手 02° · 第三宫'],
  deg: ['18deg', '96deg', '342deg', '41deg', '212deg', '250deg'],
  center: '本命盘',
}

const transitStates = {
  yesterday: {
    label: '昨天 14:30',
    summary: '太阳双子，月亮处女，适合整理细节和复盘关系',
    score: '79',
    title: '适合复盘，不适合硬冲',
    text: '昨天的能量更偏整理和收尾，正式版会按旧逻辑重新生成对应日期的运势。',
    planets: ['双子 16°', '处女 21°', '巨蟹 01°', '金牛 27°', '双子 28°'],
    deg: ['16deg', '171deg', '121deg', '257deg', '30deg', '288deg'],
  },
  today: {
    label: '今天 14:30',
    summary: '太阳双子，月亮天秤，适合轻量推进和关系沟通',
    score: '86',
    title: '状态稳定，适合推进小事',
    text: '评分和文案继续走旧逻辑，这里只把结果做成更清楚的卡片展示。',
    planets: ['双子 17°', '天秤 04°', '巨蟹 02°', '金牛 28°', '双子 29°'],
    deg: ['17deg', '94deg', '138deg', '268deg', '32deg', '296deg'],
  },
  tomorrow: {
    label: '明天 14:30',
    summary: '太阳双子，月亮天蝎，直觉增强但情绪更深',
    score: '82',
    title: '直觉变强，决策要慢一点',
    text: '明天更适合观察和确认信息，不适合在情绪顶点做不可逆决定。',
    planets: ['双子 18°', '天蝎 16°', '巨蟹 03°', '金牛 29°', '巨蟹 00°'],
    deg: ['18deg', '226deg', '153deg', '279deg', '35deg', '300deg'],
  },
  custom: {
    label: '选中日期',
    summary: '这里展示选择日期后的专业行运盘和对应运势',
    score: '84',
    title: '选定日期后同步刷新星盘和运势',
    text: '正式版接入日期选择器后，会调用原有星体运动、评分和文案生成链路。',
    planets: ['按日期计算', '按日期计算', '按日期计算', '按日期计算', '按日期计算'],
    deg: ['42deg', '126deg', '188deg', '242deg', '84deg', '318deg'],
  },
}

const spreadCards = [
  { icon: '✦', title: '单牌', desc: '今日建议' },
  { icon: '☽', title: '三牌', desc: '过去 / 现在 / 未来' },
  { icon: '♡', title: '关系', desc: '双方状态' },
  { icon: '✧', title: '事业', desc: '行动建议' },
]

const signCards = [
  { icon: '♈', name: '白羊座', meta: '今日 86 · 火象' },
  { icon: '♉', name: '金牛座', meta: '今日 79 · 土象' },
  { icon: '♊', name: '双子座', meta: '今日 88 · 风象' },
  { icon: '♋', name: '巨蟹座', meta: '今日 74 · 水象' },
  { icon: '♌', name: '狮子座', meta: '今日 90 · 火象' },
  { icon: '♍', name: '处女座', meta: '今日 82 · 土象' },
]

const libraryCards = [
  { sigil: '○', code: 'FOOL', name: '愚人', meta: '开始 · 冒险' },
  { sigil: '♕', code: 'EMPRESS', name: '女皇', meta: '滋养 · 丰盛' },
  { sigil: '☽', code: 'MOON', name: '月亮', meta: '直觉 · 迷雾' },
  { sigil: '✦', code: 'STAR', name: '星星', meta: '希望 · 疗愈' },
]

function getChartState(mode: ChartMode, day: DayKey) {
  if (mode === 'natal') return natalState

  const transit = transitStates[day]

  if (mode === 'overlay') {
    return {
      ...transit,
      label: `${transit.label} · 叠加盘`,
      summary: `本命太阳白羊被当前${transit.planets[0]}触发，今天的重点在行动力、表达和关系反馈。`,
      title: '叠加盘解读：看今天的行运如何触发你的本命结构',
      text: '叠加盘把当前行运放回出生盘里解释，比单独看今日运势更专业。',
      note: '叠加盘显示本命结构 + 当前行运触发点。正式实现复用老本命盘和行运计算，不改公式。',
      summaryLabel: '展开叠加盘明细',
      sunLabel: '本命太阳 / 行运太阳',
      moonLabel: '本命月亮 / 行运月亮',
      planets: [`白羊 18° ⇄ ${transit.planets[0]}`, `巨蟹 06° ⇄ ${transit.planets[1]}`, transit.planets[2], transit.planets[3], transit.planets[4]],
      center: '叠加盘',
    }
  }

  return {
    ...transit,
    note: '行运盘随时间变化。点击昨天 / 今天 / 明天后，星盘、评分、文案一起变。',
    summaryLabel: '展开行运行星明细',
    sunLabel: '行运太阳',
    moonLabel: '行运月亮',
    center: '行运盘',
  }
}

function TarotCard({ sigil, code, raised = false }: { sigil: string; code: string; raised?: boolean }) {
  return (
    <View className={`ui-tarot-card ${raised ? 'ui-tarot-card--raised' : ''}`}>
      <Text className="ui-card-sigil">{sigil}</Text>
      <Text className="ui-card-name">{code}</Text>
    </View>
  )
}

export default function StyleDemo() {
  const [mode, setMode] = useState<ChartMode>('natal')
  const [day, setDay] = useState<DayKey>('today')
  const [detailOpen, setDetailOpen] = useState(false)
  const chartState = getChartState(mode, day)

  return (
    <View className="ui-demo-page">
      <View className="ui-demo-top">
        <Text className="ui-kicker">浅粉 UI H5 调试页</Text>
        <Text className="ui-page-title">首页默认本命盘，时间切换后星盘和文案一起变化。</Text>
        <Text className="ui-page-desc">
          这个页面先用于浏览器调 UI。正式落地时继续使用老版本专业星体运动、本命盘、行运盘、评分计算和文案生成逻辑。
        </Text>
      </View>

      <View className="ui-rule-grid">
        <View className="ui-rule"><Text className="ui-rule-title">首页星盘</Text><Text className="ui-rule-desc">默认本命盘，可切行运盘 / 叠加盘。</Text></View>
        <View className="ui-rule"><Text className="ui-rule-title">列表收缩</Text><Text className="ui-rule-desc">行星位置默认收起，需要时展开。</Text></View>
        <View className="ui-rule"><Text className="ui-rule-title">塔罗视觉</Text><Text className="ui-rule-desc">牌库用小牌面缩略图，不用大汉字。</Text></View>
      </View>

      <View className="ui-phone ui-phone--home">
        <View className="ui-screen ui-screen--tall">
          <View className="ui-nav"><Text>今日星图</Text><Text className="ui-avatar">我</Text></View>
          <View className="ui-hero">
            <Text className="ui-eyebrow">白羊座 · 个人星图</Text>
            <Text className="ui-title">先看你的本命结构，再看今天如何被触发</Text>
            <Text className="ui-desc">首页把完整星盘放进来：默认本命盘，切到行运盘后，点击昨天 / 今天 / 明天，星盘位置、评分、文案一起变。</Text>
          </View>

          <View className="ui-profile">
            <View className="ui-profile-main"><Text className="ui-profile-face">陈</Text><View><Text className="ui-profile-name">陈曦 · 白羊座</Text><Text className="ui-profile-meta">1996.04.08 09:30 · 上海 · 上升天秤</Text></View></View>
            <Text className="ui-switch-btn">切换资料</Text>
          </View>

          <View className="ui-panel">
            <View className="ui-panel-head"><Text className="ui-panel-title">本命盘 + 行运星盘</Text><Text className="ui-pill">默认本命盘</Text></View>
            <View className="ui-mode-tabs">
              {(['natal', 'transit', 'overlay'] as ChartMode[]).map((item) => (
                <Text key={item} className={`ui-mode-tab ${mode === item ? 'active' : ''}`} onClick={() => setMode(item)}>
                  {item === 'natal' ? '本命盘' : item === 'transit' ? '行运盘' : '叠加盘'}
                </Text>
              ))}
            </View>
            <View className="ui-tabs">
              {(['yesterday', 'today', 'tomorrow', 'custom'] as DayKey[]).map((item) => (
                <Text key={item} className={`ui-tab ${day === item ? 'active' : ''}`} onClick={() => setDay(item)}>
                  {item === 'yesterday' ? '昨天' : item === 'today' ? '今天' : item === 'tomorrow' ? '明天' : '选日期'}
                </Text>
              ))}
            </View>
            <View className="ui-home-chart-panel">
              <View className="ui-chart-stage">
                <View className="ui-astro-chart">
                  <View className="ui-natal-ring" />
                  {Array.from({ length: 12 }).map((_, index) => (
                    <View key={index} className="ui-orbit-line" style={{ transform: `rotate(${index * 30}deg)` }} />
                  ))}
                  {['☉', '☽', '☿', '♀', '♂', '♃'].map((planet, index) => (
                    <Text key={planet} className="ui-planet" style={{ '--deg': chartState.deg[index] }}>
                      {planet}
                    </Text>
                  ))}
                  <Text className="ui-chart-mode-label">{chartState.center}</Text>
                </View>
              </View>
              <View className="ui-chart-copy">
                <View className="ui-large-result"><Text className="ui-large-result-title">{chartState.label}</Text><Text className="ui-large-result-text">{chartState.summary}</Text></View>
                <Text className="ui-sync-note">{chartState.note}</Text>
                <View className="ui-detail-toggle" onClick={() => setDetailOpen((value) => !value)}>
                  <Text>{detailOpen ? '收起明细' : chartState.summaryLabel}</Text>
                </View>
                {detailOpen && (
                  <View className="ui-chart-list">
                    <View className="ui-chart-row"><Text>{chartState.sunLabel}</Text><Text>{chartState.planets[0]}</Text></View>
                    <View className="ui-chart-row"><Text>{chartState.moonLabel}</Text><Text>{chartState.planets[1]}</Text></View>
                    <View className="ui-chart-row"><Text>水星</Text><Text>{chartState.planets[2]}</Text></View>
                    <View className="ui-chart-row"><Text>金星</Text><Text>{chartState.planets[3]}</Text></View>
                    <View className="ui-chart-row"><Text>木星</Text><Text>{chartState.planets[4]}</Text></View>
                  </View>
                )}
              </View>
            </View>
          </View>

          <View className="ui-panel">
            <View className="ui-panel-head"><Text className="ui-panel-title">当前解读</Text><Text className="ui-pill">文案联动</Text></View>
            <View className="ui-score-row"><Text className="ui-score">{chartState.score}</Text><View className="ui-copy"><Text className="ui-copy-title">{chartState.title}</Text><Text className="ui-copy-text">{chartState.text}</Text></View></View>
          </View>

          <View className="ui-mini-grid">
            {[
              ['感情', 82],
              ['事业', 78],
              ['财富', 72],
              ['健康', 90],
            ].map(([label, value]) => (
              <View key={label as string} className="ui-mini"><Text>{label} {value}</Text><View className="ui-bar"><View className="ui-fill" style={{ width: `${value}%` }} /></View></View>
            ))}
          </View>
        </View>
      </View>

      <View className="ui-page-label"><Text>塔罗、配对、星座列表</Text></View>

      <View className="ui-phone-grid">
        <View className="ui-phone">
          <View className="ui-screen">
            <View className="ui-nav"><Text>塔罗</Text><Text className="ui-avatar">塔</Text></View>
            <View className="ui-hero"><Text className="ui-eyebrow">抽牌 / 牌阵 / 历史</Text><Text className="ui-title">塔罗保留漂亮卡面，而不是文字按钮</Text><Text className="ui-desc">单牌、三牌、关系牌阵、牌库和历史都保留，但视觉用牌面和图标来表达。</Text></View>
            <View className="ui-tabs"><Text className="ui-tab active">抽牌</Text><Text className="ui-tab">牌库</Text><Text className="ui-tab">历史</Text></View>
            <View className="ui-spread-grid">
              {spreadCards.map((item) => <View key={item.title} className="ui-spread-card"><Text className="ui-spread-icon">{item.icon}</Text><Text className="ui-spread-title">{item.title}</Text><Text className="ui-spread-desc">{item.desc}</Text></View>)}
            </View>
            <View className="ui-panel"><View className="ui-tarot-row"><TarotCard sigil="☽" code="MOON" /><TarotCard sigil="✦" code="STAR" raised /><TarotCard sigil="☉" code="SUN" /></View><View className="ui-btn"><Text>开始抽牌</Text></View></View>
            <View className="ui-panel"><Text className="ui-copy-title">最近一次结果</Text><Text className="ui-copy-text">月亮 · 正位。可查看完整解释、重新抽牌、保存历史、分享给好友。</Text></View>
          </View>
        </View>

        <View className="ui-phone">
          <View className="ui-screen">
            <View className="ui-nav"><Text>星座配对</Text><Text className="ui-avatar">配</Text></View>
            <View className="ui-hero"><Text className="ui-eyebrow">关系分析</Text><Text className="ui-title">双星座缩略卡 + 专业评分</Text><Text className="ui-desc">配对计算不动，视觉上恢复为两个星座缩略图和连接关系。</Text></View>
            <View className="ui-panel"><View className="ui-pair-visual"><View className="ui-match-card"><Text className="ui-match-thumb">♌</Text><Text className="ui-match-name">狮子座</Text><Text className="ui-match-meta">火象 · 我</Text></View><Text className="ui-match-link">♡</Text><View className="ui-match-card"><Text className="ui-match-thumb">♓</Text><Text className="ui-match-name">双鱼座</Text><Text className="ui-match-meta">水象 · 对方</Text></View></View></View>
            <View className="ui-panel"><View className="ui-score-row"><Text className="ui-score">88</Text><View className="ui-copy"><Text className="ui-copy-title">有吸引力，也需要边界</Text><Text className="ui-copy-text">沟通、默契、信任、长期关系分项都保留，点开进入完整配对详情。</Text></View></View></View>
            <View className="ui-chart-list"><View className="ui-chart-row"><Text>沟通指数</Text><Text>84</Text></View><View className="ui-chart-row"><Text>默契指数</Text><Text>91</Text></View><View className="ui-chart-row"><Text>长期稳定</Text><Text>79</Text></View></View>
          </View>
        </View>

        <View className="ui-phone">
          <View className="ui-screen">
            <View className="ui-nav"><Text>星座列表</Text><Text className="ui-avatar">星</Text></View>
            <View className="ui-hero"><Text className="ui-eyebrow">十二星座</Text><Text className="ui-title">星座列表要有缩略图</Text><Text className="ui-desc">每个星座用符号缩略图、元素和今日分数，不再是纯文字列表。</Text></View>
            <View className="ui-tabs"><Text className="ui-tab active">全部</Text><Text className="ui-tab">火象</Text><Text className="ui-tab">土象</Text><Text className="ui-tab">水象</Text></View>
            <View className="ui-sign-grid">
              {signCards.map((item) => <View key={item.name} className="ui-sign-thumb"><Text className="ui-sign-art">{item.icon}</Text><Text className="ui-sign-name">{item.name}</Text><Text className="ui-sign-meta">{item.meta}</Text></View>)}
            </View>
          </View>
        </View>
      </View>

      <View className="ui-page-label"><Text>塔罗牌库：牌面缩略图，不用大汉字</Text></View>
      <View className="ui-phone">
        <View className="ui-screen">
          <View className="ui-nav"><Text>塔罗牌库</Text><Text className="ui-avatar">库</Text></View>
          <View className="ui-hero"><Text className="ui-eyebrow">tarot-library</Text><Text className="ui-title">搜索、分类、牌面缩略图</Text><Text className="ui-desc">牌库以卡面为视觉主体，文字只做说明。</Text></View>
          <View className="ui-panel"><Text className="ui-search">搜索牌名 / 关键词 / 主题</Text></View>
          <View className="ui-tabs"><Text className="ui-tab active">全部</Text><Text className="ui-tab">大阿卡那</Text><Text className="ui-tab">圣杯</Text><Text className="ui-tab">权杖</Text></View>
          <View className="ui-library-grid">
            {libraryCards.map((item) => <View key={item.name} className="ui-library-card"><TarotCard sigil={item.sigil} code={item.code} /><Text className="ui-library-name">{item.name}</Text><Text className="ui-library-meta">{item.meta}</Text></View>)}
          </View>
        </View>
      </View>
    </View>
  )
}
