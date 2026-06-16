// @ts-nocheck
import { View, Text } from '@tarojs/components'
import { Sparkles, Star } from 'lucide-react-taro'
import Taro from '@tarojs/taro'
import { appService } from '@/services/app-service'
import './index.css'

export default function FinalEnter() {
  const handleEnter = () => {
    if (appService.setHasCompletedFirstMeeting) {
      appService.setHasCompletedFirstMeeting()
    }

    Taro.switchTab({
      url: '/pages/index/index',
    })
  }

  return (
    <View className="final-enter-page">
      <View className="final-enter-bg final-enter-bg--one" />
      <View className="final-enter-bg final-enter-bg--two" />
      <View className="final-enter-star final-enter-star--one"><Star size={22} color="#be185d" /></View>
      <View className="final-enter-star final-enter-star--two"><Sparkles size={20} color="#be185d" /></View>

      <View className="final-enter-card" onClick={handleEnter}>
        <View className="final-enter-orb">
          <Sparkles size={34} color="#ffffff" />
        </View>
        <Text className="final-enter-kicker">准备完成</Text>
        <Text className="final-enter-title">开启专属运势之旅</Text>
        <Text className="final-enter-subtitle">进入首页后，你可以切换本命盘、行运盘和叠加盘。</Text>
        <View className="final-enter-action">
          <Text className="final-enter-action__text">点击开启</Text>
        </View>
      </View>
    </View>
  )
}
