import { useEffect, useMemo, useRef, useState } from 'react'
import { View, Text, Picker, Canvas } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Heart, Share2 } from 'lucide-react-taro'
import Starfield from '@/components/starfield'
import { EmptyState } from '@/components/ui/empty-state'
import { PageShell } from '@/components/ui/page-shell'
import { SectionCard } from '@/components/ui/section-card'
import { astrology } from '@/utils/astrology'
import { constants } from '@/utils/constants'
import { addEmojiToText } from '@/utils/kaomoji'
import * as shareUtil from '@/utils/share'
import './index.css'

const SIGN_NAMES = constants.ZODIAC_SIGNS.map((sign) => sign.name)
const COMPATIBILITY_DIMENSIONS = [
  { key: 'love', label: '感情', color: '#f43f5e' },
  { key: 'growth', label: '成长', color: '#60a5fa' },
  { key: 'communication', label: '沟通', color: '#34d399' },
  { key: 'values', label: '价值观', color: '#fbbf24' },
] as const

function getScoreLabel(score: number) {
  if (score >= 90) return '天作之合'
  if (score >= 80) return '非常和谐'
  if (score >= 70) return '比较适配'
  if (score >= 60) return '需要磨合'
  return '充满挑战'
}

function getRelationshipType(sign1: any, sign2: any, score: number) {
  const fire = ['白羊座', '狮子座', '射手座']
  const earth = ['金牛座', '处女座', '摩羯座']
  const air = ['双子座', '天秤座', '水瓶座']
  const water = ['巨蟹座', '天蝎座', '双鱼座']

  const el1 = fire.includes(sign1.name) ? 'fire' : earth.includes(sign1.name) ? 'earth' : air.includes(sign1.name) ? 'air' : 'water'
  const el2 = fire.includes(sign2.name) ? 'fire' : earth.includes(sign2.name) ? 'earth' : air.includes(sign2.name) ? 'air' : 'water'

  if (score >= 85) return { emoji: '💞', name: '灵魂伴侣型', desc: '深度共鸣' }
  if (el1 === el2 && el1 === 'earth') return { emoji: '🤝', name: '事业搭档型', desc: '稳定务实' }
  if (el1 === el2 && (el1 === 'fire' || el1 === 'air')) return { emoji: '✨', name: '成长伙伴型', desc: '互相激发' }
  if ((el1 === 'fire' && el2 === 'water') || (el1 === 'water' && el2 === 'fire')) return { emoji: '🔥', name: '激情互补型', desc: '吸引力强' }
  if ((el1 === 'air' && el2 === 'water') || (el1 === 'water' && el2 === 'air')) return { emoji: '🌙', name: '浪漫观察型', desc: '容易心动也要磨合' }
  return { emoji: '🪄', name: '和谐互补型', desc: '优势互补' }
}

