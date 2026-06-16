/* eslint-disable no-restricted-syntax */
import { type ReactNode, useEffect, useMemo, useState } from 'react'
import { Button, Canvas, Input, ScrollView, Text, View } from '@tarojs/components'
import Taro, { useShareAppMessage } from '@tarojs/taro'
import { History, LibraryBig, RotateCcw, Share2, Sparkles, Users } from 'lucide-react-taro'
import Starfield from '@/components/starfield'
import DailyTarotCard from '@/components/daily-tarot'
import { EmptyState } from '@/components/ui/empty-state'
import { PageShell } from '@/components/ui/page-shell'
import { SectionCard } from '@/components/ui/section-card'
import { astrology } from '@/utils/astrology'
import { addEmojiToText } from '@/utils/kaomoji'
import * as shareUtil from '@/utils/share'
import './index.css'

const PRIMARY_TABS = [
  { key: 'reading', label: '抽牌', icon: Sparkles },
  { key: 'library', label: '牌库', icon: LibraryBig },
  { key: 'history', label: '记录', icon: History },
] as const

const READING_MODES = [
  { key: 'daily', title: '每日一牌', desc: '' },
  { key: 'reading', title: '多牌展开', desc: '' },
  { key: 'pk', title: '好友PK', desc: '' },
] as const

const SPREADS = [
  { key: 'single', name: '单牌', desc: '快速指引', count: 1 },
  { key: 'three', name: '三牌', desc: '过去 / 现在 / 未来', count: 3 },
  { key: 'love', name: '感情', desc: '你 / 对方 / 关系', count: 3 },
  { key: 'career', name: '事业', desc: '现状 / 挑战 / 建议', count: 3 },
] as const

const SUITS = [
  { key: 'all', name: '全部' },
  { key: 'major', name: '大阿卡纳' },
  { key: 'wands', name: '权杖' },
  { key: 'cups', name: '圣杯' },
  { key: 'swords', name: '宝剑' },
  { key: 'pentacles', name: '星币' },
] as const

type PrimaryTab = typeof PRIMARY_TABS[number]['key']
type ReadingMode = typeof READING_MODES[number]['key']

interface TarotHistoryItem {
  date: string
  spread: string
  title: string
  cards: string[]
  summary: string
  mode?: 'reading' | 'pk'
}

interface PkCardSnapshot {
  id: number
  name: string
  symbol: string
  suit: string
  isReversed: boolean
  positionLabel: string
}

interface PkChallengePayload {
  version: 1
  challengerName: string
  spread: string
  spreadLabel: string
  createdAt: number
  score: number
  cards: PkCardSnapshot[]
}

interface PkResultPayload {
  version: 1
  challenge: PkChallengePayload
  responderName: string
  responderScore: number
  responderCards: PkCardSnapshot[]
  winnerName: string
  winnerScore: number
  status: 'win' | 'lose' | 'draw'
  summary: string
}

const PK_LEVELS = [
  { min: 96, label: '王者牌运' },
  { min: 82, label: '强势领先' },
  { min: 68, label: '稳住节奏' },
  { min: 0, label: '逆风翻盘' },
] as const

const READING_MODE_NOTES = {
  daily: {
    title: '今日单卡',
    text: '保留一张核心牌，适合快速查看。',
  },
  reading: {
    title: '完整翻牌',
    text: '翻完后统一看每张牌和总评。',
  },
  pk: {
    title: '好友对局',
    text: '双方用同牌阵抽牌，结果页统一对比。',
  },
} as const

const SPREAD_GUIDES: Record<string, string> = {
  single: '只看一个核心提示。',
  three: '过去、现在、未来三段式。',
  love: '聚焦双方与关系互动。',
  career: '聚焦现状、挑战和建议。',
}

function getSuitName(suit: string) {
  return suit === 'major'
    ? '大阿卡纳'
    : suit === 'wands'
      ? '权杖'
      : suit === 'cups'
        ? '圣杯'
        : suit === 'swords'
          ? '宝剑'
          : '星币'
}

function getSpreadMeta(key: string) {
  return SPREADS.find((item) => item.key === key) || SPREADS[1]
}

function getSpreadLabel(key: string) {
  return getSpreadMeta(key).name
}

function getSpreadPositions(key: string) {
  if (key === 'single') return ['指引']
  if (key === 'love') return ['你', '对方', '关系']
  if (key === 'career') return ['现状', '挑战', '建议']
  return ['过去', '现在', '未来']
}

function getPkLevel(score: number) {
  return PK_LEVELS.find((item) => score >= item.min)?.label || PK_LEVELS[PK_LEVELS.length - 1].label
}

function getName(value: string, fallback: string) {
  return value.trim() || fallback
}

function encodeSharePayload(payload: object) {
  return encodeURIComponent(JSON.stringify(payload))
}

function decodeSharePayload<T>(payload?: string): T | null {
  if (!payload) return null
  try {
    return JSON.parse(decodeURIComponent(payload))
  } catch {
    return null
  }
}

