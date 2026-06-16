import { useEffect, useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ArrowLeft, Briefcase, Coins, Heart, Sparkles, Star } from 'lucide-react-taro'
import Starfield from '@/components/starfield'
import MercuryRetrogradeMiniTag from '@/components/mercury-retrograde-mini-tag'
import { EmptyState } from '@/components/ui/empty-state'
import { PageShell } from '@/components/ui/page-shell'
import { SectionCard } from '@/components/ui/section-card'
import { appService } from '@/services/app-service'
import { astrology } from '@/utils/astrology'
import { constants } from '@/utils/constants'
import { addEmojiToText, getFortuneTitleWithEmoji } from '@/utils/kaomoji'
import './index.css'

const PERIODS = [
  { label: '今日', value: 'daily' },
  { label: '本周', value: 'weekly' },
  { label: '本月', value: 'monthly' },
] as const

type FortuneKey = 'overall' | 'love' | 'career' | 'wealth' | 'health'
type DetailMode = 'public' | 'personal'

const FORTUNE_CONFIG: Array<{
  key: FortuneKey
  label: string
  title: string
  tabHint: string
  mrKey: string
  color: string
  icon: any
}> = [
  {
    key: 'overall',
    label: '综合',
    title: getFortuneTitleWithEmoji('overall', '综合运势'),
    tabHint: '整体状态',
    mrKey: '综合运势',
    color: '#e94f9b',
    icon: Star,
  },
  {
    key: 'love',
    label: '感情',
    title: getFortuneTitleWithEmoji('love', '感情运势'),
    tabHint: '关系互动',
    mrKey: '爱情运势',
    color: '#f472b6',
    icon: Heart,
  },
  {
    key: 'career',
    label: '事业',
    title: getFortuneTitleWithEmoji('career', '事业运势'),
    tabHint: '工作推进',
    mrKey: '事业运势',
    color: '#60a5fa',
    icon: Briefcase,
  },
  {
    key: 'wealth',
    label: '财富',
    title: getFortuneTitleWithEmoji('wealth', '财富运势'),
    tabHint: '资源变化',
    mrKey: '财运运势',
    color: '#fbbf24',
    icon: Coins,
  },
  {
    key: 'health',
    label: '健康',
    title: getFortuneTitleWithEmoji('health', '健康运势'),
    tabHint: '状态修复',
    mrKey: '健康运势',
    color: '#34d399',
    icon: Sparkles,
  },
]

const QUALITY_COPY = {
  cardinal: '更愿意先发起、先表态、先把局面带动起来。',
  fixed: '更擅长稳住节奏，确认方向后会持续推进。',
  mutable: '更擅长根据环境变化调整方法，保持灵活。',
} as const

const RELATIONSHIP_COPY = {
  fire: '关系里更需要回应感和共同热情，越有互动越容易点燃状态。',
  earth: '关系里更重视稳定兑现和可靠陪伴，实际行动比口头表达更重要。',
  air: '关系里重视交流和精神同频，聊得来往往是第一步。',
  water: '关系里需要被理解和被照顾，安全感会直接影响投入度。',
} as const

const FORTUNE_LEVEL_COPY = [
  { min: 90, label: '高能窗口', text: '当前维度明显抬升，适合主动推进。' },
  { min: 75, label: '顺势推进', text: '状态整体顺滑，适合稳步展开动作。' },
  { min: 60, label: '平衡观察', text: '机会和波动并存，适合边观察边调整。' },
  { min: 0, label: '放慢节奏', text: '更适合保守处理，先稳住状态再行动。' },
] as const

