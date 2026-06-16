import { View, Text } from '@tarojs/components'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface PageShellProps {
  title: string
  subtitle?: string
  badge?: string
  actions?: ReactNode
  className?: string
  children?: ReactNode
}

export function PageShell({ title, subtitle, badge, actions, className, children }: PageShellProps) {
  return (
    <View className={cn('page-shell', className)}>
      <View className="page-shell__glow page-shell__glow--one" />
      <View className="page-shell__glow page-shell__glow--two" />

      <View className="page-shell__hero">
        <View className="page-shell__hero-copy">
          {badge ? <Text className="page-shell__badge">{badge}</Text> : null}
          <Text className="page-shell__title">{title}</Text>
          {subtitle ? <Text className="page-shell__subtitle">{subtitle}</Text> : null}
        </View>
        {actions ? <View className="page-shell__actions">{actions}</View> : null}
      </View>

      <View className="page-shell__body">{children}</View>
    </View>
  )
}
