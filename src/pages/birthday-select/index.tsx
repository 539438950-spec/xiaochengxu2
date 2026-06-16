// @ts-nocheck
import { View, Text, Picker } from '@tarojs/components'
import { Cake, Calendar, Clock, MapPin, Sparkles } from 'lucide-react-taro'
import Taro from '@tarojs/taro'
import { useMemo, useState } from 'react'
import { appService } from '@/services/app-service'
import { constants, getSignByDate } from '@/utils/constants'
import { CITY_COORDINATES, withResolvedBirthLocation } from '@/utils/location'
import './index.css'

export default function BirthdaySelect() {
  const [birthDate, setBirthDate] = useState<string>('')
  const [birthTime, setBirthTime] = useState<string>('')
  const [place, setPlace] = useState<string>('')

  const cities = CITY_COORDINATES.map((city) => city.name)
  const selectedSign = useMemo(() => {
    if (!birthDate) return null
    const [, month, day] = birthDate.split('-')
    const signName = getSignByDate(Number(month), Number(day))
    return constants.ZODIAC_SIGNS.find((sign) => sign.name === signName) || null
  }, [birthDate])

  const handleViewFortune = () => {
    if (!birthDate) {
      Taro.showToast({
        title: '请选择出生日期',
        icon: 'none',
      })
      return
    }

    const [, month, day] = birthDate.split('-')
    const sign = getSignByDate(Number(month), Number(day))
    const profile = appService.getUserProfile()
    const nextProfile = withResolvedBirthLocation({
      ...profile,
      birthDate,
      birthLocation: place || profile.birthLocation || '北京',
      sign,
    })

    if (birthTime) {
      nextProfile.birthTime = birthTime
    }

    appService.saveUserProfile(nextProfile)

    Taro.redirectTo({
      url: '/pages/fortune-result/index',
    })
  }

  return (
    <View className="birthday-page">
      <View className="birthday-bg birthday-bg--one" />
      <View className="birthday-bg birthday-bg--two" />
      <View className="birthday-star birthday-star--one" />
      <View className="birthday-star birthday-star--two" />

      <View className="birthday-header">
        <View className="birthday-stage">
          <View className="birthday-stage__orbit birthday-stage__orbit--outer" />
          <View className="birthday-stage__orbit birthday-stage__orbit--inner" />
          <View className="birthday-stage__glow" />
          <View className="birthday-stage__tag birthday-stage__tag--left">
            <Text className="birthday-stage__tag-text">出生资料</Text>
          </View>
          <View className="birthday-stage__tag birthday-stage__tag--right">
            <Text className="birthday-stage__tag-text">本命入口</Text>
          </View>
          <View className="birthday-stage__tag birthday-stage__tag--bottom">
            <Text className="birthday-stage__tag-text">星盘联动</Text>
          </View>
          <View className="birthday-orb">
            <Cake size={44} color="#ffffff" />
          </View>
        </View>

        <Text className="birthday-kicker">第二步 · 出生资料</Text>
        <Text className="birthday-title">把生日给我，星盘入口就能建立起来</Text>
        <Text className="birthday-subtitle">
          这里只采集生成本命盘和个性化运势所需的基础信息，后续仍可在个人中心继续修改。
        </Text>

        <View className="birthday-chips">
          <Text className="birthday-chip">只影响输入资料</Text>
          <Text className="birthday-chip">不改底层算法</Text>
          <Text className="birthday-chip">稍后仍可编辑</Text>
        </View>
      </View>

      <View className="birthday-preview">
        <View className="birthday-preview__copy">
          <Text className="birthday-preview__label">即将生成的个人入口</Text>
          <Text className="birthday-preview__title">
            {selectedSign ? `${selectedSign.cartoon} ${selectedSign.name}` : '等待出生日期'}
          </Text>
          <Text className="birthday-preview__text">
            {birthDate
              ? `${birthDate}${birthTime ? ` · ${birthTime}` : ''}${place ? ` · ${place}` : ''}`
              : '选择生日后，会在这里预览你的星座与资料摘要。'}
          </Text>
        </View>
        <View className="birthday-preview__badge">
          <Text className="birthday-preview__badge-value">{selectedSign?.symbol || '✦'}</Text>
          <Text className="birthday-preview__badge-label">{selectedSign?.elementName || '待生成'}</Text>
        </View>
      </View>

      <View className="birthday-form">
        <View className="birthday-card">
          <View className="birthday-card__head">
            <Calendar size={20} color="#be185d" />
            <Text className="birthday-card__title">出生日期</Text>
          </View>
          <Picker mode="date" value={birthDate || '1998-08-08'} start="1940-01-01" end="2030-12-31" onChange={(e) => setBirthDate(e.detail.value)}>
            <View className="birthday-picker birthday-picker--wide birthday-picker--primary">
              <Text>{birthDate || '选择出生日期'}</Text>
            </View>
          </Picker>
          <Text className="birthday-card__tip">优先建议填写准确生日，星座与本命盘会直接与这一步关联。</Text>
        </View>

        <View className="birthday-card">
          <View className="birthday-card__head">
            <Clock size={20} color="#be185d" />
            <Text className="birthday-card__title">出生时间</Text>
            <Text className="birthday-card__optional">可选</Text>
          </View>
          <View className="birthday-grid birthday-grid--two">
            <Picker mode="time" value={birthTime || '12:00'} onChange={(e) => setBirthTime(e.detail.value)}>
              <View className="birthday-picker"><Text>{birthTime || '选择出生时间'}</Text></View>
            </Picker>
            <View className="birthday-hint"><Text>知道大致时刻就可以先填</Text></View>
          </View>
        </View>

        <View className="birthday-card">
          <View className="birthday-card__head">
            <MapPin size={20} color="#be185d" />
            <Text className="birthday-card__title">出生地点</Text>
            <Text className="birthday-card__optional">可选</Text>
          </View>
          <Picker mode="selector" range={cities} value={Math.max(cities.indexOf(place || '北京'), 0)} onChange={(e) => setPlace(cities[e.detail.value])}>
            <View className="birthday-picker birthday-picker--wide"><Text>{place || '选择出生城市'}</Text></View>
          </Picker>
          <Text className="birthday-card__tip">地点越准确，本命盘宫位与行运落点越稳定。</Text>
        </View>
      </View>

      <View className="birthday-action" onClick={handleViewFortune}>
        <Sparkles size={20} color="#ffffff" />
        <Text className="birthday-action__text">生成初见结果</Text>
      </View>
    </View>
  )
}
