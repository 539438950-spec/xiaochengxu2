/**
 * 星盘绘制函数 — 从 index.tsx 抽离为纯函数
 * Canvas 2D 绘制星盘（星座环、宫位线、行星、推运行星、相位线等）
 */

import { ZODIAC_SIGNS, PLANETS } from '@/utils/constants'
import { formatDateStr } from '../utils/date-utils'

export interface DrawWheelOptions {
  ctx: any
  size: number
  birthChart: any
  todayPlanets: any[]
  avgPlanets: any[] | null
  viewDate: string
  userInfo: any
  fortunePeriod: string
}

// Planet symbol & color lookup
function buildPlanetMaps() {
  const symbolMap: Record<string, string> = {}
  const colorMap: Record<string, string> = {}
  const chartColors: Record<string, string> = {
    '太阳': '#ffaa00', '月亮': '#c4b5fd', '水星': '#7dd3fc',
    '金星': '#f472b6', '火星': '#ef4444', '木星': '#fb923c',
    '土星': '#a8a29e', '天王星': '#2dd4bf', '海王星': '#60a5fa',
    '冥王星': '#c084fc',
  }
  for (let i = 0; i < PLANETS.length; i++) {
    symbolMap[PLANETS[i].name] = PLANETS[i].symbol
    colorMap[PLANETS[i].name] = PLANETS[i].color
  }
  return { symbolMap, colorMap, chartColors }
}

function drawTransitAspects(ctx: any, scale: number, planet: any, birthChart: any, transitR: number, planetR: number, centerX: number, centerY: number, transitColor: string) {
  if (!birthChart || !birthChart.planets) return
  for (const natalP of birthChart.planets) {
    if (natalP.longitude === undefined) continue
    let diff = planet.longitude - natalP.longitude
    if (diff > 180) diff -= 360
    if (diff < -180) diff += 360
    const absDiff = Math.abs(diff)
    let aspectColor = ''
    let aspectW = 0.6 * scale
    if (absDiff <= 8) { aspectColor = 'rgba(56,189,248,0.65)'; aspectW = 1 * scale }
    else if (Math.abs(absDiff - 60) <= 6) { aspectColor = 'rgba(52,211,153,0.6)' }
    else if (Math.abs(absDiff - 90) <= 8) { aspectColor = 'rgba(239,68,68,0.55)'; aspectW = 0.8 * scale }
    else if (Math.abs(absDiff - 120) <= 8) { aspectColor = 'rgba(52,211,153,0.7)'; aspectW = 0.8 * scale }
    else if (Math.abs(absDiff - 180) <= 8) { aspectColor = 'rgba(239,68,68,0.65)'; aspectW = 1 * scale }
    if (aspectColor) {
      const nAngle = (natalP.longitude - 90) * Math.PI / 180
      const nx = centerX + Math.cos(nAngle) * planetR
      const ny = centerY + Math.sin(nAngle) * planetR
      const px = centerX + Math.cos((planet.longitude - 90) * Math.PI / 180) * transitR
      const py = centerY + Math.sin((planet.longitude - 90) * Math.PI / 180) * transitR
      ctx.beginPath()
      ctx.moveTo(px, py)
      ctx.lineTo(nx, ny)
      ctx.strokeStyle = aspectColor
      ctx.lineWidth = aspectW
      ctx.setLineDash && ctx.setLineDash([3 * scale, 3 * scale])
      ctx.stroke()
      ctx.setLineDash && ctx.setLineDash([])
    }
  }
}

