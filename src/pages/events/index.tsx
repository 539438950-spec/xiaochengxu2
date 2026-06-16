/* eslint-disable no-restricted-syntax */
import { useState, useEffect } from 'react'
import { View, Text } from '@tarojs/components'
import { astrology } from '@/utils/astrology'
import Starfield from '@/components/starfield'
import './index.css'

export default function Events() {
  const [events, setEvents] = useState<any[]>([])
  const [retrogradePlanets, setRetrogradePlanets] = useState<any[]>([])
  const [planetPositions, setPlanetPositions] = useState<any[]>([])

  useEffect(() => {
    loadData()
  }, [])

  const loadData = () => {
    const today = new Date()
    const celestialEvents = astrology.generateCelestialEvents(today)
    setEvents(celestialEvents)

    const allPositions = astrology.getAllPlanetPositions(today)
    const retro = allPositions.filter((p: any) => p.isRetrograde)
    setRetrogradePlanets(retro)
    setPlanetPositions(allPositions)
  }

  return (
    <View className="events-page">
      <Starfield />
      <View className="page-header">
        <Text className="page-header__title">天象事件</Text>
        <Text className="page-header__subtitle">追踪天体运行，把握宇宙节奏</Text>
      </View>

      <View className="intro-card">
        <Text className="intro-card__title">什么是天象事件？</Text>
        <Text className="intro-card__text">天象事件是指天体运行中发生的特殊现象，如日食、月食、行星逆行、行星会合等。这些现象在占星学中被认为会对人类的情感、决策和生活节奏产生深远影响。了解天象变化，有助于我们更好地顺应宇宙能量，趋吉避凶。</Text>
      </View>

      <View className="events-list">
        {events.map((event, idx) => (
          <View key={idx} className="event-card">
            <View className="event-card__header">
              <Text className="event-card__icon">{event.icon}</Text>
              <View className="event-card__info">
                <Text className="event-card__name">{event.name}</Text>
                <Text className="event-card__date">{event.startDate} - {event.endDate}</Text>
              </View>
              <View className="event-card__intensity">
                <Text className="event-card__intensity-text">影响度 {event.intensity}/10</Text>
              </View>
            </View>
            <Text className="event-card__desc">{event.description}</Text>
            {event.affectedSigns && event.affectedSigns.length > 0 && (
              <View className="event-card__affected">
                <Text className="event-card__affected-label">受影响星座：</Text>
                {event.affectedSigns.map((sign: string, si: number) => (
                  <Text key={si} className="event-card__affected-tag">{sign}</Text>
                ))}
              </View>
            )}
            {event.impact && event.impact.length > 0 && (
              <View className="event-card__impact">
                {event.impact.map((tag: string, ti: number) => (
                  <Text key={ti} className="impact-tag">{tag}</Text>
                ))}
              </View>
            )}
          </View>
        ))}
      </View>

      <View className="card-section">
        <Text className="card-title">行星逆行日历</Text>
        {retrogradePlanets.length > 0 ? (
          retrogradePlanets.map((planet, idx) => (
            <View key={idx} className="retrograde-item">
              <Text className="retrograde-item__icon">🔄</Text>
              <View className="retrograde-item__info">
                <Text className="retrograde-item__name">{planet.planet} 逆行中</Text>
                <Text className="retrograde-item__sign">位于 {planet.sign} {planet.signDegree}°</Text>
              </View>
            </View>
          ))
        ) : (
          <View className="empty-state">
            <Text className="empty-state__text">当前无行星逆行</Text>
          </View>
        )}
      </View>

      <View className="card-section">
        <Text className="card-title">今日行星位置</Text>
        <View className="planet-today-grid">
          {planetPositions.map((planet, idx) => (
            <View key={idx} className="planet-today-item">
              <Text className="planet-today-item__name">{planet.planet}</Text>
              <Text className="planet-today-item__sign">{planet.sign}</Text>
              <Text className="planet-today-item__degree">{planet.signDegree}°</Text>
              {planet.isRetrograde && <Text className="planet-today-item__retro">逆</Text>}
            </View>
          ))}
        </View>
      </View>

      <View className="guide-section">
        <Text className="guide-section__title">如何利用天象信息？</Text>
        <View className="guide-item">
          <Text className="guide-item__icon">📅</Text>
          <View className="guide-item__content">
            <Text className="guide-item__title">规划重要事项</Text>
            <Text className="guide-item__desc">水星逆行期间避免签约、购买电子产品；新月适合开始新计划</Text>
          </View>
        </View>
        <View className="guide-item">
          <Text className="guide-item__icon">💡</Text>
          <View className="guide-item__content">
            <Text className="guide-item__title">调整生活节奏</Text>
            <Text className="guide-item__desc">满月适合释放和总结；土星影响期适合审视长期目标</Text>
          </View>
        </View>
        <View className="guide-item">
          <Text className="guide-item__icon">❤️</Text>
          <View className="guide-item__content">
            <Text className="guide-item__title">理解情感波动</Text>
            <Text className="guide-item__desc">金星逆行期反思感情；月食期注意情绪管理</Text>
          </View>
        </View>
      </View>
    </View>
  )
}
