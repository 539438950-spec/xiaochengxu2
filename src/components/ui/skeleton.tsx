/**
 * 骨架屏组件 — 用于加载状态展示
 */

import { View } from '@tarojs/components'
import './skeleton.css'

interface SkeletonProps {
  className?: string
  rounded?: boolean
  animate?: boolean
}

export function Skeleton({ className = '', rounded = true, animate = true }: SkeletonProps) {
  return (
    <View
      className={`skeleton ${animate ? 'skeleton--animate' : ''} ${rounded ? 'skeleton--rounded' : ''} ${className}`}
    />
  )
}

/** 运势页骨架屏 */
export function HoroscopeSkeleton() {
  return (
    <View className="horoscope-skeleton">
      {/* 星盘骨架 */}
      <Skeleton className="horoscope-skeleton__chart" rounded />
      {/* 日期栏骨架 */}
      <Skeleton className="horoscope-skeleton__date" rounded />
      {/* 快捷按钮骨架 */}
      <View className="horoscope-skeleton__tabs">
        {[1, 2, 3, 4, 5].map(i => (
          <Skeleton key={i} className="horoscope-skeleton__tab" rounded />
        ))}
      </View>
      {/* 分数条骨架 */}
      <View className="horoscope-skeleton__scores">
        {[1, 2, 3, 4, 5].map(i => (
          <View key={i} className="horoscope-skeleton__score-row">
            <Skeleton className="horoscope-skeleton__score-icon" />
            <Skeleton className="horoscope-skeleton__score-bar" rounded={false} />
            <Skeleton className="horoscope-skeleton__score-num" />
          </View>
        ))}
      </View>
      {/* 文案骨架 */}
      {[1, 2].map(i => (
        <View key={i} className="horoscope-skeleton__text-group">
          <Skeleton className="horoscope-skeleton__text-title" />
          <Skeleton className="horoscope-skeleton__text-body" />
        </View>
      ))}
    </View>
  )
}
