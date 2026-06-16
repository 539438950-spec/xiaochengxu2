import { View, Text } from '@tarojs/components'
import { useState, useEffect } from 'react'
import Taro from '@tarojs/taro'
import { astrology } from '@/utils/astrology'
import { format } from 'date-fns'
import { useCheckinStore } from '@/stores/checkin-store'
import './index.css'

/** 每日一牌的存储 key 前缀 */
const DAILY_CARD_KEY = 'daily_tarot_card_'

interface DailyTarotCard {
  card: any
  date: string
  checkedIn: boolean
}

export default function DailyTarotCard() {
  const [dailyCard, setDailyCard] = useState<DailyTarotCard | null>(null)
  const [loading, setLoading] = useState(false)
  const [flipped, setFlipped] = useState(false)
  const { streak } = useCheckinStore()

  useEffect(() => {
    loadTodayCard()
  }, [])

  const loadTodayCard = () => {
    const today = format(new Date(), 'yyyy-MM-dd')
    try {
      const cached = Taro.getStorageSync(DAILY_CARD_KEY + today)
      if (cached) {
        setDailyCard(cached)
        setFlipped(true)
        return
      }
    } catch {
      // cache miss
    }

    // 没有缓存，生成今日牌
    const card = astrology.drawTarotCards(1)[0]
    const newDailyCard: DailyTarotCard = {
      card: { ...card },
      date: today,
      checkedIn: false,
    }
    Taro.setStorageSync(DAILY_CARD_KEY + today, newDailyCard)
    setDailyCard(newDailyCard)
  }

  const handleFlip = () => {
    if (!dailyCard) return
    setFlipped(true)
    if (!dailyCard.checkedIn) {
      const updated = { ...dailyCard, checkedIn: true }
      Taro.setStorageSync(DAILY_CARD_KEY + format(new Date(), 'yyyy-MM-dd'), updated)
      setDailyCard(updated)
    }
  }

  const handleShare = () => {
    Taro.showShareMenu?.({ withShareTicket: true })
    Taro.showToast({ title: '请点击右上角分享给朋友', icon: 'none' })
  }

  const handleRedraw = () => {
    setLoading(true)
    setTimeout(() => {
      const card = astrology.drawTarotCards(1)[0]
      const newDailyCard: DailyTarotCard = {
        card: { ...card },
        date: format(new Date(), 'yyyy-MM-dd'),
        checkedIn: true,
      }
      Taro.setStorageSync(DAILY_CARD_KEY + format(new Date(), 'yyyy-MM-dd'), newDailyCard)
      setDailyCard(newDailyCard)
      setFlipped(true)
      setLoading(false)
    }, 300)
  }

  if (!dailyCard) return null

  const suitName = dailyCard.card.suit === 'major' ? '大阿卡纳' :
    dailyCard.card.suit === 'wands' ? '权杖' :
    dailyCard.card.suit === 'cups' ? '圣杯' :
    dailyCard.card.suit === 'swords' ? '宝剑' : '星币'

  return (
    <View className='daily-tarot'>
      {/* Header */}
      <View className='daily-tarot-header'>
        <Text className='daily-tarot-label'>今日指引牌 · {format(new Date(), 'M月d日')}</Text>
        <Text className='daily-tarot-streak'>已打卡 {streak} 天</Text>
      </View>

      {/* Card */}
      <View className='daily-tarot-card-wrap' onClick={!flipped ? handleFlip : undefined}>
        <View className={`daily-tarot-card ${flipped ? 'flipped' : ''}`}>
          {!flipped ? (
            <View className='daily-tarot-card-back'>
              <Text className='daily-tarot-card-back-icon'>🃏</Text>
              <Text className='daily-tarot-card-back-hint'>点击翻开</Text>
            </View>
          ) : (
            <View className='daily-tarot-card-front'>
              <Text className='daily-tarot-card-symbol'>{dailyCard.card.symbol}</Text>
              <Text className='daily-tarot-card-name'>{dailyCard.card.name}</Text>
              <Text className='daily-tarot-card-suit'>
                {dailyCard.card.isReversed ? '逆位' : '正位'} · {suitName}
              </Text>
            </View>
          )}
        </View>
      </View>

      {/* Meaning */}
      {flipped && (
        <View className='daily-tarot-meaning'>
          <Text className='daily-tarot-keywords'>
            💡 {dailyCard.card.keywords}
          </Text>
          <Text className='daily-tarot-text'>
            {dailyCard.card.isReversed
              ? dailyCard.card.meaningReversed
              : dailyCard.card.meaningUpright}
          </Text>
        </View>
      )}

      {/* Actions */}
      <View className='daily-tarot-actions'>
        {flipped && !dailyCard.checkedIn && (
          <View className='daily-tarot-checkin' onClick={handleFlip}>
            ✓ 打卡
          </View>
        )}
        {dailyCard.checkedIn && (
          <View className='daily-tarot-checked'>
            今日已打卡 ✓
          </View>
        )}
        <View className='daily-tarot-redraw' onClick={handleRedraw}>
          🔄 换一张
        </View>
        {flipped && (
          <View className='daily-tarot-share' onClick={handleShare}>
            ↗ 分享
          </View>
        )}
      </View>
    </View>
  )
}
