import { View, Text } from '@tarojs/components'
import { useState, useEffect } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameDay, isBefore, isAfter, subMonths, addMonths, isSameMonth } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import Taro from '@tarojs/taro'
import { cache } from '@/utils/cache'
import './index.css'

interface FortuneCalendarProps {
  sign: string
  selectedDate: Date
  onSelectDate: (date: Date) => void
  currentMonth: Date
  onMonthChange: (date: Date) => void
}

interface DayFortune {
  score: number
}

const WEEKDAYS = ['日', '一', '二', '三', '四', '五', '六']

function getScoreColor(score: number): string {
  if (score >= 80) return '#22c55e'
  if (score >= 60) return '#eab308'
  return '#ef4444'
}

export default function FortuneCalendar({
  sign,
  selectedDate,
  onSelectDate,
  currentMonth,
  onMonthChange,
}: FortuneCalendarProps) {
  const [dayFortunes, setDayFortunes] = useState<Record<string, DayFortune>>({})
  const [loading, setLoading] = useState(false)

  // 加载当月运势缓存数据
  useEffect(() => {
    loadMonthFortunes()
  }, [currentMonth, sign])

  const loadMonthFortunes = async () => {
    if (!sign) return
    setLoading(true)
    try {
      const monthStart = startOfMonth(currentMonth)
      const monthEnd = endOfMonth(currentMonth)
      const days = eachDayOfInterval({ start: monthStart, end: monthEnd })
      const fortunes: Record<string, DayFortune> = {}

      for (const day of days) {
        const dateStr = format(day, 'yyyy-MM-dd')
        const cacheKey = `hz_v13_horoscope_${sign}_${dateStr}_daily`
        try {
          const cached = cache.get(cacheKey)
          if (cached && cached.scores) {
            fortunes[dateStr] = { score: cached.scores.overall || cached.scores.comprehensive || 0 }
          }
        } catch {
          // cache miss, skip
        }
      }
      setDayFortunes(fortunes)
    } finally {
      setLoading(false)
    }
  }

  const monthStart = startOfMonth(currentMonth)
  const monthEnd = endOfMonth(currentMonth)
  const allDays = eachDayOfInterval({ start: monthStart, end: monthEnd })
  const startDayOfWeek = getDay(monthStart) // 0=Sun

  const prevMonth = () => onMonthChange(subMonths(currentMonth, 1))
  const nextMonth = () => {
    const next = addMonths(currentMonth, 1)
    // 不允许超过当前月份
    if (!isAfter(next, new Date())) {
      onMonthChange(next)
    }
  }

  return (
    <View className='fortune-calendar'>
      {/* 月份导航 */}
      <View className='cal-nav-bar'>
        <View className='cal-nav-btn' onClick={prevMonth}>‹</View>
        <Text className='cal-month-title'>
          {format(currentMonth, 'yyyy年M月', { locale: zhCN })}
        </Text>
        <View className='cal-nav-btn' onClick={nextMonth}>›</View>
      </View>

      {/* 星期标题 */}
      <View className='cal-weekdays'>
        {WEEKDAYS.map(w => (
          <View key={w} className='cal-weekday'>{w}</View>
        ))}
      </View>

      {/* 日期网格 */}
      <View className='cal-days-grid'>
        {/* 前置空白 */}
        {Array.from({ length: startDayOfWeek }, (_, i) => (
          <View key={`pad-${i}`} className='cal-day-cell empty' />
        ))}

        {/* 每天格子 */}
        {allDays.map(day => {
          const dateStr = format(day, 'yyyy-MM-dd')
          const today = isToday(day)
          const selected = isSameDay(day, selectedDate)
          const isFuture = isAfter(day, new Date())
          const fortune = dayFortunes[dateStr]
          const isPast = isBefore(day, new Date()) && !today

          let cellClass = 'cal-day-cell'
          if (today) cellClass += ' today'
          if (selected && !today) cellClass += ' selected'
          if (isFuture) cellClass += ' future'

          return (
            <View
              key={dateStr}
              className={cellClass}
              onClick={() => {
                if (!isFuture) onSelectDate(day)
              }}
            >
              <Text className='cal-day-num'>{format(day, 'd')}</Text>
              {!isFuture && fortune && (
                <View className='cal-day-dot' style={{ background: getScoreColor(fortune.score) }} />
              )}
            </View>
          )
        })}
      </View>

      {/* 图例 */}
      <View className='cal-legend'>
        <View className='cal-legend-item'>
          <View className='cal-legend-dot' style={{ background: '#22c55e' }} />
          <Text className='cal-legend-text'>≥80</Text>
        </View>
        <View className='cal-legend-item'>
          <View className='cal-legend-dot' style={{ background: '#eab308' }} />
          <Text className='cal-legend-text'>60-79</Text>
        </View>
        <View className='cal-legend-item'>
          <View className='cal-legend-dot' style={{ background: '#ef4444' }} />
          <Text className='cal-legend-text'>&lt;60</Text>
        </View>
        <View className='cal-legend-item'>
          <View className='cal-legend-dot' style={{ background: '#d1d5db' }} />
          <Text className='cal-legend-text'>未生成</Text>
        </View>
      </View>
    </View>
  )
}
