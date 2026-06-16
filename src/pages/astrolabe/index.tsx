/**
 * 我的星盘页面 — 复用 BirthChartWheel 组件
 * 与 birth-chart 页面共享同一套星盘绘制引擎
 */

import { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import { appService } from '@/services/app-service'
import { astrology } from '@/utils/astrology'
import { ZODIAC_SIGNS } from '@/utils/constants'
import Starfield from '@/components/starfield'
import BirthChartWheel from '@/components/birth-chart-wheel'
import { ASPECT_NAMES } from '@/components/birth-chart-wheel/types'
import type { BirthChartData, PlanetData } from '@/components/birth-chart-wheel/types'
import './index.css'

export default function AstrolabePage() {
  const pageInstance = getCurrentInstance().page
  const [hasProfile, setHasProfile] = useState(false)
  const [chart, setChart] = useState<BirthChartData | null>(null)
  const [transits, setTransits] = useState<PlanetData[]>([])

  useEffect(() => {
    const profile = appService.getUserProfile()
    if (profile?.birthDate) {
      setHasProfile(true)
      const birthChart = appService.getUserBirthChart()
      if (birthChart) setChart(birthChart as BirthChartData)
      setTransits(astrology.getAllPlanetPositions(new Date()) as PlanetData[])
    }
  }, [])

  const goToProfile = () => Taro.switchTab({ url: '/pages/profile/index' })

  const ascSign = chart?.ascendant != null
    ? ZODIAC_SIGNS[Math.floor(chart.ascendant / 30)]?.name ?? ''
    : ''

  return (
    <View className="astrolabe-page">
      <Starfield />
      <View className="page-header">
        <Text className="page-header__title">我的星盘</Text>
        <Text className="page-header__subtitle">探索你的宇宙密码</Text>
      </View>

      {!hasProfile ? (
        <View className="no-profile">
          <Text className="no-profile__icon">✦</Text>
          <Text className="no-profile__title">设置你的出生信息</Text>
          <Text className="no-profile__desc">填写出生日期、时间和地点，生成专属星盘</Text>
          <View className="no-profile__btn" onClick={goToProfile}>
            <Text>去设置</Text>
          </View>
        </View>
      ) : (
        <View>
          <View className="wheel-container">
            <BirthChartWheel
              birthChart={chart}
              transits={transits}
              instance={pageInstance}
              canvasId="astroWheel"
            />
          </View>

          <View className="info-sections">
            {ascSign && (
              <View className="card-section">
                <Text className="card-title">上升星座</Text>
                <View className="ascendant-info">
                  <Text className="ascendant-info__value">{ascSign}</Text>
                  <Text className="ascendant-info__desc">
                    上升点代表你的外在形象和给人的第一印象
                  </Text>
                </View>
              </View>
            )}

            {chart?.planets?.length ? (
              <View className="card-section">
                <Text className="card-title">行星位置</Text>
                {chart.planets.map((p: any, i: number) => (
                  <View key={i} className="planet-detail">
                    <View className="planet-detail__header">
                      <Text className="planet-detail__name">{p.planet}</Text>
                      <Text className="planet-detail__position">
                        {p.sign} {p.degree != null ? Math.floor(p.degree) + '°' : ''}
                      </Text>
                    </View>
                    <Text className="planet-detail__house">
                      第{p.house || '?'}宫
                    </Text>
                    {p.retrograde && (
                      <Text className="planet-detail__retro">逆行</Text>
                    )}
                  </View>
                ))}
              </View>
            ) : null}

            {chart?.aspects?.length ? (
              <View className="card-section">
                <Text className="card-title">相位分析</Text>
                {chart.aspects.map((a: any, i: number) => (
                  <View key={i} className="aspect-item">
                    <Text className="aspect-item__planets">
                      {a.planet1} - {a.planet2}
                    </Text>
                    <Text className="aspect-item__type">
                      {ASPECT_NAMES[a.type] || a.type}
                    </Text>
                    <Text className="aspect-item__angle">{a.angle}°</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {transits.length > 0 && (
              <View className="card-section">
                <Text className="card-title">今日行星实时位置</Text>
                {transits.map((p: any, i: number) => (
                  <View key={i} className="current-planet">
                    <Text className="current-planet__name">{p.planet}</Text>
                    <Text className="current-planet__sign">{p.sign}</Text>
                    {p.retrograde && (
                      <Text className="current-planet__retro">逆行</Text>
                    )}
                  </View>
                ))}
              </View>
            )}
          </View>
        </View>
      )}
    </View>
  )
}
