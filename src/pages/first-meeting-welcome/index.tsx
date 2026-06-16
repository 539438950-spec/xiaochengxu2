import { Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Heart, Sparkles, Star } from 'lucide-react-taro'
import './index.css'

const PROMISES = [
  {
    index: '01',
    title: '记录初见时刻',
    text: '先把第一次进入小程序的这一刻留住，作为欢迎链路和首页联动的起点。',
  },
  {
    index: '02',
    title: '接入出生资料',
    text: '下一步补全生日、时间和地点，后续继续生成本命盘入口和个性化运势。',
  },
  {
    index: '03',
    title: '保留老版功能',
    text: '首页星盘、五类运势、星座、配对和塔罗全部保留，不动底层算法。',
  },
]

const GLANCES = [
  {
    label: '这一步负责什么',
    text: '这里只建立欢迎入口和时间锚点，把你送进后续资料填写链路。',
  },
  {
    label: '哪些不会改变',
    text: '旧版的星体运动、本命盘计算、评分逻辑和文案生成继续沿用。',
  },
]

const TIMELINE = ['记录初见', '补全资料', '联动首页']

export default function FirstMeetingWelcome() {
  const handleStartExplore = () => {
    Taro.redirectTo({
      url: '/pages/birthday-select/index',
    })
  }

  return (
    <View className="first-meeting-page">
      <View className="first-meeting-bg first-meeting-bg--one" />
      <View className="first-meeting-bg first-meeting-bg--two" />
      <View className="first-meeting-bg first-meeting-bg--three" />
      <View className="first-meeting-constellation first-meeting-constellation--one" />
      <View className="first-meeting-constellation first-meeting-constellation--two" />

      <View className="first-meeting-star first-meeting-star--one">
        <Star size={24} color="#be185d" />
      </View>
      <View className="first-meeting-star first-meeting-star--two">
        <Sparkles size={22} color="#be185d" />
      </View>
      <View className="first-meeting-star first-meeting-star--three">
        <Sparkles size={18} color="#f59e0b" />
      </View>

      <View className="first-meeting-shell">
        <View className="first-meeting-stage">
          <View className="first-meeting-stage__orbit first-meeting-stage__orbit--outer" />
          <View className="first-meeting-stage__orbit first-meeting-stage__orbit--inner" />
          <View className="first-meeting-stage__halo" />
          <View className="first-meeting-stage__tag first-meeting-stage__tag--left">
            <Text className="first-meeting-stage__tag-text">初见时刻</Text>
          </View>
          <View className="first-meeting-stage__tag first-meeting-stage__tag--right">
            <Text className="first-meeting-stage__tag-text">本命入口</Text>
          </View>
          <View className="first-meeting-stage__tag first-meeting-stage__tag--bottom">
            <Text className="first-meeting-stage__tag-text">首页联动</Text>
          </View>
          <View className="first-meeting-orb">
            <Heart size={54} color="#ffffff" />
          </View>
        </View>

        <View className="first-meeting-card">
          <Text className="first-meeting-kicker">初见欢迎</Text>
          <Text className="first-meeting-title">先把这次相遇留住，再把资料接进熟悉的首页</Text>
          <Text className="first-meeting-subtitle">
            欢迎页只负责建立初见入口和资料链路，不改变首页布局，不改星盘算法，也不动评分与文案生成。
          </Text>

          <View className="first-meeting-timeline">
            {TIMELINE.map((item, index) => (
              <View key={item} className="first-meeting-timeline__item">
                <View className={`first-meeting-timeline__dot ${index === 0 ? 'is-active' : ''}`} />
                {index < TIMELINE.length - 1 ? <View className="first-meeting-timeline__line" /> : null}
                <Text className="first-meeting-timeline__text">{item}</Text>
              </View>
            ))}
          </View>

          <View className="first-meeting-ribbon">
            <Text className="first-meeting-ribbon__item">欢迎入口重做</Text>
            <Text className="first-meeting-ribbon__item">首页逻辑不动</Text>
            <Text className="first-meeting-ribbon__item">微信端优先落地</Text>
          </View>

          <View className="first-meeting-steps">
            {PROMISES.map((item) => (
              <View key={item.index} className="first-meeting-step">
                <Text className="first-meeting-step__index">{item.index}</Text>
                <View className="first-meeting-step__copy">
                  <Text className="first-meeting-step__title">{item.title}</Text>
                  <Text className="first-meeting-step__text">{item.text}</Text>
                </View>
              </View>
            ))}
          </View>

          <View className="first-meeting-glances">
            {GLANCES.map((item) => (
              <View key={item.label} className="first-meeting-glance">
                <Text className="first-meeting-glance__label">{item.label}</Text>
                <Text className="first-meeting-glance__text">{item.text}</Text>
              </View>
            ))}
          </View>

          <View className="first-meeting-action" onClick={handleStartExplore}>
            <Sparkles size={20} color="#ffffff" />
            <Text className="first-meeting-action__text">继续填写出生资料</Text>
          </View>

          <View className="first-meeting-note">
            <Text className="first-meeting-note__label">落地说明</Text>
            <Text className="first-meeting-note__text">
              先建立欢迎时间锚点，再把资料和首页串起来。这一页不插入额外新流程，只把欢迎体验做得更完整。
            </Text>
          </View>

          <Text className="first-meeting-foot">下一页只继续补全资料，不会改你已经认可的老版首页结构。</Text>
        </View>
      </View>
    </View>
  )
}
