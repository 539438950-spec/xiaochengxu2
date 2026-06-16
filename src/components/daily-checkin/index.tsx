import { View, Text } from '@tarojs/components'
import { useCheckinStore } from '@/stores/checkin-store'
import { useLevelStore } from '@/stores/level-store'
import { format, subDays } from 'date-fns'
import { zhCN } from 'date-fns/locale'
import './index.css'

export default function DailyCheckin({ compact = false }: { compact?: boolean }) {
  const { todayChecked, streak, rewards, checkin, totalCheckins } = useCheckinStore()

  // 本周7天数据
  const today = new Date()
  const weekStart = subDays(today, today.getDay())
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = subDays(weekStart, -i)
    const dateStr = format(d, 'yyyy-MM-dd')
    const dayLabel = format(d, 'EEE', { locale: zhCN })
    const isToday = dateStr === format(today, 'yyyy-MM-dd')
    const isPast = d < today
    return { date: dateStr, dayLabel, isToday, isPast, index: i }
  })

  const handleCheckin = () => {
    if (todayChecked) return
    const success = checkin()
    if (success) {
      // 签到成功后加 XP
      useLevelStore.getState().addXP('checkin')
    }
  }

  if (compact) {
    return (
      <View className='checkin-compact' onClick={handleCheckin}>
        <Text className='checkin-compact-icon'>🌙</Text>
        <View className='checkin-compact-info'>
          <Text className='checkin-compact-title'>
            {todayChecked ? '今日已签到' : '每日签到'}
          </Text>
          <Text className='checkin-compact-streak'>
            已连续 {streak} 天
          </Text>
        </View>
        {!todayChecked && (
          <View className='checkin-compact-btn'>签到</View>
        )}
        {todayChecked && (
          <Text className='checkin-compact-done'>✓</Text>
        )}
      </View>
    )
  }

  return (
    <View className='checkin-card'>
      <View className='checkin-header'>
        <Text className='checkin-title'>🌙 每日签到</Text>
        <Text className='checkin-streak-text'>已连续签到 {streak} 天 · 累计 {totalCheckins} 天</Text>
      </View>

      {/* 本周签到格子 */}
      <View className='checkin-week'>
        {weekDays.map((d) => (
          <View
            key={d.date}
            className={`checkin-day ${d.isToday ? 'today' : ''} ${d.isPast ? 'past' : ''}`}
            onClick={d.isToday && !todayChecked ? handleCheckin : undefined}
          >
            <Text className='checkin-day-label'>{d.dayLabel}</Text>
            <Text className='checkin-day-icon'>
              {d.isToday && todayChecked ? '✓' : d.isToday ? '●' : ''}
            </Text>
          </View>
        ))}
      </View>

      {/* 签到按钮 */}
      {!todayChecked ? (
        <View className='checkin-btn-wrap'>
          <View className='checkin-btn' onClick={handleCheckin}>
            签到 +1
          </View>
        </View>
      ) : (
        <View className='checkin-done-text'>
          今日已完成签到 ✨
        </View>
      )}

      {/* 签到奖励 */}
      {rewards.length > 0 && (
        <View className='checkin-rewards'>
          <Text className='checkin-rewards-title'>🎁 签到奖励</Text>
          <View className='checkin-rewards-list'>
            {rewards.map((r) => (
              <View
                key={r.day}
                className={`checkin-reward-item ${r.unlocked ? 'unlocked' : ''}`}
              >
                <Text className='checkin-reward-icon'>{r.icon}</Text>
                <Text className='checkin-reward-day'>{r.day}天</Text>
              </View>
            ))}
          </View>
          {rewards.some(r => r.unlocked) && (
            <View className='checkin-reward-hint'>
              🎁 连续签到 {rewards.find(r => r.unlocked)?.day} 天已解锁：<Text className='checkin-reward-name'>{rewards.find(r => r.unlocked)?.title}</Text>
            </View>
          )}
        </View>
      )}
    </View>
  )
}
