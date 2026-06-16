// @ts-nocheck
/* eslint-disable */
/* eslint-disable no-restricted-syntax */
import { useState, useEffect, useRef, useCallback } from 'react'
import { View, Text, Canvas, Picker, Image } from '@tarojs/components'
import { Input } from '@/components/ui/input'
import Taro, { useDidShow } from '@tarojs/taro'
import Starfield from '@/components/starfield'
import { appService } from '@/services/app-service'
import { ZODIAC_SIGNS, PLANETS, getSignByDate } from '@/utils/constants'
import * as astrology from '@/utils/astrology'
import * as shareUtil from '@/utils/share'
import { Share2, Heart, Repeat } from 'lucide-react-taro'
import MercuryRetrogradeMiniTag from '@/components/mercury-retrograde-mini-tag'
import MercuryRetrogradeSubscribe from '@/components/mercury-retrograde-subscribe'
import { getFortuneTitleWithEmoji, addEmojiToText } from '@/utils/kaomoji'
import './index.css'

const BIRTH_LOCATIONS = ['北京','上海','广州','深圳','成都','杭州','武汉','南京','重庆','西安','天津','苏州','长沙','郑州','东莞','青岛','沈阳','宁波','昆明','厦门','福州','合肥','济南','哈尔滨','长春','大连','贵阳','南宁','海口','三亚','石家庄','太原','兰州','乌鲁木齐','拉萨','呼和浩特','银川','西宁','南昌','温州','无锡','佛山','珠海','常州','徐州','烟台','洛阳','绍兴','嘉兴','泉州']

const FORTUNE_TABS = [
  {
    key: 'overall',
    icon: '⭐',
    label: '综合',
    title: '综合运势',
    color: '#f472b6',
    mrKey: '综合运势',
    image: 'https://coze-coding-project.tos.coze.site/coze_storage_7640734220213747764/image/generate_image_12e78323-b5cb-43f1-87ec-86ce1084796c.jpeg?sign=1811131671-beeff0f62b-0-490306a5ee43221a389ba284570ba7ce08e87b65e63f66355631c2696c36ca28',
  },
  {
    key: 'love',
    icon: '❤️',
    label: '感情',
    title: '感情运势',
    color: '#f43f5e',
    mrKey: '爱情运势',
    image: 'https://coze-coding-project.tos.coze.site/coze_storage_7640734220213747764/image/generate_image_02d8c847-0d0a-4adf-98ce-86b023b4d7cb.jpeg?sign=1811131696-e901731020-0-77d21c66205f336f2870d99b51597d6f75171cce09cb2c7b25491e52c89befd7',
  },
  {
    key: 'career',
    icon: '💼',
    label: '事业',
    title: '事业运势',
    color: '#3498db',
    mrKey: '事业运势',
    image: 'https://coze-coding-project.tos.coze.site/coze_storage_7640734220213747764/image/generate_image_4e1d1cec-7a1a-44fb-9a65-93642f963068.jpeg?sign=1811131730-dddbe7a28e-0-875437af42b9c86c384b16f72929032190f668fd5f93a1b688fec7921a2289ff',
  },
  {
    key: 'wealth',
    icon: '💰',
    label: '财运',
    title: '财运运势',
    color: '#f39c12',
    mrKey: '财运运势',
    image: 'https://coze-coding-project.tos.coze.site/coze_storage_7640734220213747764/image/generate_image_9a594365-0649-4648-a671-4d40904fb80f.jpeg?sign=1811131757-1db51ba9d0-0-79d12ae72a82cdb15de5d00ab2183f57e64bb5043bea95f7e26f89497903dd3c',
  },
  {
    key: 'health',
    icon: '💪',
    label: '健康',
    title: '健康运势',
    color: '#2ecc71',
    mrKey: '健康运势',
    image: 'https://coze-coding-project.tos.coze.site/coze_storage_7640734220213747764/image/generate_image_6e562f70-74c9-4ddc-a5a7-186bf84c932e.jpeg?sign=1811131789-6dc5f9873c-0-ba995a0a9cd43f5a51bae08b587f40554f29d55a59d763995c3602937908aa78',
  },
]

function extractFortuneText(content, key) {
  const value = content?.[key]
  if (typeof value === 'string') return value
  return value?.analysis || value?.suggestion || ''
}

function getTopFortuneDimension(horoscope) {
  const dimensions = FORTUNE_TABS
    .filter(item => item.key !== 'overall')
    .map(item => ({ ...item, value: Number(horoscope?.[item.key] || 0) }))
    .sort((a, b) => b.value - a.value)
  return dimensions[0] || FORTUNE_TABS[0]
}

function getLowFortuneDimension(horoscope) {
  const dimensions = FORTUNE_TABS
    .filter(item => item.key !== 'overall')
    .map(item => ({ ...item, value: Number(horoscope?.[item.key] || 0) }))
    .sort((a, b) => a.value - b.value)
  return dimensions[0] || FORTUNE_TABS[0]
}

function getMoonPhaseLabel(sunLon, moonLon) {
  const angle = Math.abs(((moonLon - sunLon + 540) % 360) - 180)
  if (angle < 22.5) return '新月附近'
  if (angle < 67.5) return '上弦展开期'
  if (angle < 112.5) return '盈凸推进期'
  if (angle < 157.5) return '盈凸推进期'
  return '满月释放期'
}

