/**
 * 星盘轮 Canvas 组件
 *
 * 职责: 仅负责 Canvas 初始化与绘制调用，不包含数据获取逻辑。
 *
 * Props:
 *   - birthChart  本命盘数据（null 时绘制空白轮）
 *   - transits    行运行星（可选）
 *   - centerSign  圆心显示的星座名
 *   - instance    页面实例（必须由页面组件通过 getCurrentInstance() 传入）
 *   - className   自定义类名
 *
 * 注意: 微信小程序 Canvas 同层渲染要求 createSelectorQuery 必须绑定到正确的页面实例。
 *       在自定义组件中，必须通过 .in(pageInstance) 绑定，否则查询不到节点，
 *       Canvas 会退化为原生层级，导致"显示但不跟随滚动"的问题。
 */

import { useRef, useEffect, useCallback } from 'react'
import { Canvas } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { drawWheel } from './draw-wheel'
import type { BirthChartData, PlanetData } from './types'
import './index.css'

export interface BirthChartWheelProps {
  birthChart: BirthChartData | null
  transits?: PlanetData[]
  centerSign?: string | null
  instance?: any          // 页面实例，由页面通过 getCurrentInstance() 传入
  canvasId?: string
  className?: string
}

export default function BirthChartWheel({
  birthChart,
  transits,
  centerSign,
  instance,
  canvasId = 'birthChartWheel',
  className = '',
}: BirthChartWheelProps) {
  const canvasRef = useRef<any>(null)
  // 缓存上一次参数，避免重复绘制
  const lastDrawRef = useRef('')

  const doDraw = useCallback(() => {
    if (!canvasRef.current) return

    // 关键：createSelectorQuery 必须绑定到页面实例，否则在自定义组件中查询不到节点
    const query = instance
      ? Taro.createSelectorQuery().in(instance)
      : Taro.createSelectorQuery()

    query.select(`#${canvasId}`)
      .fields({ node: true, size: true })
      .exec((res) => {
        const canvas = res?.[0]?.node
        if (!canvas) {
          // 调试：如果找不到 canvas 节点，延迟重试
          setTimeout(() => {
            const retryQuery = instance
              ? Taro.createSelectorQuery().in(instance)
              : Taro.createSelectorQuery()
            retryQuery.select(`#${canvasId}`)
              .fields({ node: true, size: true })
              .exec((res2) => {
                const c2 = res2?.[0]?.node
                if (c2) doDrawWithCanvas(c2, res2)
              })
          }, 200)
          return
        }
        doDrawWithCanvas(canvas, res)
      })

    function doDrawWithCanvas(canvas: any, res: any) {
      const ctx = canvas.getContext('2d')
      const dpr = Taro.getSystemInfoSync().pixelRatio || 2
      const cssW = res[0].width || 320
      const cssH = res[0].height || 320
      const size = Math.min(cssW, cssH)

      // 避免相同参数重复绘制
      const fingerprint = JSON.stringify({ size, birthChart, transits, centerSign })
      if (fingerprint === lastDrawRef.current) return
      lastDrawRef.current = fingerprint

      canvas.width = size * dpr
      canvas.height = size * dpr
      ctx.scale(dpr, dpr)

      drawWheel(ctx, size, {
        birthChart,
        transitPlanets: transits,
        config: { centerSign: centerSign ?? null },
      })
    }
  }, [birthChart, transits, centerSign, canvasId, instance])

  useEffect(() => {
    // 延迟确保 Canvas DOM 就绪
    const timer = setTimeout(doDraw, 100)
    return () => clearTimeout(timer)
  }, [doDraw])

  return (
    <Canvas
      type="2d"
      id={canvasId}
      ref={canvasRef}
      className={`birth-chart-wheel-canvas ${className}`.trim()}
    />
  )
}
