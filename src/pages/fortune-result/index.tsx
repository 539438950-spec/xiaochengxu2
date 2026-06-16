// @ts-nocheck
import { View, Text } from '@tarojs/components'
import { Compass, Heart, MessageSquareHeart, Sparkles, Star } from 'lucide-react-taro'
import Taro from '@tarojs/taro'
import { appService } from '@/services/app-service'
import './index.css'

export default function FortuneResult() {
  const goNext = () => {
    Taro.redirectTo({
      url: '/pages/final-enter/index',
    })
  }

  const firstVisitTime = appService.getFirstVisitTime ? appService.getFirstVisitTime() : null
  const formattedTime = firstVisitTime
    ? new Date(firstVisitTime).toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    : '2026.05.20 · 14:30'

  return (
    <View className="fortune-result-page">
      <View className="fortune-result-header">
        <View className="fortune-result-orb">
          <Sparkles size={34} color="#ffffff" />
        </View>
        <Text className="fortune-result-kicker">初见惊喜</Text>
        <Text className="fortune-result-title">你的初见运势已生成</Text>
        <Text className="fortune-result-subtitle">{formattedTime}</Text>
      </View>

      <View className="fortune-score-card">
        <View className="fortune-score-ring">
          <Text className="fortune-score-ring__value">99</Text>
          <Text className="fortune-score-ring__label">分</Text>
        </View>
        <Text className="fortune-score-card__title">超有缘分呀</Text>
        <Text className="fortune-score-card__text">缘分天注定，幸福靠经营。</Text>
      </View>

      <View className="fortune-tip-list">
        <View className="fortune-tip-card">
          <View className="fortune-tip-card__icon">
            <Heart size={20} color="#be185d" />
          </View>
          <View className="fortune-tip-card__copy">
            <Text className="fortune-tip-card__title">今天你的桃花很旺</Text>
            <Text className="fortune-tip-card__text">适合主动表达，也适合把关系推进一步。</Text>
          </View>
        </View>

        <View className="fortune-tip-card">
          <View className="fortune-tip-card__icon fortune-tip-card__icon--gold">
            <Star size={20} color="#b45309" />
          </View>
          <View className="fortune-tip-card__copy">
            <Text className="fortune-tip-card__title">幸运色：樱花粉</Text>
            <Text className="fortune-tip-card__text">保持柔和但明确的表达，会更容易被理解。</Text>
          </View>
        </View>

        <View className="fortune-tip-card">
          <View className="fortune-tip-card__icon fortune-tip-card__icon--blue">
            <Compass size={20} color="#2563eb" />
          </View>
          <View className="fortune-tip-card__copy">
            <Text className="fortune-tip-card__title">幸运数字：7</Text>
            <Text className="fortune-tip-card__text">适合整理计划，把直觉落到具体行动里。</Text>
          </View>
        </View>
      </View>

      <View className="fortune-quote-card">
        <MessageSquareHeart size={24} color="#be185d" />
        <Text className="fortune-quote-card__text">很高兴遇见你。未来的日子，请多多指教。</Text>
      </View>

      <View className="fortune-result-action" onClick={goNext}>
        <Text className="fortune-result-action__text">继续进入首页</Text>
      </View>
    </View>
  )
}