const STORY_MAP: Record<string, { title: string, source: string, symbol: string, impression: string }> = {
  白羊座: {
    title: '白羊座的来历',
    source: '白羊座常与金羊的神话联系在一起，象征开局、勇气和向前冲的生命力。',
    symbol: '白羊的形象像一记直接的发令枪，代表先行动、再证明。',
    impression: '落到现实里，白羊常给人热烈、直接、反应快的第一印象。',
  },
  金牛座: {
    title: '金牛座的来历',
    source: '金牛座常被联想到神话中化身白牛的故事，因此自带稳定、吸附和占有资源的意味。',
    symbol: '牛的形象代表土地、资源，以及持续耕耘的能力。',
    impression: '现实里的金牛更看重安全、质感和可长期兑现的关系。',
  },
  双子座: {
    title: '双子座的来历',
    source: '双子座对应双生兄弟的神话，强调连接、交流和双重视角。',
    symbol: '它的核心不是摇摆，而是能同时看到两个方向。',
    impression: '所以双子常显得聪明、灵活、反应快，也更爱追问还有没有别的可能。',
  },
  巨蟹座: {
    title: '巨蟹座的来历',
    source: '巨蟹座在神话里常与守护和牺牲相关，因此带着很强的情感防卫与照顾本能。',
    symbol: '蟹壳象征边界，柔软的内里象征情绪与依恋。',
    impression: '现实里的巨蟹通常慢热、细腻，对熟悉的人会非常保护。',
  },
  狮子座: {
    title: '狮子座的来历',
    source: '狮子座常被联想到巨狮神话，象征权威、荣誉与不可忽视的存在感。',
    symbol: '狮子的形象天然带有舞台中心和领袖气质。',
    impression: '所以狮子座常自带光感，既希望被看见，也愿意照亮别人。',
  },
  处女座: {
    title: '处女座的来历',
    source: '处女座常与丰收女神或秩序象征联系在一起，强调纯净、方法和修正能力。',
    symbol: '它代表把混乱整理成方法，把粗糙打磨成标准。',
    impression: '现实里的处女座通常敏锐、细致，善于发现问题并让事情变得更完善。',
  },
  天秤座: {
    title: '天秤座的来历',
    source: '天秤座在神话里经常和正义、平衡、审美联系在一起，是少见的器物象征。',
    symbol: '天秤不是摇摆，而是在权衡不同立场后的最优解。',
    impression: '所以天秤座常显得温和、讲分寸，也很在意关系里的公平和好看。',
  },
  天蝎座: {
    title: '天蝎座的来历',
    source: '天蝎座与猎户和巨蝎的神话相关，象征危险、力量、深度与强烈洞察。',
    symbol: '蝎子的形象带有防御性，也带有一击即中的判断力。',
    impression: '现实里的天蝎通常不爱把一切说透，但感知力很强，也更看重真实。',
  },
  射手座: {
    title: '射手座的来历',
    source: '射手座常与半人马导师的神话有关，兼具野性、本能与智慧、教育的双重面向。',
    symbol: '弓箭代表方向感，拉弓则代表对更远目标的渴望。',
    impression: '因此射手座常显得乐观、自由、外向，对新世界和新经验有天然兴趣。',
  },
  摩羯座: {
    title: '摩羯座的来历',
    source: '摩羯座在神话里常被解释为带着鱼尾的山羊形象，意味着攀登与生存并存。',
    symbol: '它既要向上，也要在复杂环境里稳住自己。',
    impression: '现实里的摩羯往往克制、耐压、有长期主义，喜欢把结果做扎实。',
  },
  水瓶座: {
    title: '水瓶座的来历',
    source: '水瓶座常与天界侍酒者相关，象征知识、分享和把新事物带给大众。',
    symbol: '水瓶倒出的不是情绪，而是理念、观点和新鲜空气。',
    impression: '所以水瓶座往往独立、前卫、爱思考，也常和主流保持一点距离。',
  },
  双鱼座: {
    title: '双鱼座的来历',
    source: '双鱼座常与化鱼逃离危险的神话有关，象征共情、想象和连接。',
    symbol: '两条鱼相反游动，像理想与现实、感受与边界之间的拉扯。',
    impression: '现实里的双鱼通常温柔、敏感、富有想象力，也更容易受氛围影响。',
  },
}