export function drawHoroscopeWheel(opts: DrawWheelOptions): void {
  const { ctx, size, birthChart, todayPlanets, avgPlanets, viewDate, userInfo, fortunePeriod } = opts
  const centerX = size / 2
  const centerY = size / 2
  const scale = size / 400
  const outerR = 185 * scale
  const signR = 158 * scale
  const houseR = 128 * scale
  const planetR = 135 * scale
  const centerR = 40 * scale
  const transitR = (planetR + signR) / 2

  const { symbolMap, colorMap, chartColors } = buildPlanetMaps()
  const signs = ZODIAC_SIGNS

  ctx.clearRect(0, 0, size, size)

  // Background
  ctx.fillStyle = '#fdf2f8'
  ctx.beginPath()
  ctx.arc(centerX, centerY, outerR + 5 * scale, 0, Math.PI * 2)
  ctx.fill()

  // ====== 1. Zodiac Ring ======
  for (let i = 0; i < 12; i++) {
    const startAngle = (i * 30 - 90) * Math.PI / 180
    const endAngle = ((i + 1) * 30 - 90) * Math.PI / 180

    ctx.beginPath()
    ctx.arc(centerX, centerY, outerR, startAngle, endAngle)
    ctx.arc(centerX, centerY, signR, endAngle, startAngle, true)
    ctx.closePath()
    ctx.fillStyle = signs[i].elementColor + '40'
    ctx.fill()

    // Sector divider
    ctx.beginPath()
    ctx.moveTo(centerX + Math.cos(startAngle) * signR, centerY + Math.sin(startAngle) * signR)
    ctx.lineTo(centerX + Math.cos(startAngle) * outerR, centerY + Math.sin(startAngle) * outerR)
    ctx.strokeStyle = 'rgba(236,72,153,0.6)'
    ctx.lineWidth = 0.8 * scale
    ctx.stroke()

    // Sign symbol
    const midAngle = ((i * 30 + 15) - 90) * Math.PI / 180
    const symbolR = (outerR + signR) / 2
    ctx.fillStyle = signs[i].elementColor + 'ee'
    ctx.font = (18 * scale) + 'px serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(signs[i].symbol, centerX + Math.cos(midAngle) * symbolR, centerY + Math.sin(midAngle) * symbolR)

    // Degree ticks
    for (let d = 0; d < 30; d += 5) {
      const tickAngle = ((i * 30 + d) - 90) * Math.PI / 180
      const tickLen = (d % 10 === 0) ? 7 * scale : 3 * scale
      ctx.beginPath()
      ctx.moveTo(centerX + Math.cos(tickAngle) * outerR, centerY + Math.sin(tickAngle) * outerR)
      ctx.lineTo(centerX + Math.cos(tickAngle) * (outerR - tickLen), centerY + Math.sin(tickAngle) * (outerR - tickLen))
      ctx.strokeStyle = (d % 10 === 0) ? 'rgba(236,72,153,0.55)' : 'rgba(236,72,153,0.28)'
      ctx.lineWidth = (d % 10 === 0) ? 1 * scale : 0.5 * scale
      ctx.stroke()
    }
  }

  // Circle outlines
  ctx.beginPath()
  ctx.arc(centerX, centerY, outerR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(236,72,153,0.45)'
  ctx.lineWidth = 1.2 * scale
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(centerX, centerY, signR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(236,72,153,0.28)'
  ctx.lineWidth = 0.8 * scale
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(centerX, centerY, houseR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(236,72,153,0.2)'
  ctx.lineWidth = 0.6 * scale
  ctx.stroke()

  // ====== 2. House Lines ======
  if (birthChart && birthChart.houses) {
    for (let i = 0; i < 12; i++) {
      const houseAngle = birthChart.houses[i] - 90
      const rad = houseAngle * Math.PI / 180
      ctx.beginPath()
      ctx.moveTo(centerX + Math.cos(rad) * centerR, centerY + Math.sin(rad) * centerR)
      ctx.lineTo(centerX + Math.cos(rad) * signR, centerY + Math.sin(rad) * signR)
      ctx.strokeStyle = (i === 0) ? 'rgba(236,72,153,0.9)' : 'rgba(236,72,153,0.3)'
      ctx.lineWidth = (i === 0) ? 1.4 * scale : 0.7 * scale
      ctx.stroke()

      // House number
      const numAngle = (houseAngle + 15) * Math.PI / 180
      const numR = (centerR + houseR) / 2
      ctx.fillStyle = 'rgba(236,72,153,0.45)'
      ctx.font = (8 * scale) + 'px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(String(i + 1), centerX + Math.cos(numAngle) * numR, centerY + Math.sin(numAngle) * numR)
    }
  }

  // ====== 3. ASC/DSC & MC/IC Lines ======
  if (birthChart) {
    if (birthChart.ascendant !== undefined) {
      const ascRad = (birthChart.ascendant - 90) * Math.PI / 180
      ctx.beginPath()
      ctx.moveTo(centerX + Math.cos(ascRad) * outerR, centerY + Math.sin(ascRad) * outerR)
      ctx.lineTo(centerX - Math.cos(ascRad) * outerR, centerY - Math.sin(ascRad) * outerR)
      ctx.strokeStyle = 'rgba(236,72,153,1)'
      ctx.lineWidth = 1.2 * scale
      ctx.stroke()
      const ascLabelR = outerR + 14 * scale
      ctx.fillStyle = '#ec4899'
      ctx.font = 'bold ' + (10 * scale) + 'px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('ASC', centerX + Math.cos(ascRad) * ascLabelR, centerY + Math.sin(ascRad) * ascLabelR)
      ctx.fillText('DSC', centerX - Math.cos(ascRad) * ascLabelR, centerY - Math.sin(ascRad) * ascLabelR)
    }
    if (birthChart.midheaven !== undefined) {
      const mcRad = (birthChart.midheaven - 90) * Math.PI / 180
      ctx.beginPath()
      ctx.moveTo(centerX + Math.cos(mcRad) * outerR, centerY + Math.sin(mcRad) * outerR)
      ctx.lineTo(centerX - Math.cos(mcRad) * outerR, centerY - Math.sin(mcRad) * outerR)
      ctx.strokeStyle = 'rgba(56,189,248,0.7)'
      ctx.lineWidth = 1 * scale
      ctx.setLineDash && ctx.setLineDash([4 * scale, 4 * scale])
      ctx.stroke()
      ctx.setLineDash && ctx.setLineDash([])
      const mcLabelR = outerR + 14 * scale
      ctx.fillStyle = '#38bdf8'
      ctx.font = 'bold ' + (9 * scale) + 'px sans-serif'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText('MC', centerX + Math.cos(mcRad) * mcLabelR, centerY + Math.sin(mcRad) * mcLabelR)
      ctx.fillText('IC', centerX - Math.cos(mcRad) * mcLabelR, centerY - Math.sin(mcRad) * mcLabelR)
    }
  }

  // ====== 4. Aspect Lines ======
  if (birthChart && birthChart.aspects && birthChart.planets) {
    for (const aspect of birthChart.aspects) {
      const p1Obj = birthChart.planets.find((p: any) => p.planet === aspect.planet1)
      const p2Obj = birthChart.planets.find((p: any) => p.planet === aspect.planet2)
      if (p1Obj && p2Obj && p1Obj.longitude !== undefined && p2Obj.longitude !== undefined) {
        const a1 = (p1Obj.longitude - 90) * Math.PI / 180
        const a2 = (p2Obj.longitude - 90) * Math.PI / 180
        ctx.beginPath()
        ctx.moveTo(centerX + Math.cos(a1) * planetR, centerY + Math.sin(a1) * planetR)
        ctx.lineTo(centerX + Math.cos(a2) * planetR, centerY + Math.sin(a2) * planetR)
        let lineColor = 'rgba(56,189,248,0.8)'
        let lineW = 0.8 * scale
        if (aspect.type === 'trine') { lineColor = 'rgba(52,211,153,0.7)'; lineW = 1 * scale }
        else if (aspect.type === 'sextile') { lineColor = 'rgba(52,211,153,0.55)'; lineW = 0.7 * scale }
        else if (aspect.type === 'square') { lineColor = 'rgba(239,68,68,0.55)'; lineW = 1 * scale }
        else if (aspect.type === 'opposition') { lineColor = 'rgba(239,68,68,0.65)'; lineW = 1 * scale }
        ctx.strokeStyle = lineColor
        ctx.lineWidth = lineW
        ctx.stroke()
      }
    }
  }

  // ====== 5. Natal Planets ======
  if (birthChart && birthChart.planets) {
    for (const planet of birthChart.planets) {
      if (planet.longitude !== undefined) {
        const angle = (planet.longitude - 90) * Math.PI / 180
        const color = chartColors[planet.planet] || colorMap[planet.planet] || '#ffffff'
        const symbol = symbolMap[planet.planet] || (planet.planet || '').charAt(0)
        const px = centerX + Math.cos(angle) * planetR
        const py = centerY + Math.sin(angle) * planetR
        ctx.beginPath()
        ctx.arc(px, py, 2.5 * scale, 0, Math.PI * 2)
        ctx.fillStyle = color
        ctx.fill()
        const labelR = planetR + 10 * scale
        ctx.fillStyle = color
        ctx.font = (14 * scale) + 'px serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(symbol, centerX + Math.cos(angle) * labelR, centerY + Math.sin(angle) * labelR)
      }
    }
  }

  // ====== 6. Transit Planets ======
  const todayStr = formatDateStr(new Date())

  if (avgPlanets && avgPlanets.length > 0) {
    let topLabel = fortunePeriod === '本周运势' ? '本周行运均值' : '本月行运均值'
    ctx.fillStyle = 'rgba(236,72,153,0.9)'
    ctx.font = 'bold ' + (11 * scale) + 'px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(topLabel, centerX, centerY - outerR - 10 * scale)
    ctx.beginPath()
    ctx.arc(centerX, centerY, transitR, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(236,72,153,0.3)'
    ctx.lineWidth = 0.5 * scale
    ctx.stroke()
    for (const planet of avgPlanets) {
      if (planet.longitude !== undefined) {
        const angle = (planet.longitude - 90) * Math.PI / 180
        const px = centerX + Math.cos(angle) * transitR
        const py = centerY + Math.sin(angle) * transitR
        const symbol = symbolMap[planet.planet] || (planet.planet || '').charAt(0)
        ctx.beginPath()
        ctx.arc(px, py, 2.5 * scale, 0, Math.PI * 2)
        ctx.fillStyle = 'rgba(236,72,153,1)'
        ctx.fill()
        const labelR = transitR + 10 * scale
        ctx.fillStyle = 'rgba(236,72,153,0.92)'
        ctx.font = (11 * scale) + 'px serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(symbol, centerX + Math.cos(angle) * labelR, centerY + Math.sin(angle) * labelR)
        drawTransitAspects(ctx, scale, planet, birthChart, transitR, planetR, centerX, centerY, 'rgba(236,72,153')
      }
    }
  } else if (todayPlanets && viewDate) {
    const isToday = viewDate === todayStr
    const transitColor = isToday ? 'rgba(56, 189, 248' : 'rgba(244, 114, 182'
    const topLabel = isToday ? '今日行运' : '行运推演: ' + viewDate
    ctx.fillStyle = transitColor + ', 0.85)'
    ctx.font = 'bold ' + (11 * scale) + 'px sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(topLabel, centerX, centerY - outerR - 10 * scale)
    ctx.beginPath()
    ctx.arc(centerX, centerY, transitR, 0, Math.PI * 2)
    ctx.strokeStyle = transitColor + ', 0.15)'
    ctx.lineWidth = 0.5 * scale
    ctx.stroke()
    for (const planet of todayPlanets) {
      if (planet.longitude !== undefined) {
        const angle = (planet.longitude - 90) * Math.PI / 180
        const px = centerX + Math.cos(angle) * transitR
        const py = centerY + Math.sin(angle) * transitR
        const symbol = symbolMap[planet.planet] || (planet.planet || '').charAt(0)
        ctx.beginPath()
        ctx.arc(px, py, 2.5 * scale, 0, Math.PI * 2)
        ctx.fillStyle = transitColor + ', 0.9)'
        ctx.fill()
        const labelR = transitR + 10 * scale
        ctx.fillStyle = transitColor + ', 0.8)'
        ctx.font = (11 * scale) + 'px serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(symbol, centerX + Math.cos(angle) * labelR, centerY + Math.sin(angle) * labelR)
        drawTransitAspects(ctx, scale, planet, birthChart, transitR, planetR, centerX, centerY, transitColor)
      }
    }
  }

  // ====== 7. Center: zodiac symbol ======
  if (userInfo && userInfo.sign) {
    const signObj = ZODIAC_SIGNS.find((s: any) => s.name === userInfo.sign)
    ctx.font = (30 * scale) + 'px serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#3b1a3e'
    ctx.fillText(signObj ? signObj.symbol : '', centerX, centerY - 10 * scale)
    ctx.font = (11 * scale) + 'px sans-serif'
    ctx.fillStyle = 'rgba(45, 16, 64, 0.85)'
    ctx.fillText(userInfo.sign || '', centerX, centerY + 12 * scale)
    if (!viewDate) {
      ctx.font = (10 * scale) + 'px sans-serif'
      ctx.fillStyle = 'rgba(236,72,153,1)'
      ctx.fillText('本命盘', centerX, centerY + 24 * scale)
    }
  }
}