function buildCards(spreadKey: string) {
  const spread = getSpreadMeta(spreadKey)
  const labels = getSpreadPositions(spread.key)
  return astrology.drawTarotCards(spread.count).map((card: any, index: number) => ({
    ...card,
    flipped: false,
    reversed: !!card.isReversed,
    positionLabel: labels[index] || `第 ${index + 1} 张`,
    suitLabel: getSuitName(card.suit),
  }))
}

function extractMeaning(card: any) {
  return card.reversed ? card.meaningReversed : card.meaningUpright
}

function toPkSnapshot(cards: any[]): PkCardSnapshot[] {
  return cards.map((card) => ({
    id: Number(card.id) || 0,
    name: card.name,
    symbol: card.symbol || '🃏',
    suit: card.suit,
    isReversed: !!card.reversed || !!card.isReversed,
    positionLabel: card.positionLabel || '指引',
  }))
}

function scorePkCards(cards: PkCardSnapshot[]) {
  return cards.reduce((total, card, index) => {
    const suitBase = card.suit === 'major' ? 28 : 18
    const idFactor = (Number(card.id) || index * 3) % 9
    const orientationFactor = card.isReversed ? -6 : 6
    const positionBonus = index === 1 ? 4 : 2
    return total + suitBase + idFactor + orientationFactor + positionBonus
  }, 0)
}

function buildPkSummary(challenge: PkChallengePayload, responderName: string, responderCards: PkCardSnapshot[]) {
  const responderScore = scorePkCards(responderCards)
  const challengerScore = challenge.score
  const challengerLevel = getPkLevel(challengerScore)
  const responderLevel = getPkLevel(responderScore)
  const gap = Math.abs(challengerScore - responderScore)

  if (responderScore === challengerScore) {
    return {
      version: 1 as const,
      challenge,
      responderName,
      responderScore,
      responderCards,
      winnerName: '平局',
      winnerScore: responderScore,
      status: 'draw' as const,
      summary: `${challenge.challengerName}和${responderName}本轮同分，都是${responderLevel}。这是一场平局，更像是两套牌给出了不同角度的同等强度答案。`,
    }
  }

  const challengerWins = challengerScore > responderScore
  const winnerName = challengerWins ? challenge.challengerName : responderName
  const winnerScore = challengerWins ? challengerScore : responderScore
  const summary = challengerWins
    ? `${challenge.challengerName}以 ${challengerScore} 分领先 ${gap} 分，拿下这场塔罗PK。对方牌阵的${challengerLevel}更完整，整体节奏更稳。`
    : `${responderName}以 ${responderScore} 分反超 ${gap} 分，赢下这场塔罗PK。你的牌阵打出了${responderLevel}，关键位置更有推进感。`

  return {
    version: 1 as const,
    challenge,
    responderName,
    responderScore,
    responderCards,
    winnerName,
    winnerScore,
    status: challengerWins ? 'lose' as const : 'win' as const,
    summary,
  }
}