function getNaturalMonthStart(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

function getNaturalMonthEnd(date: Date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

function getNaturalWeekStart(date: Date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.setDate(diff))
}

function getNaturalWeekEnd(date: Date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? 0 : 7)
  return new Date(d.setDate(diff))
}

function getFortuneLevel(score: number) {
  return FORTUNE_LEVEL_COPY.find((item) => score >= item.min) || FORTUNE_LEVEL_COPY[FORTUNE_LEVEL_COPY.length - 1]
}

function withAlpha(color: string, alpha: number) {
  const normalized = color.replace('#', '')
  if (normalized.length !== 6) return `rgba(244, 114, 182, ${alpha})`
  const r = parseInt(normalized.slice(0, 2), 16)
  const g = parseInt(normalized.slice(2, 4), 16)
  const b = parseInt(normalized.slice(4, 6), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export default function HoroscopeDetail() {
  const [sign, setSign] = useState('')
  const [period, setPeriod] = useState<'daily' | 'weekly' | 'monthly'>('daily')
  const [horoscope, setHoroscope] = useState<any>(null)
  const [signInfo, setSignInfo] = useState<any>(null)
  const [mercuryRetrogradeInfo, setMercuryRetrogradeInfo] = useState<any>(null)
  const [detailMode, setDetailMode] = useState<DetailMode>('public')
  const [activeFortuneTab, setActiveFortuneTab] = useState<FortuneKey>('overall')

  useEffect(() => {
    const params = Taro.getCurrentInstance().router?.params
    const signName = decodeURIComponent(params?.sign || '')
    const nextMode: DetailMode = params?.mode === 'personal' ? 'personal' : 'public'
    const nextSign = signName || appService.getCurrentProfile()?.sign || constants.ZODIAC_SIGNS[0].name

    setDetailMode(nextMode)
    setSign(nextSign)
    setSignInfo(constants.ZODIAC_SIGNS.find((item) => item.name === nextSign) || constants.ZODIAC_SIGNS[0])
    void loadHoroscope(nextSign, period, nextMode)
  }, [])

  const loadHoroscope = async (
    signName: string,
    currentPeriod: 'daily' | 'weekly' | 'monthly',
    mode: DetailMode = detailMode
  ) => {
    const today = new Date()
    const profile = appService.getCurrentProfile()
    const canUsePersonalMode = mode === 'personal' && profile?.birthDate && (profile.sign === signName || !profile.sign)
    const data = canUsePersonalMode
      ? appService.getPersonalizedHoroscope(signName, today, currentPeriod)
      : appService.getHoroscopeByDate(signName, today, currentPeriod)

    setHoroscope(data)

    if (data && data._celestial) {
      try {
        const newContent = canUsePersonalMode
          ? await appService.fetchAssembledPersonalTexts(
            data,
            today,
            currentPeriod,
            signName,
            appService.getNatalInfluence(signName)
          )
          : await appService.fetchAssembledPublicTexts(data, today, currentPeriod, signName)

        data.content = newContent
        delete data._celestial
        setHoroscope({ ...data })
      } catch {
        delete data._celestial
        setHoroscope({ ...data })
      }
    }

    try {
      const { Network } = await import('@/network')
      const requestData: Record<string, string> = {
        date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`,
        period: currentPeriod,
        sign: signName,
        scoreRange: data ? astrology.getScoreRange(data.overall) : '',
        fortuneType: '综合运势',
        dateSeed: String(today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate()),
      }

      if (currentPeriod === 'weekly') {
        requestData.rangeStart = `${getNaturalWeekStart(today).getFullYear()}-${String(getNaturalWeekStart(today).getMonth() + 1).padStart(2, '0')}-${String(getNaturalWeekStart(today).getDate()).padStart(2, '0')}`
        requestData.rangeEnd = `${getNaturalWeekEnd(today).getFullYear()}-${String(getNaturalWeekEnd(today).getMonth() + 1).padStart(2, '0')}-${String(getNaturalWeekEnd(today).getDate()).padStart(2, '0')}`
      } else if (currentPeriod === 'monthly') {
        requestData.rangeStart = `${getNaturalMonthStart(today).getFullYear()}-${String(getNaturalMonthStart(today).getMonth() + 1).padStart(2, '0')}-${String(getNaturalMonthStart(today).getDate()).padStart(2, '0')}`
        requestData.rangeEnd = `${getNaturalMonthEnd(today).getFullYear()}-${String(getNaturalMonthEnd(today).getMonth() + 1).padStart(2, '0')}-${String(getNaturalMonthEnd(today).getDate()).padStart(2, '0')}`
      }

      const res = await Network.request({
        url: '/api/mercury-retrograde',
        method: 'GET',
        data: requestData,
        timeout: 5000,
      })

      if (res.statusCode === 200 && res.data?.status === 'success' && res.data?.data) {
        setMercuryRetrogradeInfo(res.data.data)
      } else {
        setMercuryRetrogradeInfo(null)
      }
    } catch {
      setMercuryRetrogradeInfo(null)
    }
  }

  const switchPeriod = (next: 'daily' | 'weekly' | 'monthly') => {
    setPeriod(next)
    void loadHoroscope(sign, next, detailMode)
  }

  const handleBack = () => {
    if (Taro.getCurrentPages().length > 1) {
      Taro.navigateBack()
      return
    }

    Taro.navigateTo({
      url: '/pages/signs/index',
    })
  }

  if (!signInfo) {
    return (
      <View className="horoscope-detail">
        <Starfield />
        <EmptyState icon="✨" title="星座信息不存在" description="请返回重选星座。" />
      </View>
    )
  }

  const accentColor = constants.ZODIAC_COLORS[signInfo.name] || signInfo.elementColor || '#f472b6'
  const periodLabel = PERIODS.find((item) => item.value === period)?.label || '今日'
  const modeText = detailMode === 'personal' ? '个人星盘联动' : '公共星座档案'
  const activeConfig = FORTUNE_CONFIG.find((item) => item.key === activeFortuneTab) || FORTUNE_CONFIG[0]
  const ActiveIcon = activeConfig.icon
  const activeScore = horoscope?.[activeConfig.key] || 0
  const activeText = addEmojiToText(extractText(horoscope?.content?.[activeConfig.key]), activeConfig.key)
  const activeLevel = getFortuneLevel(activeScore)
  const overallScore = horoscope?.overall || 0
  const primaryTraits = (signInfo.traits || []).slice(0, 2)
  const story = STORY_MAP[signInfo.name] || {
    title: `${signInfo.name}的来历`,
    source: `${signInfo.name}在古典占星体系中代表一种稳定的人格原型。`,
    symbol: '它不只是一个符号，也是行为风格与能量倾向的缩影。',
    impression: '落到现实里，这个星座会通过自己的关键词持续呈现独特气质。',
  }
  const scoreBoard = FORTUNE_CONFIG.map((item) => ({
    ...item,
    score: horoscope?.[item.key] || 0,
  }))
  const activePanelTags = [
    `${activeScore}分`,
    activeLevel.label,
    horoscope?.luckySign ? `速配 ${horoscope.luckySign}` : '',
    activeConfig.tabHint,
  ].filter(Boolean)
  const dossierCards = [
    {
      title: '核心气质',
      text: `${signInfo.name}常以${primaryTraits.join(' / ')}作为第一印象，属于${signInfo.elementName}${signInfo.qualityName}星座，${QUALITY_COPY[signInfo.quality] || ''}`,
    },
    {
      title: '相处方式',
      text: `${RELATIONSHIP_COPY[signInfo.element] || ''} 与 ${(signInfo.compatibility || []).slice(0, 2).join(' / ')} 往往更容易建立顺滑互动。`,
    },
  ]
  const basicFacts = [
    { label: '幸运色', value: horoscope?.luckyColor || signInfo.luckyColor || '-' },
    { label: '幸运数', value: horoscope?.luckyNumber || signInfo.luckyNumber || '-' },
    { label: '幸运日', value: signInfo.luckyDay || '-' },
    { label: '速配星座', value: horoscope?.luckySign || (signInfo.compatibility || []).slice(0, 2).join(' / ') || '-' },
  ]
  const storyFacts = [
    { label: '元素属性', value: signInfo.elementName },
    { label: '模式类型', value: signInfo.qualityName },
    { label: '守护星', value: signInfo.ruler },
    { label: '代表气质', value: primaryTraits.join(' / ') || '-' },
  ]

  return (
    <View className="horoscope-detail">
      <Starfield />
      <PageShell
        className="detail-shell"
        title={signInfo.name}
        subtitle={`${signInfo.nameEn} · ${signInfo.dateRange}`}
      >
        <View className="detail-page">
          <View className="detail-back" onClick={handleBack}>
            <ArrowLeft size={16} color="#be185d" />
            <Text>返回星座图鉴</Text>
          </View>

          <View className="detail-hero-card">
            <View className="detail-hero-card__main">
              <View className="detail-hero-card__top">
                <View className="detail-hero-card__icon" style={{ boxShadow: `inset 0 0 0 2rpx ${accentColor}` }}>
                  <Text className="detail-hero-card__cartoon">{signInfo.cartoon}</Text>
                  <Text className="detail-hero-card__symbol" style={{ color: accentColor }}>{signInfo.symbol}</Text>
                </View>

                <View className="detail-hero-card__body">
                  <Text className="detail-hero-card__eyebrow">{modeText}</Text>
                  <Text className="detail-hero-card__title">{signInfo.name}</Text>
                  <Text className="detail-hero-card__subtitle">{`${signInfo.nameEn} · ${signInfo.dateRange}`}</Text>

                  <View className="detail-hero-card__chips">
                    <Text className="detail-chip detail-chip--solid" style={{ background: `linear-gradient(135deg, ${accentColor}, #f58bb8)` }}>{signInfo.elementName}</Text>
                    <Text className="detail-chip">{signInfo.qualityName}</Text>
                    <Text className="detail-chip">{`守护星 ${signInfo.ruler}`}</Text>
                  </View>
                </View>

                <View className="detail-hero-card__score">
                  <Text className="detail-hero-card__score-label">综合评分</Text>
                  <Text className="detail-hero-card__score-value">{overallScore}</Text>
                </View>
              </View>

              <Text className="detail-hero-card__summary">
                {`${signInfo.name}给人的第一感受通常是${primaryTraits.join(' / ')}。先看五类运势，再读星座故事和星座档案。`}
              </Text>
            </View>

            <View className="detail-hero-card__facts">
              {storyFacts.map((item) => (
                <View key={item.label} className="detail-hero-card__fact">
                  <Text className="detail-hero-card__fact-label">{item.label}</Text>
                  <Text className="detail-hero-card__fact-value">{item.value}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="detail-periods">
            {PERIODS.map((item) => (
              <View
                key={item.value}
                className={`detail-periods__item ${period === item.value ? 'is-active' : ''}`}
                onClick={() => switchPeriod(item.value)}
              >
                <Text>{item.label}</Text>
              </View>
            ))}
          </View>

          <SectionCard
            className="fortune-suite"
            title={`${periodLabel}运势`}
            subtitle="保留五类完整内容，切换后直接阅读当前类别的完整说明。"
          >
            <View className="fortune-tabs">
              {scoreBoard.map((item) => {
                const Icon = item.icon
                const isActive = activeFortuneTab === item.key

                return (
                  <View
                    key={item.key}
                    className={`fortune-tab ${isActive ? 'fortune-tab--active' : ''}`}
                    style={isActive ? {
                      background: `linear-gradient(135deg, ${item.color}, #f8a0bc)`,
                      boxShadow: `0 14rpx 26rpx ${withAlpha(item.color, 0.18)}`,
                    } : undefined}
                    onClick={() => setActiveFortuneTab(item.key)}
                  >
                    <View className="fortune-tab__icon">
                      <Icon size={16} color={isActive ? '#fff' : item.color} />
                    </View>
                    <Text className="fortune-tab__label">{item.label}</Text>
                    <Text className="fortune-tab__value">{item.score}</Text>
                  </View>
                )
              })}
            </View>

            <View key={`${period}-${activeFortuneTab}`} className="fortune-focus fortune-focus--animated">
              <View className="fortune-focus__topline">
                <View className="fortune-focus__icon" style={{ background: withAlpha(activeConfig.color, 0.14) }}>
                  <ActiveIcon size={18} color={activeConfig.color} />
                </View>
                <View className="fortune-focus__heading">
                  <Text className="fortune-focus__eyebrow" style={{ color: activeConfig.color }}>{`${periodLabel} · ${activeConfig.label}`}</Text>
                  <Text className="fortune-focus__title">{activeConfig.title}</Text>
                </View>
                <View className="fortune-focus__score">
                  <Text className="fortune-focus__score-value">{activeScore}</Text>
                </View>
              </View>

              <View className="fortune-focus__headline">
                <Text className="fortune-focus__headline-tag" style={{ color: activeConfig.color, background: withAlpha(activeConfig.color, 0.12) }}>{activeLevel.label}</Text>
                <Text className="fortune-focus__headline-text">{activeLevel.text}</Text>
              </View>

              <View className="fortune-focus__tags">
                {activePanelTags.map((tag) => (
                  <Text key={tag} className="fortune-focus__tag">{tag}</Text>
                ))}
              </View>

              <Text className="fortune-focus__text">
                {activeText || '当前运势文案生成中，请稍后刷新查看。'}
              </Text>

              {mercuryRetrogradeInfo?.isInRetrograde && mercuryRetrogradeInfo?.texts?.[activeConfig.mrKey] ? (
                <MercuryRetrogradeMiniTag
                  phase={mercuryRetrogradeInfo.phase}
                  phaseName={mercuryRetrogradeInfo.phaseName}
                  mrText={mercuryRetrogradeInfo.texts[activeConfig.mrKey]}
                  isRangeMode={mercuryRetrogradeInfo.isRangeMode}
                  retrogradeRanges={mercuryRetrogradeInfo.retrogradeRanges}
                />
              ) : null}
            </View>
          </SectionCard>

          <SectionCard title={story.title} subtitle="把来历、象征和现实气质整理成一条清晰阅读线。">
            <View className="story-layout">
              <View className="story-layout__lead">
                <Text className="story-layout__lead-title">星座故事</Text>
                <Text className="story-layout__lead-text">{story.source}</Text>
              </View>

              <View className="story-layout__grid">
                <View className="story-layout__card">
                  <Text className="story-layout__card-title">象征含义</Text>
                  <Text className="story-layout__card-text">{story.symbol}</Text>
                </View>
                <View className="story-layout__card">
                  <Text className="story-layout__card-title">现实气质</Text>
                  <Text className="story-layout__card-text">{story.impression}</Text>
                </View>
              </View>
            </View>
          </SectionCard>

          <SectionCard title="星座档案" subtitle="保留真正有用的人格理解和基础信息，不再堆多余组件。">
            <View className="detail-dossier">
              {dossierCards.map((card) => (
                <View key={card.title} className="detail-dossier__block">
                  <Text className="detail-dossier__title">{card.title}</Text>
                  <Text className="detail-dossier__text">{card.text}</Text>
                </View>
              ))}
            </View>

            <View className="detail-facts">
              {basicFacts.map((item) => (
                <View key={item.label} className="detail-facts__item">
                  <Text className="detail-facts__label">{item.label}</Text>
                  <Text className="detail-facts__value">{item.value}</Text>
                </View>
              ))}
            </View>
          </SectionCard>
        </View>
      </PageShell>
    </View>
  )
}

function extractText(value: any) {
  if (!value) return ''
  if (typeof value === 'string') return value
  return value.analysis || value.suggestion || ''
}
