import { useEffect, useMemo, useState } from 'react'
import { Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Sparkles, Star } from 'lucide-react-taro'
import { appService } from '@/services/app-service'
import './index.css'

const ROUTE_STEPS = [
  {
    index: '01',
    title: '识别欢迎状态',
    hint: '判断你是否已经完成初见引导，避免重复走流程。',
  },
  {
    index: '02',
    title: '保持老版首页',
    hint: '首页排版、星盘逻辑、评分算法和文案生成全部继续沿用。',
  },
  {
    index: '03',
    title: '进入对应页面',
    hint: '首次进入走欢迎页，已完成用户直接回到首页。',
  },
]

const ORBIT_TAGS = ['初见时刻', '本命盘', '首页联动']

export default function LaunchPage() {
  const [hasCompleted, setHasCompleted] = useState<boolean | null>(null)

  useEffect(() => {
    const completed = appService.hasCompletedFirstMeeting()
    setHasCompleted(completed)

    let fallbackTimer: ReturnType<typeof setTimeout> | null = null

    const navigate = () => {
      if (completed) {
        Taro.switchTab({
          url: '/pages/index/index',
          fail: () => {
            fallbackTimer = setTimeout(() => {
              Taro.reLaunch({ url: '/pages/index/index' })
            }, 220)
          },
        })
        return
      }

      Taro.redirectTo({
        url: '/pages/first-meeting-welcome/index',
        fail: () => {
          fallbackTimer = setTimeout(() => {
            Taro.reLaunch({ url: '/pages/first-meeting-welcome/index' })
          }, 220)
        },
      })
    }

    const timer = setTimeout(navigate, completed ? 780 : 960)

    return () => {
      clearTimeout(timer)
      if (fallbackTimer) clearTimeout(fallbackTimer)
    }
  }, [])

  const status = useMemo(() => {
    if (hasCompleted === null) {
      return {
        kicker: '启动校验',
        title: '正在读取欢迎状态',
        subtitle: '先确认你是否已经走完初见流程，再决定跳转入口。',
        foot: '准备检查欢迎记录与首页入口…',
      }
    }

    if (hasCompleted) {
      return {
        kicker: '欢迎已完成',
        title: '保留原首页，直接回到熟悉的入口',
        subtitle: '检测到你已经完成初见流程，本次只做短暂过渡，然后回到首页。',
        foot: '正在返回首页，并继续沿用原有星盘与运势逻辑…',
      }
    }

    return {
      kicker: '初次进入',
      title: '先记录这次相遇，再进入资料与首页联动流程',
      subtitle: '欢迎页只负责建立初见时刻和资料入口，不改首页模块顺序，不动专业算法。',
      foot: '正在进入初见欢迎页，下一步开始填写出生资料…',
    }
  }, [hasCompleted])

  return (
    <View className="launch-page">
      <View className="launch-page__blur launch-page__blur--one" />
      <View className="launch-page__blur launch-page__blur--two" />
      <View className="launch-page__blur launch-page__blur--three" />

      <View className="launch-page__spark launch-page__spark--one">
        <Star size={18} color="#be185d" />
      </View>
      <View className="launch-page__spark launch-page__spark--two">
        <Sparkles size={20} color="#be185d" />
      </View>
      <View className="launch-page__spark launch-page__spark--three">
        <Sparkles size={16} color="#f59e0b" />
      </View>

      <View className="launch-orbit">
        <View className="launch-orbit__ring launch-orbit__ring--outer" />
        <View className="launch-orbit__ring launch-orbit__ring--inner" />
        <View className="launch-orbit__halo" />
        <View className="launch-orbit__pulse" />
        <View className="launch-orbit__core">
          <Sparkles size={34} color="#ffffff" />
        </View>

        <View className="launch-orbit__tag launch-orbit__tag--left">
          <Text className="launch-orbit__tag-text">{ORBIT_TAGS[0]}</Text>
        </View>
        <View className="launch-orbit__tag launch-orbit__tag--right">
          <Text className="launch-orbit__tag-text">{ORBIT_TAGS[1]}</Text>
        </View>
        <View className="launch-orbit__tag launch-orbit__tag--bottom">
          <Text className="launch-orbit__tag-text">{ORBIT_TAGS[2]}</Text>
        </View>
      </View>

      <View className="launch-card">
        <Text className="launch-card__kicker">{status.kicker}</Text>
        <Text className="launch-card__title">{status.title}</Text>
        <Text className="launch-card__subtitle">{status.subtitle}</Text>

        <View className="launch-card__chips">
          <Text className="launch-card__chip">首页排版保留</Text>
          <Text className="launch-card__chip">专业星盘不动</Text>
          <Text className="launch-card__chip">微信端优先落地</Text>
        </View>

        <View className="launch-step-list">
          {ROUTE_STEPS.map((item) => (
            <View key={item.index} className="launch-step">
              <View className="launch-step__index">
                <Text className="launch-step__index-text">{item.index}</Text>
              </View>
              <View className="launch-step__copy">
                <Text className="launch-step__title">{item.title}</Text>
                <Text className="launch-step__hint">{item.hint}</Text>
              </View>
            </View>
          ))}
        </View>

        <View className="launch-progress">
          <View className="launch-progress__dot launch-progress__dot--active" />
          <View className="launch-progress__line" />
          <View className={`launch-progress__dot ${hasCompleted === false ? 'launch-progress__dot--active' : ''}`} />
          <View className="launch-progress__line" />
          <View className={`launch-progress__dot ${hasCompleted === true ? 'launch-progress__dot--active' : ''}`} />
        </View>

        <Text className="launch-card__foot">{status.foot}</Text>
      </View>
    </View>
  )
}
