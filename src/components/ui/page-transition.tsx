/**
 * 页面过渡动画组件
 * 包裹页面内容，提供入场淡入+上移动效
 */

import { View } from '@tarojs/components'
import { useState, useEffect } from 'react'

interface PageTransitionProps {
  children: any
  delay?: number
  duration?: number
}

export function PageTransition({ children, delay = 50, duration = 300 }: PageTransitionProps) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), delay)
    return () => clearTimeout(timer)
  }, [delay])

  return (
    <View
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0)' : 'translateY(20px)',
        transition: `all ${duration}ms ease-out`,
      }}
    >
      {children}
    </View>
  )
}