export default function Tarot() {
  const [primaryTab, setPrimaryTab] = useState<PrimaryTab>('reading')
  const [readingMode, setReadingMode] = useState<ReadingMode>('reading')
  const [spread, setSpread] = useState('three')
  const [search, setSearch] = useState('')
  const [suit, setSuit] = useState('all')
  const [history, setHistory] = useState<TarotHistoryItem[]>([])
  const [library, setLibrary] = useState<any[]>([])

  const [readingCards, setReadingCards] = useState<any[]>([])
  const [readingAllFlipped, setReadingAllFlipped] = useState(false)
  const [readingSummary, setReadingSummary] = useState('')

  const [pkCreatorName, setPkCreatorName] = useState('我')
  const [pkResponderName, setPkResponderName] = useState('我')
  const [pkSpread, setPkSpread] = useState('three')
  const [pkCards, setPkCards] = useState<any[]>([])
  const [pkAllFlipped, setPkAllFlipped] = useState(false)
  const [pkSummary, setPkSummary] = useState('')
  const [pkRole, setPkRole] = useState<'initiator' | 'responder' | 'result'>('initiator')
  const [pkChallenge, setPkChallenge] = useState<PkChallengePayload | null>(null)
  const [pkResult, setPkResult] = useState<PkResultPayload | null>(null)
  const [shareCanvasKey, setShareCanvasKey] = useState(0)

  useEffect(() => {
    const lib = astrology.getTarotLibrary().map((card: any) => ({
      ...card,
      suitLabel: getSuitName(card.suit),
    }))
    setLibrary(lib)
    const raw = Taro.getStorageSync('tarotHistory') || []
    setHistory(Array.isArray(raw) ? raw.filter((item: any) => item && Array.isArray(item.cards)) : [])
    Taro.showShareMenu?.({ withShareTicket: true })
  }, [])

  useEffect(() => {
    const params = Taro.getCurrentInstance().router?.params
    const sharedResult = decodeSharePayload<PkResultPayload>(params?.pkResultPayload)
    const sharedChallenge = decodeSharePayload<PkChallengePayload>(params?.pkPayload)

    if (sharedResult?.challenge?.spread) {
      setPrimaryTab('reading')
      setReadingMode('pk')
      setPkRole('result')
      setPkResult(sharedResult)
      setPkChallenge(sharedResult.challenge)
      setPkSpread(sharedResult.challenge.spread)
      setPkCards([])
      setPkAllFlipped(false)
      setPkSummary(sharedResult.summary)
      return
    }

    if (sharedChallenge?.spread) {
      setPrimaryTab('reading')
      setReadingMode('pk')
      setPkRole('responder')
      setPkChallenge(sharedChallenge)
      setPkSpread(sharedChallenge.spread)
      setPkCards([])
      setPkAllFlipped(false)
      setPkResult(null)
      setPkSummary('')
    }
  }, [])

  const filteredLibrary = useMemo(() => {
    let list = [...library]
    if (suit !== 'all') {
      list = list.filter((card) => card.suit === suit)
    }
    if (search.trim()) {
      const keyword = search.toLowerCase()
      list = list.filter((card) => (
        card.name.toLowerCase().includes(keyword) ||
        (card.keywords || '').toLowerCase().includes(keyword)
      ))
    }
    return list
  }, [library, search, suit])

  const spreadMeta = getSpreadMeta(spread)
  const pkSpreadMeta = getSpreadMeta(pkSpread)

  const pkChallengePayload = useMemo<PkChallengePayload | null>(() => {
    if (!pkAllFlipped || !pkCards.length || pkRole !== 'initiator') return null
    const cards = toPkSnapshot(pkCards)
    return {
      version: 1,
      challengerName: getName(pkCreatorName, '我'),
      spread: pkSpread,
      spreadLabel: pkSpreadMeta.name,
      createdAt: Date.now(),
      score: scorePkCards(cards),
      cards,
    }
  }, [pkAllFlipped, pkCards, pkCreatorName, pkRole, pkSpread, pkSpreadMeta.name])

  const pkChallengeSharePath = useMemo(
    () => pkChallengePayload ? `/pages/tarot/index?pkPayload=${encodeSharePayload(pkChallengePayload)}` : '',
    [pkChallengePayload]
  )

  const pkResultSharePath = useMemo(
    () => pkResult ? `/pages/tarot/index?pkResultPayload=${encodeSharePayload(pkResult)}` : '',
    [pkResult]
  )
  const readingModeNote = READING_MODE_NOTES[readingMode]
  const spreadGuide = SPREAD_GUIDES[spreadMeta.key] || ''
  const overviewNote = primaryTab === 'reading'
    ? (readingMode === 'pk' ? '先选牌阵，再决定是发起还是应战。' : '保持抽牌区域简洁，重点放在卡面和结论。')
    : primaryTab === 'library'
      ? '牌库只保留筛选和卡面查看，不堆长文本。'
      : '记录页只保留时间、牌阵和摘要，方便快速回看。'

  useShareAppMessage(() => {
    if (readingMode === 'pk' && pkResult) {
      return {
        title: `${pkResult.winnerName}赢下这场塔罗PK`,
        path: `/pages/tarot/index?pkResultPayload=${encodeSharePayload(pkResult)}`,
      }
    }

    if (readingMode === 'pk' && pkChallengePayload) {
      return {
        title: `${pkChallengePayload.challengerName}向你发起塔罗PK`,
        path: `/pages/tarot/index?pkPayload=${encodeSharePayload(pkChallengePayload)}`,
      }
    }

    return {
      title: '来抽一组塔罗牌，看看今天的答案',
      path: '/pages/tarot/index',
    }
  })

  const persistHistory = (entry: TarotHistoryItem) => {
    const nextHistory = [entry, ...history].slice(0, 20)
    setHistory(nextHistory)
    Taro.setStorageSync('tarotHistory', nextHistory)
  }

  const resetReading = () => {
    setReadingCards([])
    setReadingAllFlipped(false)
    setReadingSummary('')
  }

  const resetPk = (nextRole: 'initiator' | 'responder' | 'result' = 'initiator') => {
    setPkRole(nextRole)
    setPkCards([])
    setPkAllFlipped(false)
    setPkSummary('')
    setPkResult(null)
    if (nextRole === 'initiator') {
      setPkChallenge(null)
    }
  }

  const doReadingDraw = () => {
    const cards = buildCards(spread)
    setReadingCards(cards)
    setReadingAllFlipped(false)
    setReadingSummary('')
  }

  const doPkDraw = () => {
    const cards = buildCards(pkSpread)
    setPkCards(cards)
    setPkAllFlipped(false)
    setPkSummary('')
    setPkResult(null)
  }

  const flipReadingCard = (index: number) => {
    const next = readingCards.map((card, cardIndex) => (
      cardIndex === index ? { ...card, flipped: true } : card
    ))
    setReadingCards(next)

    if (next.every((card) => card.flipped)) {
      const summary = astrology.interpretTarotReading(next, spread) || ''
      setReadingAllFlipped(true)
      setReadingSummary(summary)
      persistHistory({
        date: new Date().toLocaleDateString(),
        spread,
        title: getSpreadLabel(spread),
        cards: next.map((card) => card.name),
        summary,
        mode: 'reading',
      })
    }
  }

  const flipPkCard = (index: number) => {
    const next = pkCards.map((card, cardIndex) => (
      cardIndex === index ? { ...card, flipped: true } : card
    ))
    setPkCards(next)

    if (next.every((card) => card.flipped)) {
      const summary = astrology.interpretTarotReading(next, pkSpread) || ''
      setPkAllFlipped(true)
      setPkSummary(summary)

      if (pkRole === 'responder' && pkChallenge) {
        const result = buildPkSummary(
          pkChallenge,
          getName(pkResponderName, '我'),
          toPkSnapshot(next)
        )
        setPkResult(result)
        setPkRole('result')
        persistHistory({
          date: new Date().toLocaleDateString(),
          spread: pkSpread,
          title: `${pkSpreadMeta.name} PK`,
          cards: next.map((card) => card.name),
          summary: result.summary,
          mode: 'pk',
        })
      } else {
        persistHistory({
          date: new Date().toLocaleDateString(),
          spread: pkSpread,
          title: `${pkSpreadMeta.name} PK挑战`,
          cards: next.map((card) => card.name),
          summary,
          mode: 'pk',
        })
      }
    }
  }

  const shareHint = async (sharePath?: string) => {
    const env = Taro.getEnv()
    const isMiniProgram = env === Taro.ENV_TYPE.WEAPP || env === Taro.ENV_TYPE.TT
    const isH5 = env === Taro.ENV_TYPE.WEB
    if (isMiniProgram) {
      return
    }

    if (isH5) {
      if (sharePath && typeof window !== 'undefined' && window.location?.origin) {
        const shareUrl = `${window.location.origin}/#${sharePath}`
        await Taro.setClipboardData({ data: shareUrl })
        Taro.showToast({ title: '挑战链接已复制，可直接发给好友', icon: 'none' })
        return
      }

      Taro.showToast({ title: 'H5 预览不支持右上角分享', icon: 'none' })
      return
    }

    Taro.showToast({ title: '褰撳墠鐜鏆備笉鏀寔鍒嗕韩', icon: 'none' })
  }

  const shareReadingImage = async () => {
    if (!readingAllFlipped || !readingCards.length) {
      Taro.showToast({ title: '请先完成抽牌', icon: 'none' })
      return
    }

    try {
      setShareCanvasKey((value) => value + 1)
      Taro.showLoading({ title: '生成分享图...' })
      await new Promise((resolve) => setTimeout(resolve, 300))
      const tempFilePath = await shareUtil.drawTarotShareCard(readingCards, readingSummary, getSpreadLabel(spread))
      Taro.hideLoading()
      Taro.showActionSheet({
        itemList: ['保存到相册', '分享给朋友'],
        success: async (res) => {
          if (res.tapIndex === 0 && tempFilePath) {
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

  const sharePkResultImage = async () => {
    if (!pkResult) {
      Taro.showToast({ title: '暂无PK结果可分享', icon: 'none' })
      return
    }

    try {
      setShareCanvasKey((value) => value + 1)
      Taro.showLoading({ title: '生成PK图...' })
      await new Promise((resolve) => setTimeout(resolve, 300))
      const tempFilePath = await shareUtil.drawTarotPkShareCard(pkResult)
      Taro.hideLoading()
      Taro.showActionSheet({
        itemList: ['保存到相册', '分享给朋友'],
        success: async (res) => {
          if (res.tapIndex === 0 && tempFilePath) {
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

  const renderSpreadSelector = (
    currentSpread: string,
    onSelect: (value: string) => void,
    reset: () => void
  ) => (
    <ScrollView scrollX className="tarot-spreads">
      <View className="tarot-spreads__row">
        {SPREADS.map((item) => (
          <View
            key={item.key}
            className={`tarot-spread ${currentSpread === item.key ? 'is-active' : ''}`}
            onClick={() => {
              onSelect(item.key)
              reset()
            }}
          >
            <Text className="tarot-spread__name">{item.name}</Text>
            <Text className="tarot-spread__desc">{item.desc}</Text>
            <Text className="tarot-spread__count">{`${item.count} 张牌`}</Text>
          </View>
        ))}
      </View>
    </ScrollView>
  )

  const renderDrawStage = (
    cards: any[],
    currentSpreadCount: number,
    onDraw: () => void,
    hint: string
  ) => (
    !cards.length ? (
      <View className="tarot-draw-stage">
        <View className="tarot-draw-stage__cards">
          {Array.from({ length: currentSpreadCount }, (_, index) => (
            <View key={index} className={`tarot-placeholder ${currentSpreadCount === 1 ? 'is-single' : index === 1 ? 'is-center' : ''}`} />
          ))}
        </View>
        {hint ? <Text className="tarot-draw-stage__hint">{hint}</Text> : null}
        <View className="tarot-draw-stage__btn" onClick={onDraw}>
          <Text>开始抽牌</Text>
        </View>
      </View>
    ) : null
  )

  const renderResultGrid = (
    cards: any[],
    onFlip: (index: number) => void
  ) => (
    <View className={`tarot-result-grid ${cards.length === 1 ? 'is-single' : cards.length === 3 ? 'is-tri' : ''}`}>
      {cards.map((card, index) => (
        <View key={card.id || index} className="tarot-card" onClick={() => onFlip(index)}>
          <Text className="tarot-card__position">{card.positionLabel}</Text>
          <View className={`tarot-card__inner ${card.flipped ? 'is-flipped' : ''}`}>
            <View className="tarot-card__face tarot-card__face--front">
              <Text className="tarot-card__face-mark">✦</Text>
              <Text className="tarot-card__face-text">点击翻牌</Text>
            </View>
            <View className="tarot-card__face tarot-card__face--back">
              <Text className="tarot-card__name">{card.name}</Text>
              <Text className="tarot-card__symbol">{card.symbol}</Text>
              <Text className="tarot-card__suit">{card.suitLabel}</Text>
              <Text className="tarot-card__meta">{card.reversed ? '逆位' : '正位'}</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  )

  const renderInterpretation = (
    cards: any[],
    summary: string,
    footer: ReactNode
  ) => (
    <View className="tarot-interpretation">
      <Text className="tarot-interpretation__title">卡面重点</Text>
      {cards.map((card, index) => (
        <View key={index} className="tarot-interpretation-card">
          <Text className="tarot-interpretation-card__title">{card.positionLabel} · {card.name}</Text>
          <Text className="tarot-interpretation-card__meta">{`${card.reversed ? '逆位' : '正位'} · ${card.keywords}`}</Text>
          <Text className="tarot-interpretation-card__text">
            {addEmojiToText(extractMeaning(card), 'tarot')}
          </Text>
        </View>
      ))}
      <View className="tarot-summary">
        <Text className="tarot-summary__title">结果结论</Text>
        <Text className="tarot-summary__text">{addEmojiToText(summary, 'tarot')}</Text>
      </View>
      {footer}
    </View>
  )

  const heroAction = useMemo(() => {
    if (readingMode === 'pk' && pkResult) {
        return (
          <View className="tarot-hero-actions">
            <Button className="tarot-share-button" openType="share" onClick={() => void shareHint(pkResultSharePath)}>
              <Share2 size={16} color="#fff" />
              <Text>分享结果</Text>
            </Button>
          </View>
        )
    }

    if (readingMode === 'pk' && pkChallengePayload) {
        return (
          <View className="tarot-hero-actions">
            <Button className="tarot-share-button" openType="share" onClick={() => void shareHint(pkChallengeSharePath)}>
              <Users size={16} color="#fff" />
              <Text>发起对局</Text>
            </Button>
          </View>
        )
    }

    if (readingMode === 'reading' && readingAllFlipped) {
        return (
          <View className="tarot-hero-actions">
            <View className="tarot-hero-action" onClick={shareReadingImage}>
              <Share2 size={16} color="#fff" />
              <Text>存图</Text>
            </View>
          </View>
        )
    }

    return (
      <View className="tarot-hero-actions">
        <View className="tarot-hero-action tarot-hero-action--ghost" onClick={() => setPrimaryTab('history')}>
          <Text>历史</Text>
        </View>
      </View>
    )
  }, [pkChallengePayload, pkResult, readingAllFlipped, readingMode])

  return (
    <View className="tarot-page">
      <Starfield />
      <PageShell
        badge="塔罗"
        title="塔罗灵感"
        subtitle="抽牌、牌库、记录。"
        actions={heroAction}
      >
        <View className="tarot-overview-card">
          <Text className="tarot-overview-card__badge">{primaryTab === 'reading' ? '当前主功能' : primaryTab === 'library' ? '牌库浏览' : '历史回看'}</Text>
          <Text className="tarot-overview-card__title">
            {primaryTab === 'reading'
              ? (readingMode === 'daily' ? '每日一牌' : readingMode === 'pk' ? '好友PK' : '多牌展开')
              : primaryTab === 'library'
                ? '塔罗牌库'
                : '抽牌记录'}
          </Text>
          <Text className="tarot-overview-card__text">{overviewNote}</Text>
        </View>

        <View className="tarot-primary-tabs">
          {PRIMARY_TABS.map((item) => {
            const Icon = item.icon
            const isActive = primaryTab === item.key
            return (
              <View
                key={item.key}
                className={`tarot-primary-tab ${isActive ? 'is-active' : ''}`}
                onClick={() => setPrimaryTab(item.key)}
              >
                <View className="tarot-primary-tab__icon">
                  <Icon size={16} color={isActive ? '#be185d' : '#8b5a73'} />
                </View>
                <Text className="tarot-primary-tab__label">{item.label}</Text>
              </View>
            )
          })}
        </View>

        {primaryTab === 'reading' ? (
          <>
            <SectionCard
              className="tarot-section tarot-section--modes"
              title="选择模式"
              subtitle={readingModeNote.text}
            >
              <View className="tarot-mode-grid">
                {READING_MODES.map((item) => (
                  <View
                    key={item.key}
                    className={`tarot-mode-card ${readingMode === item.key ? 'is-active' : ''}`}
                    onClick={() => {
                      setReadingMode(item.key)
                      if (item.key === 'reading') resetReading()
                      if (item.key === 'pk' && pkRole !== 'responder' && pkRole !== 'result') resetPk('initiator')
                    }}
                  >
                    <Text className="tarot-mode-card__title">{item.title}</Text>
                    <Text className="tarot-mode-card__desc">{item.desc}</Text>
                  </View>
                ))}
              </View>

              <View className="tarot-mode-note">
                <Text className="tarot-mode-note__title">{readingModeNote.title}</Text>
                <Text className="tarot-mode-note__text">{readingModeNote.text}</Text>
              </View>
            </SectionCard>

            {readingMode === 'daily' ? (
              <SectionCard title="每日一牌" className="tarot-section tarot-section--daily">
                <DailyTarotCard />
              </SectionCard>
            ) : null}

            {readingMode === 'reading' ? (
              <>
                <SectionCard title="牌阵" className="tarot-section tarot-section--reading">
                  <View className="tarot-reading-guide">
                    <View className="tarot-reading-guide__head">
                      <Text className="tarot-reading-guide__title">{spreadMeta.name}</Text>
                      <Text className="tarot-reading-guide__meta">{`${spreadMeta.count} 张牌`}</Text>
                    </View>
                    <Text className="tarot-reading-guide__text">{spreadGuide}</Text>
                  </View>
                  {renderSpreadSelector(spread, setSpread, resetReading)}
                  {renderDrawStage(
                    readingCards,
                    spreadMeta.count,
                    doReadingDraw,
                    ''
                  )}

                  {readingCards.length ? (
                    <View className="tarot-reading-panel">
                      <View className="tarot-reading-panel__head">
                        <Text className="tarot-reading-panel__title">翻牌结果</Text>
                        <Text className="tarot-reading-panel__meta">{`${spreadMeta.name} · ${spreadMeta.count} 张`}</Text>
                      </View>

                      {renderResultGrid(readingCards, flipReadingCard)}

                      {readingAllFlipped ? renderInterpretation(
                        readingCards,
                        readingSummary,
                        (
                          <View className="tarot-actions">
                            <View className="tarot-actions__btn" onClick={() => {
                              resetReading()
                              setSpread('three')
                            }}>
                              <RotateCcw size={16} color="#fff" />
                              <Text>重抽</Text>
                            </View>
                            <View className="tarot-actions__btn tarot-actions__btn--ghost" onClick={shareReadingImage}>
                              <Share2 size={16} color="#be185d" />
                              <Text>存图</Text>
                            </View>
                          </View>
                        )
                      ) : null}
                    </View>
                  ) : null}
                </SectionCard>
              </>
            ) : null}

            {readingMode === 'pk' ? (
              <>
                {pkRole === 'responder' && pkChallenge ? (
                  <SectionCard title="好友PK" subtitle={`按 ${pkSpreadMeta.name} 直接应战，完成后统一比结果。`} className="tarot-section tarot-section--pk">
                    <View className="tarot-pk-banner">
                      <View className="tarot-pk-banner__copy">
                        <Text className="tarot-pk-banner__title">{`${pkChallenge.challengerName} 发起挑战`}</Text>
                        <Text className="tarot-pk-banner__desc">{`${pkChallenge.spreadLabel} · 发起分 ${pkChallenge.score} · ${getPkLevel(pkChallenge.score)}`}</Text>
                      </View>
                      <View className="tarot-pk-banner__score">
                        <Text className="tarot-pk-banner__score-value">{pkChallenge.score}</Text>
                      </View>
                    </View>

                    <View className="tarot-pk-input-row">
                      <Text className="tarot-pk-input-row__label">昵称</Text>
                      <View className="tarot-pk-input-row__field">
                        <Input value={pkResponderName} placeholder="输入你的称呼" onInput={(e) => setPkResponderName(e.detail.value || '')} />
                      </View>
                    </View>

                    <View className="tarot-pk-preview">
                      {pkChallenge.cards.map((card) => (
                        <View key={`${card.name}-${card.positionLabel}`} className="tarot-pk-preview__item">
                          <Text className="tarot-pk-preview__position">{card.positionLabel}</Text>
                          <Text className="tarot-pk-preview__symbol">{card.symbol}</Text>
                          <Text className="tarot-pk-preview__name">{card.name}</Text>
                          <Text className="tarot-pk-preview__meta">{card.isReversed ? '逆位' : '正位'}</Text>
                        </View>
                      ))}
                    </View>

                    {renderDrawStage(
                      pkCards,
                      pkSpreadMeta.count,
                      doPkDraw,
                      ''
                    )}

                    {pkCards.length ? (
                      <View className="tarot-reading-panel">
                        <View className="tarot-reading-panel__head">
                          <Text className="tarot-reading-panel__title">你的应战牌阵</Text>
                          <Text className="tarot-reading-panel__meta">{pkSpreadMeta.name}</Text>
                        </View>
                        {renderResultGrid(pkCards, flipPkCard)}
                      </View>
                    ) : null}
                  </SectionCard>
                ) : null}

                {pkRole === 'initiator' ? (
                  <SectionCard title="好友PK" subtitle="先完成你的抽牌，再发给好友用同牌阵应战。" className="tarot-section tarot-section--pk">
                    <View className="tarot-pk-setup">
                      <View className="tarot-pk-input-row">
                        <Text className="tarot-pk-input-row__label">昵称</Text>
                        <View className="tarot-pk-input-row__field">
                          <Input value={pkCreatorName} placeholder="输入你的称呼" onInput={(e) => setPkCreatorName(e.detail.value || '')} />
                        </View>
                      </View>
                      {renderSpreadSelector(pkSpread, setPkSpread, () => resetPk('initiator'))}
                    </View>

                    {renderDrawStage(
                      pkCards,
                      pkSpreadMeta.count,
                      doPkDraw,
                      ''
                    )}

                    {pkCards.length ? (
                      <View className="tarot-reading-panel">
                        <View className="tarot-reading-panel__head">
                          <Text className="tarot-reading-panel__title">你的挑战牌阵</Text>
                          <Text className="tarot-reading-panel__meta">{`${pkSpreadMeta.name} · 发起后好友将使用同牌阵应战`}</Text>
                        </View>
                        {renderResultGrid(pkCards, flipPkCard)}

                        {pkAllFlipped ? (
                          <View className="tarot-pk-ready">
                            <Text className="tarot-pk-ready__title">可分享</Text>
                            <Text className="tarot-pk-ready__desc">
                              {`${getName(pkCreatorName, '我')} 当前分数 ${pkChallengePayload?.score || 0}，可直接发给好友。`}
                            </Text>
                            <View className="tarot-actions">
                              <Button className="tarot-share-button tarot-share-button--wide" openType="share" onClick={() => void shareHint(pkChallengeSharePath)}>
                                <Users size={16} color="#fff" />
                                <Text>发给好友</Text>
                              </Button>
                              <View className="tarot-actions__btn tarot-actions__btn--ghost" onClick={() => resetPk('initiator')}>
                                <RotateCcw size={16} color="#be185d" />
                                <Text>重来</Text>
                              </View>
                            </View>
                          </View>
                        ) : null}
                      </View>
                    ) : null}
                  </SectionCard>
                ) : null}

                {pkRole === 'result' && pkResult ? (
                  <SectionCard title="PK结果" className="tarot-section tarot-section--pk-result">
                    <View className={`tarot-pk-result ${pkResult.status === 'draw' ? 'is-draw' : ''}`}>
                      <View className="tarot-pk-result__hero">
                        <Text className="tarot-pk-result__title">{pkResult.winnerName === '平局' ? '本轮平局' : `${pkResult.winnerName} 胜出`}</Text>
                        <Text className="tarot-pk-result__summary">{pkResult.summary}</Text>
                      </View>

                      <View className="tarot-pk-scoreboard">
                        <View className="tarot-pk-scoreboard__col">
                          <Text className="tarot-pk-scoreboard__name">{pkResult.challenge.challengerName}</Text>
                          <Text className="tarot-pk-scoreboard__value">{pkResult.challenge.score}</Text>
                          <Text className="tarot-pk-scoreboard__level">{getPkLevel(pkResult.challenge.score)}</Text>
                        </View>
                        <View className="tarot-pk-scoreboard__vs">
                          <Text>VS</Text>
                        </View>
                        <View className="tarot-pk-scoreboard__col">
                          <Text className="tarot-pk-scoreboard__name">{pkResult.responderName}</Text>
                          <Text className="tarot-pk-scoreboard__value">{pkResult.responderScore}</Text>
                          <Text className="tarot-pk-scoreboard__level">{getPkLevel(pkResult.responderScore)}</Text>
                        </View>
                      </View>

                      <View className="tarot-pk-columns">
                        <View className="tarot-pk-column">
                          <Text className="tarot-pk-column__title">{pkResult.challenge.challengerName} 的牌</Text>
                          {pkResult.challenge.cards.map((card) => (
                            <View key={`${card.name}-${card.positionLabel}`} className="tarot-pk-column__item">
                              <Text className="tarot-pk-column__position">{card.positionLabel}</Text>
                              <Text className="tarot-pk-column__name">{card.name}</Text>
                              <Text className="tarot-pk-column__meta">{card.isReversed ? '逆位' : '正位'}</Text>
                            </View>
                          ))}
                        </View>
                        <View className="tarot-pk-column">
                          <Text className="tarot-pk-column__title">{pkResult.responderName} 的牌</Text>
                          {pkResult.responderCards.map((card) => (
                            <View key={`${card.name}-${card.positionLabel}`} className="tarot-pk-column__item">
                              <Text className="tarot-pk-column__position">{card.positionLabel}</Text>
                              <Text className="tarot-pk-column__name">{card.name}</Text>
                              <Text className="tarot-pk-column__meta">{card.isReversed ? '逆位' : '正位'}</Text>
                            </View>
                          ))}
                        </View>
                      </View>

                      <View className="tarot-actions">
                        <Button className="tarot-share-button tarot-share-button--wide" openType="share" onClick={() => void shareHint(pkResultSharePath)}>
                          <Share2 size={16} color="#fff" />
                          <Text>分享结果</Text>
                        </Button>
                        <View className="tarot-actions__btn tarot-actions__btn--ghost" onClick={sharePkResultImage}>
                          <Share2 size={16} color="#be185d" />
                          <Text>保存图</Text>
                        </View>
                        <View className="tarot-actions__btn tarot-actions__btn--ghost" onClick={() => {
                          setReadingMode('pk')
                          resetPk('initiator')
                        }}>
                          <RotateCcw size={16} color="#be185d" />
                          <Text>再来一局</Text>
                        </View>
                      </View>
                    </View>
                  </SectionCard>
                ) : null}
              </>
            ) : null}
          </>
        ) : null}

        {primaryTab === 'library' ? (
          <SectionCard title="牌库" className="tarot-section tarot-section--library">
            <View className="tarot-search">
              <View className="tarot-search__input">
                <Input value={search} placeholder="搜索牌名或关键词" onInput={(e) => setSearch(e.detail.value)} />
              </View>
            </View>

            <ScrollView scrollX className="tarot-suits">
              <View className="tarot-suits__row">
                {SUITS.map((item) => (
                  <View key={item.key} className={`tarot-suit ${suit === item.key ? 'is-active' : ''}`} onClick={() => setSuit(item.key)}>
                    <Text>{item.name}</Text>
                  </View>
                ))}
              </View>
            </ScrollView>

            <View className="tarot-library-grid">
              {filteredLibrary.map((card, index) => (
                <View
                  key={card.id || index}
                  className="tarot-library-card"
                  onClick={() => Taro.showModal({
                    title: card.name,
                    content: `正位：${card.meaningUpright || ''}\n逆位：${card.meaningReversed || ''}\n关键词：${card.keywords || ''}`,
                    showCancel: false,
                  })}
                >
                  <Text className="tarot-library-card__symbol">{card.symbol}</Text>
                  <Text className="tarot-library-card__name">{card.name}</Text>
                  <Text className="tarot-library-card__meta">{card.suitLabel}</Text>
                </View>
              ))}
            </View>

            {!filteredLibrary.length ? (
              <EmptyState icon="🔍" title="没有找到牌" description="换个词试试。" />
            ) : null}
          </SectionCard>
        ) : null}

        {primaryTab === 'history' ? (
          <SectionCard title="记录" className="tarot-section tarot-section--history">
            {history.length ? (
              <View className="tarot-history">
                {history.map((item, index) => (
                  <View key={index} className="tarot-history-item">
                    <View className="tarot-history-item__head">
                      <Text className="tarot-history-item__date">{item.date}</Text>
                      <Text className="tarot-history-item__spread">{item.title || getSpreadLabel(item.spread)}</Text>
                    </View>
                    <View className="tarot-history-item__cards">
                      {(item.cards || []).slice(0, 3).map((name: string, cardIndex: number) => (
                        <Text key={cardIndex} className="tarot-history-item__tag">{name}</Text>
                      ))}
                      {(item.cards || []).length > 3 ? (
                        <Text className="tarot-history-item__tag">{`+${(item.cards || []).length - 3}`}</Text>
                      ) : null}
                    </View>
                    <Text className="tarot-history-item__summary">{item.summary || ''}</Text>
                  </View>
                ))}
              </View>
            ) : (
              <EmptyState icon="📑" title="暂无记录" description="完成一次抽牌后会自动保存。" />
            )}
          </SectionCard>
        ) : null}

        <Canvas key={shareCanvasKey} type="2d" id="shareCanvas" className="tarot-share-canvas" />
      </PageShell>
    </View>
  )
}
