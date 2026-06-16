export type BirthLocationCoordinate = {
  name: string
  latitude: number
  longitude: number
}

export const CITY_COORDINATES: BirthLocationCoordinate[] = [
  { name: '北京', latitude: 39.9042, longitude: 116.4074 },
  { name: '上海', latitude: 31.2304, longitude: 121.4737 },
  { name: '广州', latitude: 23.1291, longitude: 113.2644 },
  { name: '深圳', latitude: 22.5431, longitude: 114.0579 },
  { name: '杭州', latitude: 30.2741, longitude: 120.1551 },
  { name: '成都', latitude: 30.5728, longitude: 104.0668 },
  { name: '武汉', latitude: 30.5928, longitude: 114.3055 },
  { name: '西安', latitude: 34.3416, longitude: 108.9398 },
  { name: '南京', latitude: 32.0603, longitude: 118.7969 },
  { name: '重庆', latitude: 29.563, longitude: 106.5516 },
  { name: '天津', latitude: 39.3434, longitude: 117.3616 },
  { name: '苏州', latitude: 31.2989, longitude: 120.5853 },
  { name: '长沙', latitude: 28.2282, longitude: 112.9388 },
  { name: '郑州', latitude: 34.7466, longitude: 113.6254 },
  { name: '青岛', latitude: 36.0671, longitude: 120.3826 },
  { name: '沈阳', latitude: 41.8057, longitude: 123.4315 },
  { name: '宁波', latitude: 29.8683, longitude: 121.544 },
  { name: '昆明', latitude: 24.8801, longitude: 102.8329 },
  { name: '厦门', latitude: 24.4798, longitude: 118.0894 },
  { name: '福州', latitude: 26.0745, longitude: 119.2965 },
  { name: '合肥', latitude: 31.8206, longitude: 117.2272 },
  { name: '济南', latitude: 36.6512, longitude: 117.1201 },
  { name: '哈尔滨', latitude: 45.8038, longitude: 126.5349 },
  { name: '长春', latitude: 43.8171, longitude: 125.3235 },
  { name: '大连', latitude: 38.914, longitude: 121.6147 },
  { name: '贵阳', latitude: 26.647, longitude: 106.6302 },
  { name: '南宁', latitude: 22.817, longitude: 108.3669 },
  { name: '海口', latitude: 20.044, longitude: 110.1999 },
  { name: '三亚', latitude: 18.2528, longitude: 109.5119 },
  { name: '石家庄', latitude: 38.0428, longitude: 114.5149 },
  { name: '太原', latitude: 37.8706, longitude: 112.5489 },
  { name: '兰州', latitude: 36.0611, longitude: 103.8343 },
  { name: '乌鲁木齐', latitude: 43.8256, longitude: 87.6168 },
  { name: '拉萨', latitude: 29.652, longitude: 91.1721 },
  { name: '呼和浩特', latitude: 40.8426, longitude: 111.7492 },
  { name: '银川', latitude: 38.4872, longitude: 106.2309 },
  { name: '西宁', latitude: 36.6171, longitude: 101.7782 },
  { name: '南昌', latitude: 28.682, longitude: 115.8579 },
  { name: '温州', latitude: 27.9938, longitude: 120.6994 },
  { name: '无锡', latitude: 31.4912, longitude: 120.3119 },
  { name: '佛山', latitude: 23.0215, longitude: 113.1214 },
  { name: '珠海', latitude: 22.2711, longitude: 113.5767 },
  { name: '常州', latitude: 31.8112, longitude: 119.9741 },
  { name: '徐州', latitude: 34.2044, longitude: 117.2858 },
  { name: '烟台', latitude: 37.4638, longitude: 121.4479 },
  { name: '洛阳', latitude: 34.6197, longitude: 112.454 },
  { name: '绍兴', latitude: 30.0303, longitude: 120.5802 },
  { name: '嘉兴', latitude: 30.7461, longitude: 120.7555 },
  { name: '泉州', latitude: 24.8741, longitude: 118.6757 },
]

export function resolveBirthLocation(location?: string): BirthLocationCoordinate | null {
  const keyword = (location || '').trim()
  if (!keyword) return null

  return CITY_COORDINATES.find((item) => keyword.includes(item.name) || item.name.includes(keyword)) || null
}

export function withResolvedBirthLocation<T extends { birthLocation?: string; latitude?: number; longitude?: number }>(profile: T): T {
  const resolved = resolveBirthLocation(profile.birthLocation)
  if (!resolved) return profile

  return {
    ...profile,
    birthLocation: profile.birthLocation || resolved.name,
    latitude: resolved.latitude,
    longitude: resolved.longitude,
  }
}
