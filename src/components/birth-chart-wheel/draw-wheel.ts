/**
 * 星盘轮绘制引擎 — 纯函数，不依赖 React/Taro
 *
 * 调用方式:
 *   drawWheel(ctx, size, { birthChart, transitPlanets, config })
 */

import { ZODIAC_SIGNS, PLANETS } from '@/utils/constants'
import type {
  BirthChartData, PlanetData, WheelConfig,
} from './types'
import { PLANET_DRAW_COLORS, DEFAULT_CONFIG } from './types'

// ─── 坐标换算 ───────────────────────────────────────────────

/** 黄道经度 → Canvas 弧度（0°=3点钟方向旋转到12点钟方向=上方） */
function degToRad(deg: number): number {
  return (deg - 90) * Math.PI / 180
}

/** 弧度 → Canvas 直角坐标 x */
function rx(cx: number, radius: number, deg: number): number {
  return cx + Math.cos(degToRad(deg)) * radius
}

/** 弧度 → Canvas 直角坐标 y */
function ry(cy: number, radius: number, deg: number): number {
  return cy + Math.sin(degToRad(deg)) * radius
}

// ─── 绘制图层 ───────────────────────────────────────────────

function drawBackground(ctx: CanvasRenderingContext2D, cx: number, cy: number, outerR: number): void {
  ctx.fillStyle = '#fdf2f8'
  ctx.beginPath()
  ctx.arc(cx, cy, outerR + 6, 0, Math.PI * 2)
  ctx.fill()
}

function drawZodiacSegments(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  outerR: number, innerR: number, scale: number,
): void {
  for (let i = 0; i < 12; i++) {
    const startAngle = (i * 30 - 90) * Math.PI / 180
    const endAngle = ((i + 1) * 30 - 90) * Math.PI / 180

    // 扇形填充
    ctx.beginPath()
    ctx.arc(cx, cy, outerR, startAngle, endAngle)
    ctx.arc(cx, cy, innerR, endAngle, startAngle, true)
    ctx.closePath()
    ctx.fillStyle = `${ZODIAC_SIGNS[i].elementColor}40`
    ctx.fill()

    // 分区线
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(startAngle) * innerR, cy + Math.sin(startAngle) * innerR)
    ctx.lineTo(cx + Math.cos(startAngle) * outerR, cy + Math.sin(startAngle) * outerR)
    ctx.strokeStyle = 'rgba(236,72,153,0.45)'
    ctx.lineWidth = 0.8 * scale
    ctx.stroke()

    // 星座符号
    const midAngle = ((i + 0.5) * 30 - 90) * Math.PI / 180
    const symbolR = (outerR + innerR) / 2
    ctx.font = `${18 * scale}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = `${ZODIAC_SIGNS[i].elementColor}ee`
    ctx.fillText(
      ZODIAC_SIGNS[i].symbol,
      cx + Math.cos(midAngle) * symbolR,
      cy + Math.sin(midAngle) * symbolR,
    )

    // 旧版刻度：每 5 度一格，每 10 度加重。
    for (let d = 0; d < 30; d += 5) {
      const tickAngle = ((i * 30 + d) - 90) * Math.PI / 180
      const tickLen = d % 10 === 0 ? 7 * scale : 3 * scale
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(tickAngle) * outerR, cy + Math.sin(tickAngle) * outerR)
      ctx.lineTo(cx + Math.cos(tickAngle) * (outerR - tickLen), cy + Math.sin(tickAngle) * (outerR - tickLen))
      ctx.strokeStyle = d % 10 === 0 ? 'rgba(236,72,153,0.55)' : 'rgba(236,72,153,0.28)'
      ctx.lineWidth = d % 10 === 0 ? 1 * scale : 0.5 * scale
      ctx.stroke()
    }
  }
}

function drawHouseLines(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  outerR: number, houseR: number, houses: number[], scale: number,
): void {
  for (let i = 0; i < 12; i++) {
    const rad = degToRad(houses[i])
    // 宫位射线
    ctx.beginPath()
    ctx.moveTo(cx, cy)
    ctx.lineTo(cx + Math.cos(rad) * outerR, cy + Math.sin(rad) * outerR)
    ctx.strokeStyle = 'rgba(180, 100, 140, 0.32)'
    ctx.lineWidth = 2 * scale
    ctx.stroke()

    // 宫位编号
    const lx = cx + Math.cos(rad) * (houseR + 12 * scale)
    const ly = cy + Math.sin(rad) * (houseR + 12 * scale)
    ctx.save()
    ctx.translate(lx, ly)
    ctx.rotate(rad + Math.PI / 2)
    ctx.font = `${10 * scale}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = 'rgba(90, 30, 60, 0.65)'
    ctx.fillText(String(i + 1), 0, 0)
    ctx.restore()
  }
}

