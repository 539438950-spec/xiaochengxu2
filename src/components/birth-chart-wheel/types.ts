/**
 * 本命盘星盘组件 — 类型定义
 *
 * 数据来源:
 *   astrology.getAllPlanetPositions(date)  →  PlanetData[]
 *   astrology.generateBirthChart(...)      →  BirthChartData
 */

/** 单颗行星/天体位置 */
export interface PlanetData {
  planet: string      // 中文名: '太阳','月亮','水星',...
  longitude: number   // 黄道经度 0-360°
  sign: string        // 所在星座名
  degree: number      // 星座内度数 0-30°
  retrograde: boolean // 是否逆行
  house?: number      // 所落宫位 1-12
}

export type AspectType = 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition'

export interface AspectData {
  planet1: string
  planet2: string
  type: AspectType
  angle: number
  orb: number
}

export interface BirthChartData {
  planets: PlanetData[]
  houses: number[]    // 12宫位起始度数
  ascendant: number
  midheaven: number
  aspects: AspectData[]
}

export interface WheelConfig {
  showHouses: boolean
  showTransits: boolean
  centerSign: string | null
}

export const PLANET_DRAW_COLORS: Record<string, string> = {
  '太阳': '#FFB347', '月亮': '#C4B5FD', '水星': '#7DD3FC',
  '金星': '#F472B6', '火星': '#EF4444', '木星': '#FB923C',
  '土星': '#A8A29E', '天王星': '#2DD4BF', '海王星': '#60A5FA',
  '冥王星': '#C084FC',
}

export const ASPECT_LINE_COLORS: Record<AspectType, string> = {
  conjunction: '#3498db',   sextile:     '#2ecc71',
  square:      '#f43f5e',   trine:       '#3498db',
  opposition:  '#f43f5e',
}

export const ASPECT_NAMES: Record<AspectType, string> = {
  conjunction: '合相', sextile: '六合', square: '刑克',
  trine: '三合', opposition: '对冲',
}

export const DEFAULT_CONFIG: WheelConfig = {
  showHouses: true,
  showTransits: true,
  centerSign: null,
}
