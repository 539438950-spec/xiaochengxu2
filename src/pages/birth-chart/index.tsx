/**
 * 本命星盘页面
 *
 * 数据流:
 *   appService.getUserProfile()         →  用户出生信息
 *   appService.getUserBirthChart()      →  本命盘（缓存/实时生成）
 *   astrology.getAllPlanetPositions()   →  选定日期的行运行星
 *
 * 职责: 数据获取、日期导航、布局排版
 * 绘制: 委托给 BirthChartWheel 组件
 */

import { View, Text, Picker } from '@tarojs/components'
import { useDidShow, getCurrentInstance } from '@tarojs/taro'
import { useState, useEffect, useMemo } from 'react'
import { appService } from '@/services/app-service'
import { ZODIAC_SIGNS } from '@/utils/constants'
import * as astrology from '@/utils/astrology'
import BirthChartWheel from '@/components/birth-chart-wheel'
import type { BirthChartData, PlanetData } from '@/components/birth-chart-wheel/types'
import './index.css'

// ─── 工具函数 ───────────────────────────────────────────────

function fmtDate(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

function displayDate(date: Date): string {
  return `${date.getMonth() + 1}月${date.getDate()}日`
}

// ─── 页面组件 ───────────────────────────────────────────────

export default function BirthChartPage() {
  const pageInstance = getCurrentInstance().page
  const [profile, setProfile] = useState(() => appService.getUserProfile())
  const [birthChart, setBirthChart] = useState<BirthChartData | null>(null)
  const [transitPlanets, setTransitPlanets] = useState<PlanetData[]>([])
  const [viewDate, setViewDate] = useState<string>(fmtDate(new Date()))
  const [aspects, setAspects] = useState<any[]>([])

  /** 同步用户 profile */
  const refreshProfile = () => {
    const p = appService.getUserProfile()
    setProfile(p)
    if (p?.birthDate) {
      const chart = appService.getUserBirthChart()
      if (chart) {
        setBirthChart(chart as BirthChartData)
        setAspects(chart.aspects ?? [])
      } else {
        setBirthChart(null)
        setAspects([])
      }
    }
  }

  /** 切换观测日期时更新行运行星 */
  const refreshTransits = (dateStr: string) => {
    const d = new Date(dateStr.replace(/-/g, '/'))
    const positions = astrology.getAllPlanetPositions(d) as PlanetData[]
    setTransitPlanets(positions)
  }

  // 初次加载
  useEffect(() => { refreshProfile() }, [])
  useDidShow(() => { refreshProfile() })

  // 日期变更 → 刷新行运行星
  useEffect(() => {
    if (viewDate) refreshTransits(viewDate)
  }, [viewDate])

  // ── 日期导航 handlers ──

  const onPickerChange = (e: any) => setViewDate(e.detail.value)

  const goPrevDay = () => {
    const d = new Date(viewDate.replace(/-/g, '/'))
    d.setDate(d.getDate() - 1)
    setViewDate(fmtDate(d))
  }

  const goNextDay = () => {
    const d = new Date(viewDate.replace(/-/g, '/'))
    d.setDate(d.getDate() + 1)
    setViewDate(fmtDate(d))
  }

  // ── 派生数据 ──

  const hasProfile = !!profile?.birthDate
  const signObj = profile?.sign ? ZODIAC_SIGNS.find(s => s.name === profile.sign) : null

  const planetList = useMemo(() => {
    if (!birthChart?.planets) return []
    return birthChart.planets.map((p: any) => ({
      ...p,
      signName: p.sign || p.signName || '',
      symbol: p.symbol || p.planet?.[0] || '',
      houseNum: p.house || p.houseNum || 1,
    }))
  }, [birthChart])

  const aspectList = useMemo(() => {
    return aspects.map((a: any) => {
      const typeNameMap: Record<string, string> = {
        conjunction: '合相', sextile: '六合', square: '刑克',
        trine: '三合', opposition: '对冲',
      }
      return {
        ...a,
        typeName: typeNameMap[a.type] || a.type,
      }
    })
  }, [aspects])

  // 上升星座
  const ascSign = useMemo(() => {
    if (birthChart?.ascendant == null) return ''
    const idx = Math.floor(birthChart.ascendant / 30)
    return ZODIAC_SIGNS[idx]?.name ?? ''
  }, [birthChart])

  // ── 渲染 ──

  return (
    <View className="birth-chart-page">
      {/* 标题 */}
      <View className="birth-chart-header">
        <Text className="birth-chart-title">本命星盘</Text>
        {signObj && (
          <Text className="birth-chart-subtitle">
            {signObj.symbol} {profile.sign}
          </Text>
        )}
      </View>

      {!hasProfile ? (
        /* 无出生信息引导 */
        <View className="empty-hint">
          <Text className="empty-hint__icon">✦</Text>
          <Text className="empty-hint__text">请先设置出生信息</Text>
          <Text className="empty-hint__sub">在"我的"页面填写出生日期、时间和地点即可生成专属星盘</Text>
        </View>
      ) : (
        <>
          {/* 星盘 Canvas */}
          <View className="wheel-section">
            <BirthChartWheel
              birthChart={birthChart}
              transits={transitPlanets}
              centerSign={profile.sign}
              instance={pageInstance}
              canvasId="birthChartWheel"
            />
          </View>

          {/* 日期导航 */}
          <View className="date-bar">
            <View className="date-nav-btn" onClick={goPrevDay}>◀</View>
            <Picker
              mode="date"
              value={viewDate}
              onChange={onPickerChange}
              start="1940-01-01"
              end="2100-12-31"
            >
              <View className="date-display">
                <Text className="date-display__text">{displayDate(new Date(viewDate.replace(/-/g, '/')))}</Text>
                <Text className="date-display__hint">点击切换观测日期</Text>
              </View>
            </Picker>
            <View className="date-nav-btn" onClick={goNextDay}>▶</View>
          </View>

          {/* 上升星座 */}
          {ascSign && (
            <View className="info-card">
              <Text className="info-card__title">上升星座</Text>
              <View className="asc-display">
                <Text className="asc-display__sign">{ascSign}</Text>
                <Text className="asc-display__desc">上升点代表你的外在形象和给人的第一印象</Text>
              </View>
            </View>
          )}

          {/* 行星位置 */}
          {planetList.length > 0 && (
            <View className="info-card">
              <Text className="info-card__title">行星位置</Text>
              {planetList.map((p: any, i: number) => (
                <View key={i} className="planet-row">
                  <View className="planet-row__left">
                    <Text className="planet-row__name">{p.planet}</Text>
                    <View className="planet-row__meta">
                      <Text className="planet-row__sign">{p.sign || p.signName || ''}</Text>
                      {p.degree != null && (
                        <Text className="planet-row__degree">{Math.floor(p.degree)}°</Text>
                      )}
                    </View>
                  </View>
                  <View className="planet-row__right">
                    {p.house && <Text className="planet-row__house">第{p.house}宫</Text>}
                    {p.retrograde && <Text className="planet-row__retro">R</Text>}
                  </View>
                </View>
              ))}
            </View>
          )}

          {/* 相位分析 */}
          {aspectList.length > 0 && (
            <View className="info-card">
              <Text className="info-card__title">相位分析</Text>
              {aspectList.map((a: any, i: number) => (
                <View key={i} className="aspect-row">
                  <Text className="aspect-row__pair">{a.planet1} - {a.planet2}</Text>
                  <Text className="aspect-row__type">{a.typeName}</Text>
                  <Text className="aspect-row__angle">{a.angle}°</Text>
                </View>
              ))}
            </View>
          )}

          {/* 今日行运行星 */}
          {transitPlanets.length > 0 && (
            <View className="info-card">
              <Text className="info-card__title">今日行星实时位置</Text>
              {transitPlanets.map((p: PlanetData, i: number) => (
                <View key={i} className="transit-row">
                  <Text className="transit-row__name">{p.planet}</Text>
                  <Text className="transit-row__sign">{p.sign}</Text>
                  {p.retrograde && <Text className="transit-row__retro">R</Text>}
                </View>
              ))}
            </View>
          )}
        </>
      )}
    </View>
  )
}