function drawRings(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  outerR: number, signR: number, houseR: number, planetR: number, scale: number,
): void {
  ctx.beginPath()
  ctx.arc(cx, cy, outerR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(236,72,153,0.45)'
  ctx.lineWidth = 1.2 * scale
  ctx.stroke()

  // 星座边界圆
  ctx.beginPath()
  ctx.arc(cx, cy, signR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(236,72,153,0.35)'
  ctx.lineWidth = 1 * scale
  ctx.stroke()

  ctx.beginPath()
  ctx.arc(cx, cy, houseR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(236,72,153,0.22)'
  ctx.lineWidth = 0.8 * scale
  ctx.stroke()

  // 行星轨道虚线圆
  ctx.beginPath()
  ctx.arc(cx, cy, planetR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(120, 60, 100, 0.22)'
  ctx.lineWidth = 1 * scale
  ctx.setLineDash([4 * scale, 4 * scale])
  ctx.stroke()
  ctx.setLineDash([])
}

function drawAxisLines(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  outerR: number, birthChart: BirthChartData, scale: number,
): void {
  if (birthChart.ascendant !== undefined) {
    const ascRad = degToRad(birthChart.ascendant)
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(ascRad) * outerR, cy + Math.sin(ascRad) * outerR)
    ctx.lineTo(cx - Math.cos(ascRad) * outerR, cy - Math.sin(ascRad) * outerR)
    ctx.strokeStyle = 'rgba(236,72,153,1)'
    ctx.lineWidth = 1.2 * scale
    ctx.stroke()

    const labelR = outerR + 14 * scale
    ctx.fillStyle = '#ec4899'
    ctx.font = `bold ${10 * scale}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ASC', cx + Math.cos(ascRad) * labelR, cy + Math.sin(ascRad) * labelR)
    ctx.fillText('DSC', cx - Math.cos(ascRad) * labelR, cy - Math.sin(ascRad) * labelR)
  }

  if (birthChart.midheaven !== undefined) {
    const mcRad = degToRad(birthChart.midheaven)
    ctx.beginPath()
    ctx.moveTo(cx + Math.cos(mcRad) * outerR, cy + Math.sin(mcRad) * outerR)
    ctx.lineTo(cx - Math.cos(mcRad) * outerR, cy - Math.sin(mcRad) * outerR)
    ctx.strokeStyle = 'rgba(56,189,248,0.7)'
    ctx.lineWidth = 1 * scale
    ctx.setLineDash([4 * scale, 4 * scale])
    ctx.stroke()
    ctx.setLineDash([])

    const labelR = outerR + 14 * scale
    ctx.fillStyle = '#38bdf8'
    ctx.font = `bold ${9 * scale}px sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('MC', cx + Math.cos(mcRad) * labelR, cy + Math.sin(mcRad) * labelR)
    ctx.fillText('IC', cx - Math.cos(mcRad) * labelR, cy - Math.sin(mcRad) * labelR)
  }
}

function getAspectLineStyle(type: string): { color: string; width: number } {
  if (type === 'trine') return { color: 'rgba(52,211,153,0.7)', width: 1 }
  if (type === 'sextile') return { color: 'rgba(52,211,153,0.55)', width: 0.7 }
  if (type === 'square') return { color: 'rgba(239,68,68,0.55)', width: 1 }
  if (type === 'opposition') return { color: 'rgba(239,68,68,0.65)', width: 1 }
  return { color: 'rgba(56,189,248,0.8)', width: 0.8 }
}

function drawNatalAspectLines(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  birthChart: BirthChartData, planetR: number, scale: number,
): void {
  if (!birthChart.aspects?.length || !birthChart.planets?.length) return

  for (const aspect of birthChart.aspects) {
    const p1 = birthChart.planets.find(p => p.planet === aspect.planet1)
    const p2 = birthChart.planets.find(p => p.planet === aspect.planet2)
    if (!p1 || !p2 || p1.longitude === undefined || p2.longitude === undefined) continue

    const style = getAspectLineStyle(aspect.type)
    ctx.beginPath()
    ctx.moveTo(rx(cx, planetR, p1.longitude), ry(cy, planetR, p1.longitude))
    ctx.lineTo(rx(cx, planetR, p2.longitude), ry(cy, planetR, p2.longitude))
    ctx.strokeStyle = style.color
    ctx.lineWidth = style.width * scale
    ctx.stroke()
  }
}

function drawPlanets(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  planets: PlanetData[], planetR: number, scale: number,
  planetSymbolMap: Record<string, string>,
): void {
  for (const p of planets) {
    const x = rx(cx, planetR, p.longitude)
    const y = ry(cy, planetR, p.longitude)
    const color = PLANET_DRAW_COLORS[p.planet] || '#888'

    ctx.beginPath()
    ctx.arc(x, y, 2.5 * scale, 0, Math.PI * 2)
    ctx.fillStyle = color
    ctx.fill()

    // 行星符号
    const labelR = planetR + 10 * scale
    ctx.font = `${14 * scale}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = color
    ctx.fillText(planetSymbolMap[p.planet] || p.planet[0], rx(cx, labelR, p.longitude), ry(cy, labelR, p.longitude))
  }
}

function getTransitAspectColor(transitLon: number, natalLon: number): { color: string; width: number } | null {
  let diff = transitLon - natalLon
  if (diff > 180) diff -= 360
  if (diff < -180) diff += 360
  const absDiff = Math.abs(diff)
  if (absDiff <= 8) return { color: 'rgba(56,189,248,0.7)', width: 1 }
  if (Math.abs(absDiff - 60) <= 6) return { color: 'rgba(52,211,153,0.6)', width: 0.6 }
  if (Math.abs(absDiff - 90) <= 8) return { color: 'rgba(239,68,68,0.55)', width: 0.8 }
  if (Math.abs(absDiff - 120) <= 8) return { color: 'rgba(52,211,153,0.7)', width: 0.8 }
  if (Math.abs(absDiff - 180) <= 8) return { color: 'rgba(239,68,68,0.65)', width: 1 }
  return null
}

function drawTransitPlanets(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  transits: PlanetData[], birthChart: BirthChartData | null, transitR: number,
  planetR: number, scale: number, planetSymbolMap: Record<string, string>,
): void {
  ctx.beginPath()
  ctx.arc(cx, cy, transitR, 0, Math.PI * 2)
  ctx.strokeStyle = 'rgba(56,189,248,0.22)'
  ctx.lineWidth = 0.6 * scale
  ctx.stroke()

  for (const p of transits) {
    const x = rx(cx, transitR, p.longitude)
    const y = ry(cy, transitR, p.longitude)
    ctx.beginPath()
    ctx.arc(x, y, 2.5 * scale, 0, Math.PI * 2)
    ctx.fillStyle = '#22d3ee'
    ctx.fill()

    const labelR = transitR + 10 * scale
    ctx.fillStyle = 'rgba(14,116,144,0.9)'
    ctx.font = `${11 * scale}px serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(planetSymbolMap[p.planet] || p.planet[0], rx(cx, labelR, p.longitude), ry(cy, labelR, p.longitude))

    if (!birthChart?.planets?.length) continue

    for (const natalP of birthChart.planets) {
      if (natalP.longitude === undefined) continue
      const aspect = getTransitAspectColor(p.longitude, natalP.longitude)
      if (!aspect) continue

      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(rx(cx, planetR, natalP.longitude), ry(cy, planetR, natalP.longitude))
      ctx.strokeStyle = aspect.color
      ctx.lineWidth = aspect.width * scale
      ctx.setLineDash([3 * scale, 3 * scale])
      ctx.stroke()
      ctx.setLineDash([])
    }
  }
}

function drawCenterSign(
  ctx: CanvasRenderingContext2D, cx: number, cy: number,
  signName: string | null, scale: number,
): void {
  if (!signName) return

  const signObj = ZODIAC_SIGNS.find(s => s.name === signName)
  ctx.font = `${30 * scale}px serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#3b1a3e'
  ctx.fillText(signObj?.symbol ?? '', cx, cy - 10 * scale)

  ctx.font = `${11 * scale}px sans-serif`
  ctx.fillStyle = 'rgba(45, 16, 64, 0.82)'
  ctx.fillText(signName, cx, cy + 12 * scale)
}

// ─── 对外接口 ───────────────────────────────────────────────

export interface DrawWheelParams {
  birthChart: BirthChartData | null
  /** 行运行星（即 gregorian-transit planets），可选 */
  transitPlanets?: PlanetData[]
  config?: Partial<WheelConfig>
}

/**
 * 主绘制入口
 * @param ctx   Canvas 2D 上下文（已应用 dpr scale）
 * @param size  CSS 像素尺寸（正方形）
 */
export function drawWheel(
  ctx: CanvasRenderingContext2D,
  size: number,
  params: DrawWheelParams,
): void {
  const { birthChart, transitPlanets, config: partialConfig } = params
  const cfg: WheelConfig = { ...DEFAULT_CONFIG, ...partialConfig }

  // 坐标参数
  const cx = size / 2
  const cy = size / 2
  const scale = size / 400
  const outerR  = 185 * scale
  const signR   = 158 * scale
  const houseR  = 128 * scale
  const planetR = 135 * scale
  const transitR = (planetR + signR) / 2

  // 行星符号映射
  const symbolMap: Record<string, string> = {}
  const planetList = PLANETS as { name: string; symbol: string; color: string }[]
  for (const p of planetList) {
    symbolMap[p.name] = p.symbol
  }

  // 清空画布
  ctx.clearRect(0, 0, size, size)

  // Layer 1: 背景
  drawBackground(ctx, cx, cy, outerR)

  // Layer 2: 12 星座扇区
  drawZodiacSegments(ctx, cx, cy, outerR, signR, scale)

  // Layer 3: 宫位线（若有本命盘数据）
  if (cfg.showHouses && birthChart?.houses?.length === 12) {
    drawHouseLines(ctx, cx, cy, outerR, houseR, birthChart.houses, scale)
  }

  // Layer 4: 圆环边框
  drawRings(ctx, cx, cy, outerR, signR, houseR, planetR, scale)

  // Layer 4.1: ASC/MC 轴线
  if (birthChart) {
    drawAxisLines(ctx, cx, cy, outerR, birthChart, scale)
  }

  // Layer 4.2: 本命相位线
  if (birthChart) {
    drawNatalAspectLines(ctx, cx, cy, birthChart, planetR, scale)
  }

  // Layer 5: 本命行星
  if (birthChart?.planets) {
    drawPlanets(ctx, cx, cy, birthChart.planets, planetR, scale, symbolMap)
  }

  // Layer 6: 行运行星
  if (cfg.showTransits && transitPlanets?.length) {
    drawTransitPlanets(ctx, cx, cy, transitPlanets, birthChart, transitR, planetR, scale, symbolMap)
  }

  // Layer 7: 圆心主星座
  drawCenterSign(ctx, cx, cy, cfg.centerSign, scale)
}