export default function Compatibility() {
  const [sign1Index, setSign1Index] = useState(0)
  const [sign2Index, setSign2Index] = useState(1)
  const [result, setResult] = useState<any>(null)
  const canvasRef = useRef(null)

  const sign1 = constants.ZODIAC_SIGNS[sign1Index]
  const sign2 = constants.ZODIAC_SIGNS[sign2Index]

  const recalibrate = (i1: number, i2: number) => {
    const next = astrology.getCompatibility(constants.ZODIAC_SIGNS[i1].name, constants.ZODIAC_SIGNS[i2].name)
    setResult(next)
  }

  useEffect(() => {
    recalibrate(sign1Index, sign2Index)
  }, [])

  useEffect(() => {
    recalibrate(sign1Index, sign2Index)
  }, [sign1Index, sign2Index])

  const score = result?.score || 0
  const meta = useMemo(() => getRelationshipType(sign1, sign2, score), [sign1, sign2, score])
  const topMatches = useMemo(
    () => (sign1.compatibility || [])
      .slice(0, 3)
      .map((name) => constants.ZODIAC_SIGNS.find((item) => item.name === name))
      .filter(Boolean),
    [sign1]
  )
  const pairFacts = [
    { label: '元素组合', value: `${sign1.elementName} × ${sign2.elementName}` },
    { label: '守护星', value: `${sign1.ruler} × ${sign2.ruler}` },
    { label: '关系倾向', value: meta.name },
  ]
  const pairSummary = `${sign1.name} 和 ${sign2.name} 当前更偏向 ${meta.name}，先看主结果，再决定是否换组合。`

  const shareCompatibility = async () => {
    if (!result) {
      Taro.showToast({ title: '暂无结果', icon: 'none' })
      return
    }

    try {
      Taro.showLoading({ title: '生成分享图...' })
      await new Promise((resolve) => setTimeout(resolve, 300))
      const shareResult = {
        score: result.score || 85,
        love: result.details?.love?.score || result.score || 80,
        communication: result.details?.communication?.score || result.score || 75,
        values: result.details?.values?.score || result.score || 70,
        lifestyle: result.details?.growth?.score || result.score || 85,
      }
      const tempFilePath = await shareUtil.drawCompatibilityShareCard(sign1, sign2, shareResult)
      Taro.hideLoading()
      Taro.showActionSheet({
        itemList: ['保存到相册', '分享给朋友'],
        success: async (res) => {
          if (res.tapIndex === 0) {
            if (!tempFilePath) {
              Taro.showToast({ title: '分享图片生成失败', icon: 'none' })
              return
            }
            await shareUtil.saveImageToAlbum(tempFilePath)
          } else {
            Taro.showToast({ title: '请点击右上角分享', icon: 'none' })
          }
        },
      })
    } catch {
      Taro.hideLoading()
      Taro.showToast({ title: '生成失败', icon: 'none' })
    }
  }

  const quickSelect = (name: string) => {
    const idx = constants.ZODIAC_SIGNS.findIndex((sign) => sign.name === name)
    if (idx >= 0) {
      setSign2Index(idx)
    }
  }

  if (!sign1 || !sign2) {
    return (
      <View className="compatibility-page">
        <Starfield />
        <EmptyState icon="💞" title="星座信息加载失败" description="请稍后再试。" />
      </View>
    )
  }

  return (
    <View className="compatibility-page">
      <Starfield />
      <PageShell
        className="compatibility-shell"
        badge="配对"
        title="星座契合度"
        subtitle="结果只保留最关键的几层：总分、关系类型和主要建议。"
        actions={(
          <View className="compatibility-share" onClick={shareCompatibility}>
            <Share2 size={16} color="#fff" />
            <Text>分享</Text>
          </View>
        )}
      >
        <SectionCard title="选择星座" subtitle="先选自己，再选对方。">
          <View className="compatibility-intro">
            <Text className="compatibility-intro__eyebrow">本轮组合</Text>
            <Text className="compatibility-intro__title">{`${sign1.name} × ${sign2.name}`}</Text>
            <Text className="compatibility-intro__text">{pairSummary}</Text>
          </View>

          <View className="compatibility-selectors">
            <View className="compatibility-selector">
              <Text className="compatibility-selector__label">我</Text>
              <Picker mode="selector" range={SIGN_NAMES} value={sign1Index} onChange={(e) => setSign1Index(Number(e.detail.value))}>
                <View className="compatibility-picker" style={{ borderColor: sign1.elementColor }} data-selected="true">
                  <Text className="compatibility-picker__cartoon">{sign1.cartoon}</Text>
                  <Text className="compatibility-picker__symbol">{sign1.symbol}</Text>
                  <Text className="compatibility-picker__name">{sign1.name}</Text>
                  <Text className="compatibility-picker__meta">{`${sign1.elementName} · ${sign1.qualityName}`}</Text>
                </View>
              </Picker>
            </View>

            <View className="compatibility-heart">
              <Heart size={22} color="#fff" />
            </View>

            <View className="compatibility-selector">
              <Text className="compatibility-selector__label">对方</Text>
              <Picker mode="selector" range={SIGN_NAMES} value={sign2Index} onChange={(e) => setSign2Index(Number(e.detail.value))}>
                <View className="compatibility-picker" style={{ borderColor: sign2.elementColor }} data-selected="true">
                  <Text className="compatibility-picker__cartoon">{sign2.cartoon}</Text>
                  <Text className="compatibility-picker__symbol">{sign2.symbol}</Text>
                  <Text className="compatibility-picker__name">{sign2.name}</Text>
                  <Text className="compatibility-picker__meta">{`${sign2.elementName} · ${sign2.qualityName}`}</Text>
                </View>
              </Picker>
            </View>
          </View>

          <View className="compatibility-selector-pills">
            <Text className="compatibility-selector-pill">{`${sign1.name} × ${sign2.name}`}</Text>
            <Text className="compatibility-selector-pill">{meta.name}</Text>
            <Text className="compatibility-selector-pill">{getScoreLabel(score)}</Text>
          </View>
        </SectionCard>

        {result ? (
          <>
            <SectionCard title="配对结果" subtitle={meta.desc}>
              <View className="compatibility-score">
                <View className="compatibility-score__hero">
                  <View className="compatibility-score__ring">
                    <Text className="compatibility-score__value">{score}</Text>
                  </View>

                  <View className="compatibility-score__body">
                    <View className="compatibility-score__pair">
                      <View className="compatibility-score__pair-item">
                        <Text className="compatibility-score__pair-cartoon">{sign1.cartoon}</Text>
                        <Text className="compatibility-score__pair-name">{sign1.name}</Text>
                      </View>
                      <Text className="compatibility-score__pair-link">×</Text>
                      <View className="compatibility-score__pair-item">
                        <Text className="compatibility-score__pair-cartoon">{sign2.cartoon}</Text>
                        <Text className="compatibility-score__pair-name">{sign2.name}</Text>
                      </View>
                    </View>

                    <Text className="compatibility-score__label">{`${getScoreLabel(score)} · ${meta.emoji} ${meta.name}`}</Text>
                    <Text className="compatibility-score__desc">
                      {`${meta.desc}，${sign1.name} 与 ${sign2.name} 的组合当前更偏向 ${meta.name}。`}
                    </Text>

                    <View className="compatibility-score__tags">
                      <Text className="compatibility-score__tag">{`${sign1.elementName} × ${sign2.elementName}`}</Text>
                      <Text className="compatibility-score__tag">{meta.name}</Text>
                      <Text className="compatibility-score__tag">{getScoreLabel(score)}</Text>
                    </View>
                  </View>
                </View>

                <View className="compatibility-score__facts">
                  {pairFacts.map((item) => (
                    <View key={item.label} className="compatibility-score__fact">
                      <Text className="compatibility-score__fact-label">{item.label}</Text>
                      <Text className="compatibility-score__fact-value">{item.value}</Text>
                    </View>
                  ))}
                </View>
              </View>

              <View className="compatibility-bars compatibility-bars--embedded">
                {COMPATIBILITY_DIMENSIONS.map((item) => {
                  const value = result.details?.[item.key]?.score || score
                  return (
                    <View key={item.key} className="compatibility-bar">
                      <View className="compatibility-bar__head">
                        <Text className="compatibility-bar__label">{item.label}</Text>
                        <Text className="compatibility-bar__value">{value}</Text>
                      </View>
                      <View className="compatibility-bar__track">
                        <View className="compatibility-bar__fill" style={{ width: `${value}%`, backgroundColor: item.color }} />
                      </View>
                    </View>
                  )
                })}
              </View>

              <View className="compatibility-score__actions">
                <View className="compatibility-score__btn" onClick={shareCompatibility}>
                  <Text>分享结果</Text>
                </View>
              </View>
            </SectionCard>

            <SectionCard title="相处建议" subtitle="保留配对解读、优势、挑战和建议四块核心内容。">
              <View className="compatibility-text-block">
                <Text className="compatibility-text-block__title">配对解读</Text>
                <Text className="compatibility-text-block__text">{addEmojiToText(result.interpretation, 'compatibility')}</Text>
              </View>
              <View className="compatibility-text-block">
                <Text className="compatibility-text-block__title">优势</Text>
                <Text className="compatibility-text-block__text">{addEmojiToText(result.strengths, 'compatibility')}</Text>
              </View>
              <View className="compatibility-text-block">
                <Text className="compatibility-text-block__title">挑战</Text>
                <Text className="compatibility-text-block__text">{addEmojiToText(result.challenges, 'compatibility')}</Text>
              </View>
              <View className="compatibility-text-block">
                <Text className="compatibility-text-block__title">建议</Text>
                <Text className="compatibility-text-block__text">{addEmojiToText(result.advice, 'compatibility')}</Text>
              </View>
            </SectionCard>
          </>
        ) : (
          <EmptyState icon="💞" title="暂无结果" description="选择两个星座后，会自动计算兼容度。" />
        )}

        <SectionCard title="换一个试试" subtitle="先看推荐组合，再切到完整星座列表。">
          <View className="compatibility-picker-group">
            <Text className="compatibility-picker-group__title">推荐组合</Text>
            <View className="compatibility-top-matches">
              {topMatches.map((nextSign: any) => (
                <View
                  key={`${sign1.name}-${nextSign.name}`}
                  className={`compatibility-top-matches__item ${nextSign.name === sign2.name ? 'is-active' : ''}`}
                  onClick={() => quickSelect(nextSign.name)}
                >
                  <Text className="compatibility-top-matches__cartoon">{nextSign.cartoon}</Text>
                  <Text className="compatibility-top-matches__name">{nextSign.name}</Text>
                </View>
              ))}
            </View>
          </View>

          <View className="compatibility-picker-group">
            <Text className="compatibility-picker-group__title">全部星座</Text>
            <View className="compatibility-grid">
              {constants.ZODIAC_SIGNS.map((nextSign) => (
                <View
                  key={nextSign.name}
                  className={`compatibility-grid__item ${nextSign.name === sign2.name ? 'is-active' : ''}`}
                  onClick={() => quickSelect(nextSign.name)}
                >
                  <Text className="compatibility-grid__cartoon">{nextSign.cartoon}</Text>
                  <Text className="compatibility-grid__symbol">{nextSign.symbol}</Text>
                  <Text className="compatibility-grid__name">{nextSign.name}</Text>
                </View>
              ))}
            </View>
          </View>
        </SectionCard>

        <Canvas type="2d" id="compatibilityShareCanvas" ref={canvasRef} className="compatibility-share-canvas" />
      </PageShell>
    </View>
  )
}
