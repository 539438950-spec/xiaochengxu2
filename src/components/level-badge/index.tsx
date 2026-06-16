import { View, Text } from '@tarojs/components'
import { useLevelStore, LEVELS } from '@/stores/level-store'
import './index.css'

const XP_TASKS = [
  { icon: '🌙', label: '每日签到', xp: '+10 XP', key: 'checkin' },
  { icon: '🃏', label: '塔罗灵感', xp: '+20 XP', key: 'tarot' },
  { icon: '↗', label: '分享运势', xp: '+15 XP', key: 'share' },
  { icon: '💕', label: '查看配对', xp: '+10 XP', key: 'compat' },
]

export default function LevelBadge() {
  const { currentLevel, xp, xpProgress, xpToNext, nextLevel, totalDaysActive } = useLevelStore()

  return (
    <View className='level-badge-card'>
      {/* 等级徽章 */}
      <View className='level-badge-icon-wrap'>
        <View className='level-badge-icon'>{currentLevel.icon}</View>
      </View>
      <View className='level-badge-name'>{currentLevel.name}</View>
      <View className='level-badge-sub'>
        Lv.{currentLevel.level} · 已探索 {totalDaysActive} 天
      </View>

      {/* 经验条 */}
      {nextLevel && (
        <View className='level-xp-bar-wrap'>
          <View className='level-xp-bar-label'>
            <Text>经验值 {xp} / {nextLevel.xpRequired}</Text>
            <Text>Lv.{nextLevel.level}</Text>
          </View>
          <View className='level-xp-bar'>
            <View className='level-xp-fill' style={{ width: `${Math.min(xpProgress, 100)}%` }} />
          </View>
        </View>
      )}

      {/* 升级任务 */}
      <View className='level-tasks'>
        {XP_TASKS.map((t) => (
          <View key={t.key} className='level-task-item'>
            <Text className='level-task-icon'>{t.icon}</Text>
            <Text className='level-task-label'>{t.label}</Text>
            <Text className='level-task-xp'>{t.xp}</Text>
          </View>
        ))}
      </View>

      {/* 成长路径 */}
      <View className='level-path'>
        {LEVELS.map((lvl) => {
          const isActive = lvl.level <= currentLevel.level
          const isCurrent = lvl.level === currentLevel.level
          return (
            <View
              key={lvl.level}
              className={`level-path-node ${isActive ? 'active' : ''} ${isCurrent ? 'current' : ''}`}
            >
              <Text className='level-path-node-icon'>{lvl.icon}</Text>
              <Text className='level-path-node-label'>Lv.{lvl.level}</Text>
              <Text className='level-path-node-name'>{lvl.name}</Text>
            </View>
          )
        })}
      </View>
    </View>
  )
}
