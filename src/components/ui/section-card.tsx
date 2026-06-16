import { View, Text } from '@tarojs/components'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface SectionCardProps {
  title?: string
  subtitle?: string
  extra?: ReactNode
  className?: string
  children?: ReactNode
}

export function SectionCard({ title, subtitle, extra, className, children }: SectionCardProps) {
  return (
    <View className={cn('section-card', className)}>
      {(title || subtitle || extra) ? (
        <View className="section-card__header">
          <View className="section-card__copy">
            {title ? <Text className="section-card__title">{title}</Text> : null}
            {subtitle ? <Text className="section-card__subtitle">{subtitle}</Text> : null}
          </View>
          {extra ? <View className="section-card__extra">{extra}</View> : null}
        </View>
      ) : null}
      <View className="section-card__content">{children}</View>
    </View>
  )
}