function getFocusDateLabel(date) {
  const d = date || new Date()
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

function buildAstroFocus(horoscope, sign, period, natalInfluence, focusDate = new Date()) {
  const celestial = horoscope?._celestial || {}
  const top = getTopFortuneDimension(horoscope)
  const low = getLowFortuneDimension(horoscope)
  const jupiterSign = celestial.jupiterSign || ''
  const saturnSign = celestial.saturnSign || ''
  const isNatalOnly = period === '本命盘'
  const retroText = celestial.mercuryRetrograde ? '水星逆行背景会放大沟通、确认和信息回溯的需求。' : ''
  const targetDate = focusDate || new Date()
  const sunPos = astrology.calculateSunPosition(targetDate)
  const moonPos = astrology.calculateMoonPosition(targetDate)
  const mercuryPos = astrology.calculatePlanetPosition('水星', targetDate)
  const venusPos = astrology.calculatePlanetPosition('金星', targetDate)
  const moonDegree = Math.round(moonPos?.degree || 0)
  const mercuryDegree = Math.round(mercuryPos?.degree || 0)
  const moonPhase = getMoonPhaseLabel(sunPos?.longitude || 0, moonPos?.longitude || 0)
  const dateLabel = getFocusDateLabel(targetDate)

  if (isNatalOnly) {
    return {
      theme: '本命盘底色',
      reason: `当前显示的是${sign || '你的'}本命盘结构，重点用于观察长期性格、天赋和生命主题。${natalInfluence && natalInfluence !== '中性' ? `本命盘提示：${natalInfluence}。` : ''}`,
      advice: '先把它当作个人星盘底图理解，再切换日期观察行运行星如何触发不同运势。',
    }
  }

  const reasonParts = []
  reasonParts.push(`${dateLabel}月亮行进到${moonPos?.sign || '当前星座'}${moonDegree}°，处在${moonPhase}，这是当天情绪节奏和注意力变化最快的触发点。`)
  if (mercuryPos?.sign) {
    reasonParts.push(`水星位于${mercuryPos.sign}${mercuryDegree}°，会影响信息处理、表达方式和临场判断。`)
  }
  if (venusPos?.sign && (top?.key === 'love' || top?.key === 'wealth')) {
    reasonParts.push(`金星位于${venusPos.sign}，让关系、审美、消费和资源选择更容易成为显性主题。`)
  }
  if (top?.label) {
    reasonParts.push(`${top.label}分数当前最突出，说明${period || '当前'}更容易在${top.label}相关主题上获得反馈。`)
  }
  if (jupiterSign) {
    reasonParts.push(`木星位于${jupiterSign}，为机会感、扩张和资源整合提供背景。`)
  }
  if (saturnSign) {
    reasonParts.push(`土星位于${saturnSign}，也会提醒你在${low?.label || '压力'}主题上保持边界和节奏。`)
  }
  if (retroText) reasonParts.push(retroText)
  if (!reasonParts.length) {
    reasonParts.push('当前行运与本命盘共同作用，正在把注意力推向更需要处理的生活主题。')
  }

  const adviceMap = {
    love: '适合把真实感受说清楚，关系议题先确认边界，再推进决定。',
    career: '适合处理计划、汇报和关键沟通，把复杂任务拆成可执行步骤。',
    wealth: '适合复盘资源和支出，不急着做冲动消费或高风险决定。',
    health: '适合把节奏放稳，优先处理睡眠、饮食和身体恢复。',
    overall: '适合先抓主要矛盾，把注意力放在今天最容易被触发的主题上。',
  }

  return {
    theme: `${top?.label || '综合'}主题被激活`,
    reason: reasonParts.join(''),
    advice: adviceMap[top?.key] || adviceMap.overall,
  }
}

function attachAstroFocus(horoscope, sign, period, focusDate = new Date()) {
  if (!horoscope) return horoscope
  return {
    ...horoscope,
    astroFocus: buildAstroFocus(horoscope, sign, period, appService.getNatalInfluence(sign), focusDate),
  }
}


function formatDateStr(date) {
  const y = date.getFullYear()
  const m = date.getMonth() + 1
  const d = date.getDate()
  return y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d
}

function formatDisplayDate(date) {
  const weekDays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']
  return date.getFullYear() + '年' + (date.getMonth() + 1) + '月' + date.getDate() + '日 ' + weekDays[date.getDay()]
}

// 获取自然月的起始日期（1号）
function getNaturalMonthStart(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

// 获取自然月的结束日期（最后一天）
function getNaturalMonthEnd(date) {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

// 获取自然周的起始日期（周一）
function getNaturalWeekStart(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.setDate(diff))
}

// 获取自然周的结束日期（周日）
function getNaturalWeekEnd(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? 0 : 7)
  return new Date(d.setDate(diff))
}

// 格式化日期范围显示
function formatDateRange(startDate, endDate) {
  const startY = startDate.getFullYear()
  const startM = startDate.getMonth() + 1
  const startD = startDate.getDate()
  const endY = endDate.getFullYear()
  const endM = endDate.getMonth() + 1
  const endD = endDate.getDate()
  
  if (startY === endY && startM === endM) {
    return `${startY}年${startM}月${startD}日-${endD}日`
  } else if (startY === endY) {
    return `${startY}年${startM}月${startD}日-${endM}月${endD}日`
  } else {
    return `${startY}年${startM}月${startD}日-${endY}年${endM}月${endD}日`
  }
}

export default function Index() {
  const [currentDate, setCurrentDate] = useState('')
  const [userInfo, setUserInfo] = useState({})
  const [todayHoroscope, setTodayHoroscope] = useState(null)
  const [viewDate, setViewDate] = useState('')
  const [viewDateText, setViewDateText] = useState('')
  const [quickDateActive, setQuickDateActive] = useState('today')
  const [fortunePeriod, setFortunePeriod] = useState('今日运势')
  const [showGuide, setShowGuide] = useState(false)
  const [showProfileForm, setShowProfileForm] = useState(false)
  const [formHasData, setFormHasData] = useState(false)
  const [cityInputMode, setCityInputMode] = useState('select')
  const [cityInputValue, setCityInputValue] = useState('')
  const [citySuggestions, setCitySuggestions] = useState([])
  const [cityValidated, setCityValidated] = useState(null)
  const [avgPlanets, setAvgPlanets] = useState(null)
  const [showProfileSwitcher, setShowProfileSwitcher] = useState(false)
  const [profiles, setProfiles] = useState([])
  const [isLoading, setIsLoading] = useState(false)
  const [showLuckyReason, setShowLuckyReason] = useState(false)
  const [luckyReasonTitle, setLuckyReasonTitle] = useState('')
  const [luckyReasonContent, setLuckyReasonContent] = useState('')
  const [activeFortuneTab, setActiveFortuneTab] = useState('overall')
  const [bootPendingRedirect, setBootPendingRedirect] = useState('')
  
  // 水逆相关状态
  const [mercuryRetrogradeInfo, setMercuryRetrogradeInfo] = useState<any>(null)

  const _dataLoaded = useRef(false)
  const _bootRedirecting = useRef(false)

  const loadProfiles = () => {
    const allProfiles = appService.getAllProfiles()
    setProfiles(allProfiles)
  }

  const switchProfile = (profile) => {
    appService.setCurrentProfileId(profile.id)
    setShowProfileSwitcher(false)
    loadData()
    drawWheel()
  }

  const formatDisplaySignName = (profile, showBirthday = true) => {
    if (!profile) return '未设置'
    let baseName = profile.sign || '未设置'
    const signObj = ZODIAC_SIGNS.find(z => z.id === baseName)
    if (signObj) {
      baseName = signObj.name
    }
    if (showBirthday) {
      const dateField = profile.birthDate || profile.birthday
      if (dateField) {
        const parts = dateField.split('-')
        if (parts.length === 3) {
          const month = parts[1]
          const day = parts[2]
          return `${baseName} ${month}-${day}`
        }
      }
    }
    return baseName
  }

  const _chartObj = useRef(null)
  const _canvasRef = useRef(null)
  const _shareCanvasRef = useRef(null)

  // 分享每日运势
  const handleShareHoroscope = async () => {
    if (!todayHoroscope || !userInfo.sign) {
      Taro.showToast({
        title: '暂无可分享内容',
        icon: 'none'
      })
      return
    }

    try {
      Taro.showLoading({ title: '生成分享图...' })

      const signInfo = ZODIAC_SIGNS.find(z => z.id === userInfo.sign) || ZODIAC_SIGNS[0]
      const dateStr = viewDateText || formatDisplayDate(new Date())

      // 等待一下确保Canvas准备好
      await new Promise(resolve => setTimeout(resolve, 300))

      const tempFilePath = await shareUtil.drawFortuneShareCard(
        signInfo.name,
        dateStr,
        todayHoroscope.overall || 80,
        todayHoroscope.luckyColor || '金色',
        todayHoroscope.luckyNumber || 8,
        todayHoroscope.content || ''
      )

      Taro.hideLoading()
      
      // 显示操作菜单
      Taro.showActionSheet({
        itemList: ['保存到相册', '分享给朋友'],
        success: async (res: any) => {
          if (res.tapIndex === 0) {
            await shareUtil.saveImageToAlbum(tempFilePath as string)
          } else if (res.tapIndex === 1) {
            // 小程序分享
            Taro.showToast({
              title: '请点击右上角分享',
              icon: 'none'
            })
          }
        }
      })
    } catch (err) {
      console.error('分享失败:', err)
      Taro.hideLoading()
      Taro.showToast({
        title: '生成失败，请重试',
        icon: 'none'
      })
    }
  }

  // 辅助函数：获取运势数据 + 从文案库获取高质量文案
  const loadHoroscopeWithTexts = useCallback(async (sign: string, dateStr: string, dateObj?: Date, periodText = '今日运势') => {
    const focusDate = dateObj || new Date()
    const h = attachAstroFocus(appService.getPersonalizedHoroscope(sign, focusDate), sign, periodText, focusDate)
    setTodayHoroscope(h)
    // 异步从后端文案库获取更高质量的文案
    if (h && h._celestial) {
      try {
        const newContent = await appService.fetchAssembledPersonalTexts(h, dateObj || new Date(), undefined, undefined, appService.getNatalInfluence(sign))
        h.content = newContent
        delete h._celestial
        setTodayHoroscope({...h})
      } catch (e) {
        console.log('文案库获取失败，使用本地文案', e)
        delete h._celestial
        setTodayHoroscope({...h})
      }
    }
  }, [])
  
  // 获取水逆信息（包含评分加权和专属文案）
  const loadMercuryRetrogradeInfo = useCallback(async (dateObj: Date, currentPeriod: string, rangeStart?: Date, rangeEnd?: Date) => {
    try {
      const period = currentPeriod.includes('本周') ? 'weekly' 
        : currentPeriod.includes('本月') ? 'monthly' 
        : 'daily'
      const { Network } = await import('@/network')
      const profile = appService.getUserProfile()
      
      // 计算 dateSeed：年×10000 + 月×100 + 日
      const y = dateObj.getFullYear()
      const m = dateObj.getMonth() + 1
      const d = dateObj.getDate()
      const dateSeed = y * 10000 + m * 100 + d
      
      const requestData: Record<string, string> = {
        date: formatDateStr(dateObj),
        period,
        sign: profile.sign || userInfo.sign,
        scoreRange: todayHoroscope ? (astrology.getScoreRange(todayHoroscope.overall) || '') : '',
        fortuneType: '综合运势',
        dateSeed: String(dateSeed),
      }
      
      // 周/月运传入范围日期
      if (rangeStart && rangeEnd && period !== 'daily') {
        requestData.rangeStart = formatDateStr(rangeStart)
        requestData.rangeEnd = formatDateStr(rangeEnd)
      }
      
      const res = await Network.request({
        url: '/api/mercury-retrograde',
        method: 'GET',
        data: requestData,
        timeout: 5000
      })
      console.log('水逆API响应:', res.statusCode, JSON.stringify(res.data))
      if (res.statusCode === 200 && res.data && res.data.status === 'success' && res.data.data) {
        setMercuryRetrogradeInfo(res.data.data)
      }
    } catch (e) {
      console.log('获取水逆信息失败', e)
    }
  }, [userInfo.sign, todayHoroscope])

  useEffect(() => {
    // 检查是否已完成初见运势，如果没有则跳转到初见运势页面
    if (!appService.hasCompletedFirstMeeting() && process.env.TARO_ENV !== 'h5') {
      _bootRedirecting.current = true
      setBootPendingRedirect('/pages/first-meeting-welcome/index')

      const timer = setTimeout(() => {
        Taro.redirectTo({ url: '/pages/first-meeting-welcome/index' })
      }, 360)

      return () => clearTimeout(timer)
    }
    
    const today = new Date()
    setViewDate(formatDateStr(today))
    setViewDateText(formatDisplayDate(today))
    setCurrentDate(formatDisplayDate(today))
  }, [])

  useDidShow(() => {
    if (_bootRedirecting.current) return
    setTimeout(() => {
      if (_bootRedirecting.current) return
      loadData()
      _chartObj.current = null
      drawWheel()
    }, 100)
  })

  useEffect(() => {
    if (_bootRedirecting.current) return
    const profile = appService.getUserProfile()
    if (!profile.sign) {
      setTimeout(() => { setShowProfileForm(true) }, 800)
    }
  }, [])

  useEffect(() => {
    if (todayHoroscope) {
      drawWheel()
    }
  }, [todayHoroscope, viewDate, avgPlanets])

  const loadData = () => {
    if (_bootRedirecting.current) return
    loadProfiles()
    const profile = appService.getUserProfile()
    setUserInfo(profile)
    setFormHasData(!!profile.birthDate)
    setCurrentDate(formatDisplayDate(new Date()))
    if (profile.sign) {
      const vd = viewDate || formatDateStr(new Date())
      const dateObj = vd ? new Date(vd.replace(/-/g, '/')) : new Date()
      loadHoroscopeWithTexts(profile.sign, vd, dateObj, fortunePeriod)
      loadMercuryRetrogradeInfo(dateObj, fortunePeriod)
    }
  }

  const drawWheel = () => {
    if (_bootRedirecting.current) return
    const query = Taro.createSelectorQuery()
    query.select('#horoscopeChart').fields({ node: true, size: true }).exec((res) => {
      if (!res || !res[0]) return
      const canvas = res[0].node
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      const dpr = Taro.getSystemInfoSync().pixelRatio
      const w = res[0].width || 340
      const h = res[0].height || 340
      const size = Math.min(w, h)
      canvas.width = size * dpr
      canvas.height = size * dpr
      ctx.scale(dpr, dpr)
      
      const profile = appService.getUserProfile()
      let birthChart = null
      if (profile.birthDate) {
        birthChart = appService.getUserBirthChart()
      }
      const viewDateStr = viewDate || formatDateStr(new Date())
      const vd = viewDateStr ? new Date(viewDateStr.replace(/-/g, '/')) : new Date()
      const todayPlanets = astrology.getAllPlanetPositions(vd)
      
      drawHoroscopeWheel(ctx, size, birthChart, todayPlanets)
    })
  }

  const drawHoroscopeWheel = (ctx, size, birthChart, todayPlanets) => {
    const centerX = size / 2
    const centerY = size / 2
    const scale = size / 400
    const outerR = 185 * scale
    const signR = 158 * scale
    const houseR = 128 * scale
    const planetR = 135 * scale
    const centerR = 40 * scale

    // Planet symbol & color lookup from PLANETS constant
    var planetSymbolMap: Record<string, string> = {}
    var planetColorMap: Record<string, string> = {}
    for (var pi = 0; pi < PLANETS.length; pi++) {
      planetSymbolMap[PLANETS[pi].name] = PLANETS[pi].symbol
      planetColorMap[PLANETS[pi].name] = PLANETS[pi].color
    }
    // Fallback planet colors for chart (used when PLANETS color is too faint)
    var planetChartColors: Record<string, string> = {
      '太阳': '#ffaa00', '月亮': '#c4b5fd', '水星': '#7dd3fc',
      '金星': '#f472b6', '火星': '#ef4444', '木星': '#fb923c',
      '土星': '#a8a29e', '天王星': '#2dd4bf', '海王星': '#60a5fa',
      '冥王星': '#c084fc'
    }

    ctx.clearRect(0, 0, size, size)

    // Background - clean dark
    ctx.fillStyle = '#fdf2f8'
    ctx.beginPath()
    ctx.arc(centerX, centerY, outerR + 5 * scale, 0, Math.PI * 2)
    ctx.fill()

    const signs = ZODIAC_SIGNS

    // ====== 1. Zodiac Ring ======
    for (let i = 0; i < 12; i++) {
      const startAngle = (i * 30 - 90) * Math.PI / 180
      const endAngle = ((i + 1) * 30 - 90) * Math.PI / 180

      ctx.beginPath()
      ctx.arc(centerX, centerY, outerR, startAngle, endAngle)
      ctx.arc(centerX, centerY, signR, endAngle, startAngle, true)
      ctx.closePath()
      ctx.fillStyle = signs[i].elementColor + '40'
      ctx.fill()

      // Sector divider
      ctx.beginPath()
      ctx.moveTo(centerX + Math.cos(startAngle) * signR, centerY + Math.sin(startAngle) * signR)
      ctx.lineTo(centerX + Math.cos(startAngle) * outerR, centerY + Math.sin(startAngle) * outerR)
      ctx.strokeStyle = 'rgba(236,72,153,0.6)'
      ctx.lineWidth = 0.8 * scale
      ctx.stroke()

      // Sign symbol
      const midAngle = ((i * 30 + 15) - 90) * Math.PI / 180
      const symbolR = (outerR + signR) / 2
      ctx.fillStyle = signs[i].elementColor + 'ee'
      ctx.font = (18 * scale) + 'px serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(signs[i].symbol, centerX + Math.cos(midAngle) * symbolR, centerY + Math.sin(midAngle) * symbolR)

      // Degree ticks
      for (let d = 0; d < 30; d += 5) {
        const tickAngle = ((i * 30 + d) - 90) * Math.PI / 180
        const tickLen = (d % 10 === 0) ? 7 * scale : 3 * scale
        ctx.beginPath()
        ctx.moveTo(centerX + Math.cos(tickAngle) * outerR, centerY + Math.sin(tickAngle) * outerR)
        ctx.lineTo(centerX + Math.cos(tickAngle) * (outerR - tickLen), centerY + Math.sin(tickAngle) * (outerR - tickLen))
        ctx.strokeStyle = (d % 10 === 0) ? 'rgba(236,72,153,0.55)' : 'rgba(236,72,153,0.28)'
        ctx.lineWidth = (d % 10 === 0) ? 1 * scale : 0.5 * scale
        ctx.stroke()
      }
    }

    // Circle outlines (clean thin lines)
    ctx.beginPath()
    ctx.arc(centerX, centerY, outerR, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(236,72,153,0.45)'
    ctx.lineWidth = 1.2 * scale
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(centerX, centerY, signR, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(236,72,153,0.28)'
    ctx.lineWidth = 0.8 * scale
    ctx.stroke()

    ctx.beginPath()
    ctx.arc(centerX, centerY, houseR, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(236,72,153,0.2)'
    ctx.lineWidth = 0.6 * scale
    ctx.stroke()

    // ====== 2. House Lines (extend from center to signR) ======
    if (birthChart && birthChart.houses) {
      for (let i = 0; i < 12; i++) {
        const houseAngle = birthChart.houses[i] - 90
        const rad = houseAngle * Math.PI / 180
        ctx.beginPath()
        ctx.moveTo(centerX + Math.cos(rad) * centerR, centerY + Math.sin(rad) * centerR)
        ctx.lineTo(centerX + Math.cos(rad) * signR, centerY + Math.sin(rad) * signR)
        ctx.strokeStyle = (i === 0) ? 'rgba(236,72,153,0.9)' : 'rgba(236,72,153,0.3)'
        ctx.lineWidth = (i === 0) ? 1.4 * scale : 0.7 * scale
        ctx.stroke()

        // House number
        const numAngle = (houseAngle + 15) * Math.PI / 180
        const numR = (centerR + houseR) / 2
        ctx.fillStyle = 'rgba(236,72,153,0.45)'
        ctx.font = (8 * scale) + 'px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(String(i + 1), centerX + Math.cos(numAngle) * numR, centerY + Math.sin(numAngle) * numR)
      }
    }

    // ====== 3. ASC/DSC & MC/IC Lines ======
    if (birthChart) {
      if (birthChart.ascendant !== undefined) {
        const ascRad = (birthChart.ascendant - 90) * Math.PI / 180
        ctx.beginPath()
        ctx.moveTo(centerX + Math.cos(ascRad) * outerR, centerY + Math.sin(ascRad) * outerR)
        ctx.lineTo(centerX - Math.cos(ascRad) * outerR, centerY - Math.sin(ascRad) * outerR)
        ctx.strokeStyle = 'rgba(236,72,153,1)'
        ctx.lineWidth = 1.2 * scale
        ctx.stroke()
        // ASC label
        const ascLabelR = outerR + 14 * scale
        ctx.fillStyle = '#ec4899'
        ctx.font = 'bold ' + (10 * scale) + 'px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('ASC', centerX + Math.cos(ascRad) * ascLabelR, centerY + Math.sin(ascRad) * ascLabelR)
        ctx.fillText('DSC', centerX - Math.cos(ascRad) * ascLabelR, centerY - Math.sin(ascRad) * ascLabelR)
      }
      if (birthChart.midheaven !== undefined) {
        const mcRad = (birthChart.midheaven - 90) * Math.PI / 180
        ctx.beginPath()
        ctx.moveTo(centerX + Math.cos(mcRad) * outerR, centerY + Math.sin(mcRad) * outerR)
        ctx.lineTo(centerX - Math.cos(mcRad) * outerR, centerY - Math.sin(mcRad) * outerR)
        ctx.strokeStyle = 'rgba(56,189,248,0.7)'
        ctx.lineWidth = 1 * scale
        ctx.setLineDash && ctx.setLineDash([4 * scale, 4 * scale])
        ctx.stroke()
        ctx.setLineDash && ctx.setLineDash([])
        const mcLabelR = outerR + 14 * scale
        ctx.fillStyle = '#38bdf8'
        ctx.font = 'bold ' + (9 * scale) + 'px sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('MC', centerX + Math.cos(mcRad) * mcLabelR, centerY + Math.sin(mcRad) * mcLabelR)
        ctx.fillText('IC', centerX - Math.cos(mcRad) * mcLabelR, centerY - Math.sin(mcRad) * mcLabelR)
      }
    }

    // ====== 4. Aspect Lines ======
    if (birthChart && birthChart.aspects && birthChart.planets) {
      for (const aspect of birthChart.aspects) {
        const p1Obj = birthChart.planets.find(p => p.planet === aspect.planet1)
        const p2Obj = birthChart.planets.find(p => p.planet === aspect.planet2)
        if (p1Obj && p2Obj && p1Obj.longitude !== undefined && p2Obj.longitude !== undefined) {
          const a1 = (p1Obj.longitude - 90) * Math.PI / 180
          const a2 = (p2Obj.longitude - 90) * Math.PI / 180
          ctx.beginPath()
          ctx.moveTo(centerX + Math.cos(a1) * planetR, centerY + Math.sin(a1) * planetR)
          ctx.lineTo(centerX + Math.cos(a2) * planetR, centerY + Math.sin(a2) * planetR)
          // Harmonious: blue/green, Hard: red/orange
          let lineColor = 'rgba(56,189,248,0.8)'  // conjunction
          let lineW = 0.8 * scale
          if (aspect.type === 'trine') { lineColor = 'rgba(52,211,153,0.7)'; lineW = 1 * scale }
          else if (aspect.type === 'sextile') { lineColor = 'rgba(52,211,153,0.55)'; lineW = 0.7 * scale }
          else if (aspect.type === 'square') { lineColor = 'rgba(239,68,68,0.55)'; lineW = 1 * scale }
          else if (aspect.type === 'opposition') { lineColor = 'rgba(239,68,68,0.65)'; lineW = 1 * scale }
          ctx.strokeStyle = lineColor
          ctx.lineWidth = lineW
          ctx.stroke()
        }
      }
    }

    // ====== 5. Natal Planets (symbols, no glow) ======
    if (birthChart && birthChart.planets) {
      for (const planet of birthChart.planets) {
        if (planet.longitude !== undefined) {
          const angle = (planet.longitude - 90) * Math.PI / 180
          const color = planetChartColors[planet.planet] || planetColorMap[planet.planet] || '#ffffff'
          const symbol = planetSymbolMap[planet.planet] || (planet.planet || '').charAt(0)

          // Planet position on planetR ring
          const px = centerX + Math.cos(angle) * planetR
          const py = centerY + Math.sin(angle) * planetR

          // Small dot at exact position
          ctx.beginPath()
          ctx.arc(px, py, 2.5 * scale, 0, Math.PI * 2)
          ctx.fillStyle = color
          ctx.fill()

          // Symbol label (offset slightly outward for readability)
          const labelR = planetR + 10 * scale
          ctx.fillStyle = color
          ctx.font = (14 * scale) + 'px serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(symbol, centerX + Math.cos(angle) * labelR, centerY + Math.sin(angle) * labelR)
        }
      }
    }

    // ====== 6. Transit Planets (推运行星 - outer ring) ======
    // 占星学理论：推运行星是目标日期天空中的实际行星位置
    // 推运行星与本命盘行星形成相位时，触发运势事件
    // 显示逻辑：本命盘行星在内圈(planetR)，推运行星在外圈(transitR)
    // 画推运行星→本命盘行星的相位线（合/六合/刑/三合/冲）
    const transitR = (planetR + signR) / 2  // 推运行星在行星环和星座环之间
    const todayStr = formatDateStr(new Date())
    
    if (avgPlanets && avgPlanets.length > 0) {
      // Week/month average planets
      let topLabel = fortunePeriod === '本周运势' ? '本周行运均值' : '本月行运均值'
      ctx.fillStyle = 'rgba(236,72,153,0.9)'
      ctx.font = 'bold ' + (11 * scale) + 'px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(topLabel, centerX, centerY - outerR - 10 * scale)

      // Transit ring circle
      ctx.beginPath()
      ctx.arc(centerX, centerY, transitR, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(236,72,153,0.3)'
      ctx.lineWidth = 0.5 * scale
      ctx.stroke()

      for (const planet of avgPlanets) {
        if (planet.longitude !== undefined) {
          const angle = (planet.longitude - 90) * Math.PI / 180
          const px = centerX + Math.cos(angle) * transitR
          const py = centerY + Math.sin(angle) * transitR
          const symbol = planetSymbolMap[planet.planet] || (planet.planet || '').charAt(0)

          // Dot
          ctx.beginPath()
          ctx.arc(px, py, 2.5 * scale, 0, Math.PI * 2)
          ctx.fillStyle = 'rgba(236,72,153,1)'
          ctx.fill()

          // Symbol
          const labelR = transitR + 10 * scale
          ctx.fillStyle = 'rgba(236,72,153,0.92)'
          ctx.font = (11 * scale) + 'px serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(symbol, centerX + Math.cos(angle) * labelR, centerY + Math.sin(angle) * labelR)

          // Aspect lines to natal planets (推运行星→本命盘行星相位)
          if (birthChart && birthChart.planets) {
            for (const natalP of birthChart.planets) {
              if (natalP.longitude === undefined) continue
              let diff = planet.longitude - natalP.longitude
              if (diff > 180) diff -= 360
              if (diff < -180) diff += 360
              const absDiff = Math.abs(diff)
              let aspectColor = ''
              let aspectW = 0.6 * scale
              if (absDiff <= 8) { aspectColor = 'rgba(56,189,248,0.65)'; aspectW = 1 * scale }  // 合0°
              else if (Math.abs(absDiff - 60) <= 6) { aspectColor = 'rgba(52,211,153,0.6)' }  // 六合60°
              else if (Math.abs(absDiff - 90) <= 8) { aspectColor = 'rgba(239,68,68,0.55)'; aspectW = 0.8 * scale }  // 刑90°
              else if (Math.abs(absDiff - 120) <= 8) { aspectColor = 'rgba(52,211,153,0.7)'; aspectW = 0.8 * scale }  // 三合120°
              else if (Math.abs(absDiff - 180) <= 8) { aspectColor = 'rgba(239,68,68,0.65)'; aspectW = 1 * scale }  // 冲180°
              if (aspectColor) {
                const nAngle = (natalP.longitude - 90) * Math.PI / 180
                const nx = centerX + Math.cos(nAngle) * planetR
                const ny = centerY + Math.sin(nAngle) * planetR
                ctx.beginPath()
                ctx.moveTo(px, py)
                ctx.lineTo(nx, ny)
                ctx.strokeStyle = aspectColor
                ctx.lineWidth = aspectW
                ctx.setLineDash && ctx.setLineDash([3 * scale, 3 * scale])
                ctx.stroke()
                ctx.setLineDash && ctx.setLineDash([])
              }
            }
          }
        }
      }
    } else if (todayPlanets && viewDate) {
      // Transit planets: today or forecast date (skip if viewDate empty = natal only mode)
      const isToday = viewDate === todayStr
      const transitColor = isToday ? 'rgba(56, 189, 248' : 'rgba(244, 114, 182'
      const topLabel = isToday ? '今日行运' : '行运推演: ' + viewDate

      ctx.fillStyle = transitColor + ', 0.85)'
      ctx.font = 'bold ' + (11 * scale) + 'px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(topLabel, centerX, centerY - outerR - 10 * scale)

      // Transit ring circle
      ctx.beginPath()
      ctx.arc(centerX, centerY, transitR, 0, Math.PI * 2)
      ctx.strokeStyle = transitColor + ', 0.15)'
      ctx.lineWidth = 0.5 * scale
      ctx.stroke()

      for (const planet of todayPlanets) {
        if (planet.longitude !== undefined) {
          const angle = (planet.longitude - 90) * Math.PI / 180
          const px = centerX + Math.cos(angle) * transitR
          const py = centerY + Math.sin(angle) * transitR
          const symbol = planetSymbolMap[planet.planet] || (planet.planet || '').charAt(0)

          // Dot
          ctx.beginPath()
          ctx.arc(px, py, 2.5 * scale, 0, Math.PI * 2)
          ctx.fillStyle = transitColor + ', 0.9)'
          ctx.fill()

          // Symbol
          const labelR = transitR + 10 * scale
          ctx.fillStyle = transitColor + ', 0.8)'
          ctx.font = (11 * scale) + 'px serif'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
          ctx.fillText(symbol, centerX + Math.cos(angle) * labelR, centerY + Math.sin(angle) * labelR)

          // Aspect lines: transit→natal
          if (birthChart && birthChart.planets) {
            for (const natalP of birthChart.planets) {
              if (natalP.longitude === undefined) continue
              let diff = planet.longitude - natalP.longitude
              if (diff > 180) diff -= 360
              if (diff < -180) diff += 360
              const absDiff = Math.abs(diff)
              let aspectColor = ''
              let aspectW = 0.6 * scale
              if (absDiff <= 8) { aspectColor = 'rgba(56,189,248,0.7)'; aspectW = 1 * scale }
              else if (Math.abs(absDiff - 60) <= 6) { aspectColor = 'rgba(52,211,153,0.6)' }
              else if (Math.abs(absDiff - 90) <= 8) { aspectColor = 'rgba(239,68,68,0.55)'; aspectW = 0.8 * scale }
              else if (Math.abs(absDiff - 120) <= 8) { aspectColor = 'rgba(52,211,153,0.7)'; aspectW = 0.8 * scale }
              else if (Math.abs(absDiff - 180) <= 8) { aspectColor = 'rgba(239,68,68,0.65)'; aspectW = 1 * scale }
              if (aspectColor) {
                const nAngle = (natalP.longitude - 90) * Math.PI / 180
                const nx = centerX + Math.cos(nAngle) * planetR
                const ny = centerY + Math.sin(nAngle) * planetR
                ctx.beginPath()
                ctx.moveTo(px, py)
                ctx.lineTo(nx, ny)
                ctx.strokeStyle = aspectColor
                ctx.lineWidth = aspectW
                ctx.setLineDash && ctx.setLineDash([3 * scale, 3 * scale])
                ctx.stroke()
                ctx.setLineDash && ctx.setLineDash([])
              }
            }
          }
        }
      }
    }

    // ====== 7. Center: zodiac symbol ======
    if (userInfo && userInfo.sign) {
      const signObj = ZODIAC_SIGNS.find(s => s.name === userInfo.sign)
      ctx.font = (30 * scale) + 'px serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#3b1a3e'
      ctx.fillText(signObj ? signObj.symbol : '', centerX, centerY - 10 * scale)
      ctx.font = (11 * scale) + 'px sans-serif'
      ctx.fillStyle = 'rgba(45, 16, 64, 0.85)'
      ctx.fillText(userInfo.sign || '', centerX, centerY + 12 * scale)
      if (!viewDate) {
        ctx.font = (10 * scale) + 'px sans-serif'
        ctx.fillStyle = 'rgba(236,72,153,1)'
        ctx.fillText('本命盘', centerX, centerY + 24 * scale)
      }
    }
  }

  // Date navigation
  const applyDateChange = useCallback((date, quickType, period) => {
    setViewDate(formatDateStr(date))
    setViewDateText(formatDisplayDate(date))
    setQuickDateActive(quickType)
    setFortunePeriod(period || '今日运势')
    setAvgPlanets(null) // clear avg planets for single-day views
    const profile = appService.getUserProfile()
    const currentPeriod = period || '今日运势'
    if (profile.sign) {
      loadHoroscopeWithTexts(profile.sign, formatDateStr(date), date, currentPeriod)
      loadMercuryRetrogradeInfo(date, currentPeriod)
    }
    // viewDate变化会触发useEffect自动调用redrawChart，无需手动调用
  }, [])

  const datePrev = () => {
    const d = viewDate ? new Date(viewDate.replace(/-/g, '/')) : new Date()
    d.setDate(d.getDate() - 1)
    applyDateChange(d, '', '昨日运势')
  }

  const dateNext = () => {
    const d = viewDate ? new Date(viewDate.replace(/-/g, '/')) : new Date()
    d.setDate(d.getDate() + 1)
    applyDateChange(d, '', '明日运势')
  }

  const quickDateToday = () => { setAvgPlanets(null); applyDateChange(new Date(), 'today', '今日运势') }
  const showNatalOnly = () => { 
    setAvgPlanets(null); 
    setViewDate(''); 
    setQuickDateActive('today'); 
    setFortunePeriod('本命盘'); 
    setViewDateText('本命盘'); 
    const profile = appService.getUserProfile();
    if (profile.sign) {
      const h = attachAstroFocus(appService.getNatalHoroscope(profile.sign, profile.birthDate), profile.sign, '本命盘', profile.birthDate ? new Date(profile.birthDate.replace(/-/g, '/')) : new Date());
      setTodayHoroscope(h);
    }
  }
  const quickDateYesterday = () => {
    setAvgPlanets(null)
    const d = new Date(); d.setDate(d.getDate() - 1)
    applyDateChange(d, 'yesterday', '昨日运势')
  }
  const quickDateTomorrow = () => {
    setAvgPlanets(null)
    const d = new Date(); d.setDate(d.getDate() + 1)
    applyDateChange(d, 'tomorrow', '明日运势')
  }
  const quickDateWeek = () => {
    setQuickDateActive('week')
    setFortunePeriod('本周运势')
    try {
      const profile = appService.getUserProfile()
      const sign = profile.sign || userInfo?.sign || '白羊座'
      const d = new Date()
      const weekStart = getNaturalWeekStart(d)
      const weekEnd = getNaturalWeekEnd(d)
      const dateRangeText = formatDateRange(weekStart, weekEnd)
      console.log('[quickDateWeek] sign=', sign, 'date=', d, 'weekRange=', dateRangeText)
      const h = attachAstroFocus(appService.getPersonalizedHoroscope(sign, d, 'weekly'), sign, '本周运势', d)
      console.log('[quickDateWeek] horoscope=', JSON.stringify(h))
      setTodayHoroscope(h)
      setViewDate(formatDateStr(d))
      setViewDateText(dateRangeText)
      // 调用水逆API，传入周范围
      loadMercuryRetrogradeInfo(d, '本周运势', weekStart, weekEnd)
      // 异步获取文案库文案
      if (h && h._celestial) {
        appService.fetchAssembledPersonalTexts(h, d, 'weekly', undefined, appService.getNatalInfluence()).then(newContent => {
          h.content = newContent
          delete h._celestial
          setTodayHoroscope({...h})
        }).catch(() => { delete h._celestial; setTodayHoroscope({...h}) })
      }
      // Calculate average planet positions for this week
      const avg = astrology.getAveragePlanetPositions(d, 7)
      setAvgPlanets(avg)
    } catch (e) {
      console.error('[quickDateWeek] ERROR:', e)
    }
  }
  const quickDateMonth = () => {
    setQuickDateActive('month')
    setFortunePeriod('本月运势')
    try {
      const profile = appService.getUserProfile()
      const sign = profile.sign || userInfo?.sign || '白羊座'
      const d = new Date()
      const monthStart = getNaturalMonthStart(d)
      const monthEnd = getNaturalMonthEnd(d)
      const dateRangeText = formatDateRange(monthStart, monthEnd)
      console.log('[quickDateMonth] sign=', sign, 'date=', d, 'monthRange=', dateRangeText)
      const h = attachAstroFocus(appService.getPersonalizedHoroscope(sign, d, 'monthly'), sign, '本月运势', d)
      console.log('[quickDateMonth] horoscope=', JSON.stringify(h))
      setTodayHoroscope(h)
      setViewDate(formatDateStr(d))
      setViewDateText(dateRangeText)
      // 调用水逆API，传入月范围
      loadMercuryRetrogradeInfo(d, '本月运势', monthStart, monthEnd)
      // 异步获取文案库文案
      if (h && h._celestial) {
        appService.fetchAssembledPersonalTexts(h, d, 'monthly', undefined, appService.getNatalInfluence()).then(newContent => {
          h.content = newContent
          delete h._celestial
          setTodayHoroscope({...h})
        }).catch(() => { delete h._celestial; setTodayHoroscope({...h}) })
      }
      // Calculate average planet positions for this month
      const avg = astrology.getAveragePlanetPositions(d, 30)
      setAvgPlanets(avg)
    } catch (e) {
      console.error('[quickDateMonth] ERROR:', e)
    }
  }

  const stepBackYear = () => {
    const d = viewDate ? new Date(viewDate.replace(/-/g, '/')) : new Date()
    d.setFullYear(d.getFullYear() - 1)
    console.log('[stepBackYear] viewDate=', viewDate, '→ new=', formatDateStr(d))
    applyDateChange(d, '', formatDateStr(d) + ' 推演')
  }
  const stepBackMonth = () => {
    const d = viewDate ? new Date(viewDate.replace(/-/g, '/')) : new Date()
    d.setMonth(d.getMonth() - 1)
    console.log('[stepBackMonth] viewDate=', viewDate, '→ new=', formatDateStr(d))
    applyDateChange(d, '', formatDateStr(d) + ' 推演')
  }
  const stepForwardMonth = () => {
    const d = viewDate ? new Date(viewDate.replace(/-/g, '/')) : new Date()
    d.setMonth(d.getMonth() + 1)
    applyDateChange(d, '', formatDateStr(d) + ' 推演')
  }
  const stepForwardYear = () => {
    const d = viewDate ? new Date(viewDate.replace(/-/g, '/')) : new Date()
    d.setFullYear(d.getFullYear() + 1)
    applyDateChange(d, '', formatDateStr(d) + ' 推演')
  }
  const resetToToday = () => quickDateToday()

  const onViewDateChange = (e) => {
    const d = new Date(e.detail.value.replace(/-/g, '/'))
    applyDateChange(d, '', formatDateStr(d) + ' 推演')
  }

  const toggleGuide = () => setShowGuide(!showGuide)
  const promptSetup = () => setShowProfileForm(true)
  const closeProfileForm = () => setShowProfileForm(false)

  // Profile form
  const onBirthDateChange = (e) => {
    const profile = appService.getUserProfile()
    profile.birthDate = e.detail.value
    appService.saveUserProfile(profile)
    setUserInfo({ ...profile })
    setFormHasData(!!profile.birthDate)
  }

  const onBirthTimeChange = (e) => {
    const profile = appService.getUserProfile()
    profile.birthTime = e.detail.value
    appService.saveUserProfile(profile)
    setUserInfo({ ...profile })
    setFormHasData(!!profile.birthDate)
  }

  const onBirthLocationChange = (e) => {
    const idx = e.detail.value
    const city = BIRTH_LOCATIONS[idx]
    const profile = appService.getUserProfile()
    profile.birthLocation = city
    appService.saveUserProfile(profile)
    setUserInfo({ ...profile })
    setCityValidated(true)
    setCitySuggestions([])
    setFormHasData(!!profile.birthDate)
  }

  const switchCityMode = (mode) => {
    setCityInputMode(mode)
    setCitySuggestions([])
    setCityValidated(null)
  }

  const onCityInput = (e) => {
    const value = e.detail.value
    setCityInputValue(value)
    setCityValidated(null)
    if (value.length >= 1) {
      const matches = BIRTH_LOCATIONS.filter(c => c.includes(value))
      setCitySuggestions(matches)
    } else {
      setCitySuggestions([])
    }
  }

  const onCityConfirm = () => {
    const value = cityInputValue
    const match = BIRTH_LOCATIONS.find(c => c === value)
    if (match) {
      const profile = appService.getUserProfile()
      profile.birthLocation = match
      appService.saveUserProfile(profile)
      setUserInfo({ ...profile })
      setCityValidated(true)
      setCitySuggestions([])
      setFormHasData(!!profile.birthDate)
    } else {
      const reg = /^[\u4e00-\u9fa5]{2,10}$/
      if (reg.test(value)) {
        const profile = appService.getUserProfile()
        profile.birthLocation = value
        appService.saveUserProfile(profile)
        setUserInfo({ ...profile })
        setCityValidated(true)
        setCitySuggestions([])
        setFormHasData(!!profile.birthDate)
      } else {
        setCityValidated(false)
        Taro.showToast({ title: '请输入有效的中文城市名', icon: 'none' })
      }
    }
  }

  const selectCitySuggestion = (city) => {
    const profile = appService.getUserProfile()
    profile.birthLocation = city
    appService.saveUserProfile(profile)
    setUserInfo({ ...profile })
    setCityInputValue(city)
    setCitySuggestions([])
    setCityValidated(true)
    setFormHasData(!!profile.birthDate)
  }

  const saveProfileForm = () => {
    const profile = appService.getUserProfile()
    if (!profile.birthDate) {
      Taro.showToast({ title: '请先选择出生日期', icon: 'none' })
      return
    }
    Taro.showModal({
      title: '确认保存',
      content: '出生日期：' + profile.birthDate + (profile.birthTime ? '\n出生时间：' + profile.birthTime : '') + (profile.birthLocation ? '\n出生地点：' + profile.birthLocation : ''),
      confirmText: '保存',
      confirmColor: '#f472b6',
      success: (res) => {
        if (res.confirm) {
          loadSignFromProfile(profile)
        }
      }
    })
  }

  const loadSignFromProfile = (profile) => {
    if (profile.birthDate) {
      const date = new Date(profile.birthDate.replace(/-/g, '/'))
      const month = date.getMonth() + 1
      const day = date.getDate()
      const sign = getSignByDate(month, day)
      if (sign) {
        profile.sign = sign
        appService.clearBirthChartCache()
        appService.saveUserProfile(profile)
        appService.clearProfileRelatedCache?.(profile)
        setUserInfo({ ...profile })
        setAvgPlanets(null)
        loadData()
        setTimeout(() => {
          setShowProfileForm(false)
          _chartObj.current = null
          drawWheel()
        }, 500)
      }
    }
  }

  // Navigation
  const goToProfile = () => Taro.switchTab({ url: '/pages/profile/index' })
  const goToEvents = () => Taro.navigateTo({ url: '/pages/events/index' })
  const goToBirthChart = () => Taro.navigateTo({ url: '/pages/birth-chart/index' })
  const goToCompatibility = () => Taro.switchTab({ url: '/pages/compatibility/index' })
  const goToTarot = () => Taro.switchTab({ url: '/pages/tarot/index' })

  if (bootPendingRedirect) {
    return (
      <View className="index-page">
        <View style={{ padding: '180rpx 48rpx 120rpx', textAlign: 'center' }}>
          <Text style={{ display: 'block', fontSize: '36rpx', fontWeight: '600', color: '#be185d', marginBottom: '16rpx' }}>
            正在进入初见页
          </Text>
          <Text style={{ display: 'block', fontSize: '26rpx', lineHeight: '1.7', color: '#9d174d' }}>
            先完成首次资料初始化，再进入首页查看星盘与运势。
          </Text>
        </View>
      </View>
    )
  }

  return (
    <View className="index-page">
      <Starfield />
      <View className="header">
        <View className="header__top" style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: '10px', paddingHorizontal: '16px' }}>
          <View className="header__profile-switcher">
            <View
              className="header__switch-btn"
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '10px 20px', borderRadius: '24px', backgroundColor: 'rgba(255,255,255,0.9)', border: 'none', boxShadow: '0 2px 12px rgba(236,72,153,0.15)' }}
              onClick={() => setShowProfileSwitcher(!showProfileSwitcher)}
            >
              <Repeat size={18} color="#be185d" style={{ marginRight: '6px' }} />
              <Text style={{ fontSize: '16px', color: '#2d1040' }}>{formatDisplaySignName(userInfo, false)}</Text>
            </View>
          </View>
          <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
            <View
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px', borderRadius: '50%', backgroundColor: 'rgba(244,114,182,0.25)' }}
              onClick={goToCompatibility}
            >
              <Heart size={18} color="#ec4899" />
            </View>
            <View
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '8px', borderRadius: '50%', backgroundColor: 'rgba(244,114,182,0.25)' }}
              onClick={handleShareHoroscope}
            >
              <Share2 size={18} color="#ec4899" />
            </View>
          </View>
        </View>
      </View>

      {/* 水逆订阅提醒 */}
      <MercuryRetrogradeSubscribe />

      {showProfileSwitcher && (
        <View className="profile-switcher-overlay" onClick={() => setShowProfileSwitcher(false)}>
          <View className="profile-switcher" onClick={(e) => e.stopPropagation()}>
            <Text className="profile-switcher__title">选择个人资料</Text>
            {profiles.map((profile) => (
              <View 
                key={profile.id}
                className={`profile-switcher__item ${profile.id === userInfo.id ? 'profile-switcher__item--active' : ''}`}
                onClick={() => switchProfile(profile)}
              >
                <Text className="profile-switcher__sign">{formatDisplaySignName(profile)}</Text>
              </View>
            ))}
            <View 
              className="profile-switcher__item profile-switcher__item--add" 
              onClick={() => {
                setShowProfileSwitcher(false);
                setShowProfileForm(true);
              }}
            >
              <Text className="profile-switcher__sign">+ 添加资料</Text>
            </View>
          </View>
        </View>
      )}

      {userInfo.sign ? (
        <View className="chart-section">
          <View className="chart-wrapper">
            <Canvas
              type="2d"
              id="horoscopeChart"
              className="horoscope-chart"
              ref={_canvasRef}
            />
          </View>

          <View className="date-adjuster">
            <View className="date-nav-row">
              <View className="date-nav-btn" onClick={datePrev}>◀</View>
              <Picker mode="date" value={viewDate} onChange={onViewDateChange} start="1940-01-01" end="2100-12-31">
                <View className="date-display">
                  <Text className="date-display__text">{viewDateText}</Text>
                  <Text className="date-display__hint">点击选择日期</Text>
                </View>
              </Picker>
              <View className="date-nav-btn date-nav-btn--right" onClick={dateNext}>▶</View>
            </View>
            <View className="quick-dates">
              <View className={'quick-date-btn' + (quickDateActive === 'today' ? ' quick-date-btn--active' : '')} onClick={quickDateToday}>今天</View>
              <View className={'quick-date-btn' + (quickDateActive === 'yesterday' ? ' quick-date-btn--active' : '')} onClick={quickDateYesterday}>昨天</View>
              <View className={'quick-date-btn' + (quickDateActive === 'tomorrow' ? ' quick-date-btn--active' : '')} onClick={quickDateTomorrow}>明天</View>
              <View className={'quick-date-btn' + (quickDateActive === 'week' ? ' quick-date-btn--active' : '')} onClick={quickDateWeek}>本周</View>
              <View className={'quick-date-btn' + (quickDateActive === 'month' ? ' quick-date-btn--active' : '')} onClick={quickDateMonth}>本月</View>
            </View>
            <View className="step-adjust">
              <View className="step-btn" onClick={stepBackYear}>-1年</View>
              <View className="step-btn" onClick={stepBackMonth}>-1月</View>
              <View className="step-btn step-btn--center" onClick={showNatalOnly}>本命盘</View>
              <View className="step-btn" onClick={stepForwardMonth}>+1月</View>
              <View className="step-btn" onClick={stepForwardYear}>+1年</View>
            </View>
          </View>
        </View>
      ) : (
        <View className="no-sign-hint" onClick={promptSetup}>
          <Text className="no-sign-hint__icon">✦</Text>
          <Text className="no-sign-hint__text">点击设置出生信息</Text>
          <Text className="no-sign-hint__sub">查看专属星盘和每日运势</Text>
        </View>
      )}

      {userInfo.sign && (
        <View className="chart-guide">
          <View className="guide-toggle" onClick={toggleGuide}>
            <Text className="guide-toggle__title">📖 星盘解读指南</Text>
            <Text className="guide-toggle__arrow">{showGuide ? '收起 ▲' : '展开 ▼'}</Text>
          </View>
          {showGuide && (
            <View className="guide-content">
              <View className="guide-block"><Text className="guide-block__title">🌟 星盘基本构成</Text><Text className="guide-block__text">星盘是占星学的核心工具，记录了特定时刻天体在黄道上的位置。外圈12个扇区代表黄道十二宫，内圈数字标注十二宫位，行星分布在不同宫位中，形成独特的星盘格局。</Text></View>
              <View className="guide-block"><Text className="guide-block__title">☀️ 十大星体含义</Text><Text className="guide-block__text">太阳：核心自我与生命力｜月亮：情感与潜意识｜水星：思维与沟通｜金星：爱情与审美｜火星：行动与欲望｜木星：扩张与幸运｜土星：责任与考验｜天王星：变革与突破｜海王星：梦想与灵性｜冥王星：转化与重生</Text></View>
              <View className="guide-block"><Text className="guide-block__title">🏠 十二宫位解释</Text><Text className="guide-block__text">1宫：自我形象｜2宫：财富资源｜3宫：沟通学习｜4宫：家庭根基｜5宫：创造恋爱｜6宫：健康工作｜7宫：伴侣合作｜8宫：深层转化｜9宫：远行哲学｜10宫：事业成就｜11宫：社交理想｜12宫：灵性隐秘</Text></View>
              <View className="guide-block"><Text className="guide-block__title">🔗 相位线条说明</Text><Text className="guide-block__text">蓝色线：合相/三合（和谐能量）｜绿色线：六合（机遇支持）｜红色线：刑相/冲相（挑战张力）。相位越紧密，影响力越强。</Text></View>
              <View className="guide-block"><Text className="guide-block__title">🔄 推运行星</Text><Text className="guide-block__text">调整日期后，星盘上会出现青色小圆点，代表该日期的推运行星位置。本命盘行星（彩色大圆点）保持不变，推运行星与本命行星的交互关系，揭示当前时期的运势主题。</Text></View>
              <View className="guide-block"><Text className="guide-block__title">📐 ASC与MC轴线</Text><Text className="guide-block__text">ASC（上升点）：代表外在形象和给人的第一印象，是星盘的起点。MC（天顶）：代表事业方向和社会地位。这两条轴线是星盘最重要的参考线。</Text></View>
            </View>
          )}
        </View>
      )}

      {userInfo.sign && (
        <View className="fortune-section">
          <View className="fortune-header">
            <Text className="fortune-header__title">今日星盘重点</Text>
            <View className="fortune-header__actions">
              <Text className="fortune-header__period">{fortunePeriod}</Text>
            </View>
          </View>
          {isLoading ? (
            <View className="loading-horoscope">
              <Text className="loading-text">正在生成专业运势...</Text>
            </View>
          ) : todayHoroscope && (
            <>
              <View className="astro-focus-card">
                <View className="astro-focus-card__head">
                  <Text className="astro-focus-card__eyebrow">Transit Focus</Text>
                  <Text className="astro-focus-card__title">{todayHoroscope.astroFocus?.theme || '行运触发主题'}</Text>
                </View>
                <Text className="astro-focus-card__text">
                  {todayHoroscope.astroFocus?.reason || `当前星盘以本命盘为底层，叠加${fortunePeriod}的行运行星位置与相位关系。`}
                </Text>
                <View className="astro-focus-card__advice">
                  <Text className="astro-focus-card__advice-label">建议</Text>
                  <Text className="astro-focus-card__advice-text">{todayHoroscope.astroFocus?.advice || '先观察今天最容易被触发的主题，再决定行动优先级。'}</Text>
                </View>
              </View>

              {todayHoroscope.content && (
                <View className="fortune-detail fortune-detail-card">
                  <View className="fortune-detail-card__head">
                    <View>
                      <Text className="fortune-detail-card__title">五类运势</Text>
                      <Text className="fortune-detail-card__subtitle">切换类别，直接查看对应完整解读</Text>
                    </View>
                    <Text className="fortune-detail-card__period">{fortunePeriod}</Text>
                  </View>

                  <View className="fortune-tabs">
                    {FORTUNE_TABS.map((item) => (
                      <View
                        key={item.key}
                        className={'fortune-tab' + (activeFortuneTab === item.key ? ' fortune-tab--active' : '')}
                        onClick={() => setActiveFortuneTab(item.key)}
                      >
                        <Text className="fortune-tab__icon">{item.icon}</Text>
                        <Text className="fortune-tab__label">{item.label}</Text>
                        <Text className="fortune-tab__score">{todayHoroscope[item.key] || 0}</Text>
                      </View>
                    ))}
                  </View>

                  {(() => {
                    const activeTab = FORTUNE_TABS.find(item => item.key === activeFortuneTab) || FORTUNE_TABS[0]
                    const activeText = extractFortuneText(todayHoroscope.content, activeTab.key)
                    return (
                      <View className="card-section fortune-tab-panel">
                        <View className="card-section__header">
                          <View className="fortune-tab-panel__title-wrap">
                            <Text className="card-title">{getFortuneTitleWithEmoji(activeTab.key, activeTab.title)}</Text>
                            <Text className="fortune-tab-panel__score" style={{ color: activeTab.color }}>{todayHoroscope[activeTab.key] || 0}分</Text>
                          </View>
                          <Image className="card-illustration" src={activeTab.image} mode="aspectFill" />
                        </View>
                        <Text className="fortune-text">{addEmojiToText(activeText, activeTab.key)}</Text>
                        {mercuryRetrogradeInfo && mercuryRetrogradeInfo.isInRetrograde && mercuryRetrogradeInfo.texts?.[activeTab.mrKey] && (
                          <MercuryRetrogradeMiniTag
                            phase={mercuryRetrogradeInfo.phase}
                            phaseName={mercuryRetrogradeInfo.phaseName}
                            mrText={mercuryRetrogradeInfo.texts[activeTab.mrKey]}
                            isRangeMode={mercuryRetrogradeInfo.isRangeMode}
                            retrogradeRanges={mercuryRetrogradeInfo.retrogradeRanges}
                          />
                        )}
                      </View>
                    )
                  })()}
                </View>
              )}
              
              <View className="lucky-info">
                <View className="lucky-item" onClick={() => {
                  if (todayHoroscope.luckyColorReason) {
                    setLuckyReasonTitle('幸运颜色')
                    setLuckyReasonContent(todayHoroscope.luckyColorReason)
                    setShowLuckyReason(true)
                  }
                }}>
                  <Text className="lucky-item__label">幸运颜色</Text>
                  <Text className="lucky-item__value" style={{ opacity: todayHoroscope.luckyColorReason ? 1 : 0.5 }}>
                    {todayHoroscope.luckyColor || '-'}
                  </Text>
                </View>
                <View className="lucky-item" onClick={() => {
                  if (todayHoroscope.luckyNumberReason) {
                    setLuckyReasonTitle('幸运数字')
                    setLuckyReasonContent(todayHoroscope.luckyNumberReason)
                    setShowLuckyReason(true)
                  }
                }}>
                  <Text className="lucky-item__label">幸运数字</Text>
                  <Text className="lucky-item__value" style={{ opacity: todayHoroscope.luckyNumberReason ? 1 : 0.5 }}>
                    {todayHoroscope.luckyNumber || '-'}
                  </Text>
                </View>
                <View className="lucky-item">
                  <Text className="lucky-item__label">速配星座</Text>
                  <Text className="lucky-item__value">{todayHoroscope.luckySign || '-'}</Text>
                </View>
              </View>
            </>
          )}
        </View>
      )}

      {userInfo.sign && (
        <View className="quick-entry" style={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-around', padding: '16px' }}>
          <View className="quick-entry__item" onClick={goToBirthChart}>
            <Text className="quick-entry__icon">🔭</Text>
            <Text className="quick-entry__label">本命星盘</Text>
          </View>
          <View className="quick-entry__item" onClick={goToTarot}>
            <Text className="quick-entry__icon">🃏</Text>
            <Text className="quick-entry__label">塔罗占卜</Text>
          </View>
          <View className="quick-entry__item" onClick={goToEvents}>
            <Text className="quick-entry__icon">🌙</Text>
            <Text className="quick-entry__label">天象事件</Text>
          </View>
          <View className="quick-entry__item" onClick={() => Taro.switchTab({ url: '/pages/signs/index' })}>
            <Text className="quick-entry__icon">⭐</Text>
            <Text className="quick-entry__label">十二星座</Text>
          </View>
        </View>
      )}

      {showProfileForm && (
        <View className="profile-form-overlay" onClick={closeProfileForm}>
          <View className="profile-form-popup" onClick={(e) => e.stopPropagation()}>
            <View className="profile-form-popup__header">
              <Text className="profile-form-popup__title">设置出生信息</Text>
              <View className="profile-form-popup__close" onClick={closeProfileForm}>✕</View>
            </View>
            <Text className="profile-form-popup__desc">填写出生日期即可查看专属星盘和运势</Text>
            <View className="profile-form-popup__field">
              <Text className="profile-form-popup__label">出生日期 *</Text>
              <Picker mode="date" value={userInfo.birthDate || ''} onChange={onBirthDateChange} start="1940-01-01" end="2030-12-31">
                <View className="profile-form-popup__picker">
                  <Text className="profile-form-popup__value">{userInfo.birthDate || '请选择出生日期'}</Text>
                </View>
              </Picker>
            </View>
              <View className="profile-form-popup__field">
                <Text className="profile-form-popup__label">出生时间（可选）</Text>
                <Picker mode="time" value={userInfo.birthTime || ''} onChange={onBirthTimeChange}>
                  <View className="profile-form-popup__picker">
                    <Text className="profile-form-popup__value">{userInfo.birthTime || '请选择出生时间'}</Text>
                  </View>
                </Picker>
              </View>
              <View className="profile-form-popup__field">
                <Text className="profile-form-popup__label">出生地点（可选）</Text>
                <View className="city-selector">
                  <View className="city-selector__tabs">
                    <View className={'city-tab' + (cityInputMode === 'select' ? ' city-tab--active' : '')} onClick={() => switchCityMode('select')}>选择城市</View>
                    <View className={'city-tab' + (cityInputMode === 'input' ? ' city-tab--active' : '')} onClick={() => switchCityMode('input')}>手动输入</View>
                  </View>
                  {cityInputMode === 'select' ? (
                    <View className="city-select-mode">
                      <Picker mode="selector" range={BIRTH_LOCATIONS} onChange={onBirthLocationChange}>
                        <View className="profile-form-popup__picker">
                          <Text className="profile-form-popup__value">{userInfo.birthLocation || '请选择出生地点'}</Text>
                        </View>
                      </Picker>
                    </View>
                  ) : (
                    <View className="city-input-mode">
                      <View className="city-input-wrap">
                        <Input className="city-input" placeholder="输入城市名称" value={cityInputValue} onInput={onCityInput} onConfirm={onCityConfirm} confirmType="done" />
                      </View>
                      {citySuggestions.length > 0 && (
                        <View className="city-suggestions">
                          {citySuggestions.map((city, idx) => (
                            <View key={idx} className="city-suggestion-item" onClick={() => selectCitySuggestion(city)}>
                              <Text className="city-suggestion-text">{city}</Text>
                            </View>
                          ))}
                        </View>
                      )}
                      {cityInputValue && citySuggestions.length === 0 && cityValidated === false && (
                        <View className="city-warning"><Text className="city-warning__text">未找到匹配城市，请检查输入或从列表选择</Text></View>
                      )}
                      {cityValidated === true && (
                        <View className="city-success"><Text className="city-success__text">✓ 城市已确认</Text></View>
                      )}
                    </View>
                  )}
                </View>
              </View>
              <View className="profile-form-popup__save-area">
                <View className={'save-btn' + (formHasData ? ' save-btn--active' : '')} onClick={saveProfileForm}>
                  <Text className="save-btn__text">{formHasData ? '保存信息' : '请先填写出生日期'}</Text>
                </View>
              </View>
            </View>
          </View>
        )}

      {/* 幸运理由弹窗 */}
      {showLuckyReason && (
        <View className="lucky-reason-overlay" onClick={() => setShowLuckyReason(false)}>
          <View className="lucky-reason-modal" onClick={(e) => e.stopPropagation()}>
            <Text className="lucky-reason__title">{luckyReasonTitle}</Text>
            <Text className="lucky-reason__content" style={{ whiteSpace: 'pre-line' }}>
              {luckyReasonContent}
            </Text>
            <View className="lucky-reason__close" onClick={() => setShowLuckyReason(false)}>
              <Text className="lucky-reason__close-text">关闭</Text>
            </View>
          </View>
        </View>
      )}

      {/* 分享用的隐藏Canvas */}
      <View style={{ position: 'absolute', left: -9999, top: -9999, width: 750, height: 1200 }}>
        <Canvas
          type="2d"
          id="shareCanvas"
          ref={_shareCanvasRef}
          style={{ width: 750, height: 1200 }}
        />
      </View>
    </View>
  )
  }
