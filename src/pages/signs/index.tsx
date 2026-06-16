import { useEffect, useMemo, useState } from 'react'
import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { appService } from '@/services/app-service'
import Starfield from '@/components/starfield'
import { PageShell } from '@/components/ui/page-shell'
import { constants } from '@/utils/constants'
import './index.css'

const ZODIAC_SIGNS = constants.ZODIAC_SIGNS
const ZODIAC_COLORS = constants.ZODIAC_COLORS

const ELEMENT_FILTERS = [
  { key: 'all', label: '全部', hint: '12 个星座入口' },
  { key: 'fire', label: '火象', hint: '行动感与热度' },
  { key: 'earth', label: '土象', hint: '稳定感与秩序' },
  { key: 'air', label: '风象', hint: '思考与连接' },
  { key: 'water', label: '水象', hint: '情绪与直觉' },
] as const

type ElementFilter = typeof ELEMENT_FILTERS[number]['key']

function getScore(signName: string, scores: Record<string, number>) {
  return scores[signName] || 0
}

export default function Signs() {
  const [currentFilter, setCurrentFilter] = useState<ElementFilter>('all')
  const [signScores, setSignScores] = useState<Record<string, number>>({})

  useEffect(() => {
    void loadAllSignScores()
  }, [])

  const loadAllSignScores = async () => {
    const scores: Record<string, number> = {}
    const today = new Date()

    for (const sign of ZODIAC_SIGNS) {
      try {
        const horoscope = appService.getHoroscopeByDate(sign.name, today, 'daily')
        scores[sign.name] = horoscope?.score || horoscope?.overall || 0
      } catch {
        scores[sign.name] = 0
      }
    }

    setSignScores(scores)
  }

  const filteredSigns = useMemo(
    () => (
      currentFilter === 'all'
        ? ZODIAC_SIGNS
        : ZODIAC_SIGNS.filter((sign) => sign.element === currentFilter)
    ),
    [currentFilter]
  )

  const hottestSigns = useMemo(
    () => [...ZODIAC_SIGNS]
      .sort((a, b) => getScore(b.name, signScores) - getScore(a.name, signScores))
      .slice(0, 3),
    [signScores]
  )

  const featuredSign = hottestSigns[0] || filteredSigns[0] || ZODIAC_SIGNS[0]
  const featuredColor = ZODIAC_COLORS[featuredSign.name] || featuredSign.elementColor || '#f472b6'
  const filterMeta = ELEMENT_FILTERS.find((item) => item.key === currentFilter) || ELEMENT_FILTERS[0]

  const goDetail = (signName: string) => {
    Taro.navigateTo({
      url: `/pages/horoscope-detail/index?sign=${encodeURIComponent(signName)}&mode=public`,
    })
  }

  return (
    <View className="signs-page">
      <Starfield />
      <PageShell className="signs-shell" title="星座图鉴" subtitle="按元素筛选，直接进入单星座详情。">
        <View className="signs-hero-card">
          <View className="signs-hero-card__main">
            <View className="signs-hero-card__copy">
              <Text className="signs-hero-card__eyebrow">zodiac atlas</Text>
              <Text className="signs-hero-card__title">十二星座图鉴</Text>
              <Text className="signs-hero-card__desc">
                这里只保留真正有用的入口信息。先看今日热度，再按元素切换，直接进入单星座完整详情。
              </Text>
            </View>

            <View
              className="signs-hero-sign"
              style={{ background: `linear-gradient(145deg, ${featuredColor}, #f59bbc)` }}
              onClick={() => goDetail(featuredSign.name)}
            >
              <Text className="signs-hero-sign__cartoon">{featuredSign.cartoon}</Text>
              <Text className="signs-hero-sign__symbol">{featuredSign.symbol}</Text>
              <Text className="signs-hero-sign__name">{featuredSign.name}</Text>
              <Text className="signs-hero-sign__meta">{featuredSign.nameEn}</Text>
            </View>
          </View>

          <View className="signs-hero-card__stats">
            <View className="signs-stat-card">
              <Text className="signs-stat-card__value">12</Text>
              <Text className="signs-stat-card__label">星座入口</Text>
            </View>
            <View className="signs-stat-card">
              <Text className="signs-stat-card__value">4</Text>
              <Text className="signs-stat-card__label">元素筛选</Text>
            </View>
            <View className="signs-stat-card signs-stat-card--wide">
              <Text className="signs-stat-card__value">{featuredSign.name}</Text>
              <Text className="signs-stat-card__label">今日热度焦点</Text>
            </View>
          </View>

          <View className="signs-ranking">
            <View className="signs-ranking__header">
              <Text className="signs-ranking__title">今日热度榜</Text>
              <Text className="signs-ranking__meta">先看热度，再切详情</Text>
            </View>

            {hottestSigns.map((sign, index) => (
              <View key={sign.name} className="signs-ranking__item" onClick={() => goDetail(sign.name)}>
                <Text className="signs-ranking__order">{`0${index + 1}`}</Text>
                <View className="signs-ranking__sign">
                  <Text className="signs-ranking__cartoon">{sign.cartoon}</Text>
                  <Text className="signs-ranking__name">{sign.name}</Text>
                </View>
                <Text className="signs-ranking__score">{getScore(sign.name, signScores)}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="signs-filter-panel">
          <View className="signs-filter-panel__header">
            <Text className="signs-filter-panel__title">元素筛选</Text>
            <Text className="signs-filter-panel__meta">{filterMeta.hint}</Text>
          </View>

          <View className="signs-filter-list">
            {ELEMENT_FILTERS.map((filter) => (
              <View
                key={filter.key}
                className={`signs-filter-chip ${filter.key === 'all' ? 'signs-filter-chip--all' : ''} ${currentFilter === filter.key ? 'is-active' : ''}`}
                onClick={() => setCurrentFilter(filter.key)}
              >
                <Text className="signs-filter-chip__label">{filter.label}</Text>
                <Text className="signs-filter-chip__hint">{filter.hint}</Text>
              </View>
            ))}
          </View>
        </View>

        <View className="signs-grid-head">
          <Text className="signs-grid-head__title">全部星座</Text>
          <Text className="signs-grid-head__meta">{`${filteredSigns.length} 个结果`}</Text>
        </View>

        <View className="signs-grid">
          {filteredSigns.map((sign) => {
            const color = ZODIAC_COLORS[sign.name] || sign.elementColor || '#f472b6'
            const score = getScore(sign.name, signScores)
            const compatibility = (sign.compatibility || []).slice(0, 2).join(' / ') || '-'

            return (
              <View key={sign.name} className="sign-card" onClick={() => goDetail(sign.name)}>
                <View className="sign-card__glow" style={{ background: `radial-gradient(circle, ${color}22, transparent 72%)` }} />

                <View className="sign-card__top">
                  <View className="sign-card__icon" style={{ boxShadow: `inset 0 0 0 2rpx ${color}` }}>
                    <Text className="sign-card__cartoon">{sign.cartoon}</Text>
                    <Text className="sign-card__symbol" style={{ color }}>{sign.symbol}</Text>
                  </View>

                  <View className="sign-card__score">
                    <Text className="sign-card__score-value">{score}</Text>
                    <Text className="sign-card__score-label">今日分</Text>
                  </View>
                </View>

                <View className="sign-card__body">
                  <Text className="sign-card__name">{sign.name}</Text>
                  <Text className="sign-card__name-en">{sign.nameEn}</Text>
                  <Text className="sign-card__date">{sign.dateRange}</Text>

                  <View className="sign-card__chips">
                    <Text
                      className="sign-card__chip sign-card__chip--solid"
                      style={{ background: `linear-gradient(135deg, ${color}, #f58bb8)` }}
                    >
                      {sign.elementName}
                    </Text>
                    <Text className="sign-card__chip">{sign.qualityName}</Text>
                  </View>

                  <View className="sign-card__summary">
                    <Text className="sign-card__summary-label">速览</Text>
                    <Text className="sign-card__summary-text">
                      {`${(sign.traits || []).slice(0, 2).join(' / ')} · 速配 ${compatibility}`}
                    </Text>
                  </View>
                </View>
              </View>
            )
          })}
        </View>
      </PageShell>
    </View>
  )
}
