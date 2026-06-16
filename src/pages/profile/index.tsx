/* eslint-disable no-restricted-syntax */
import { useEffect, useMemo, useState } from 'react'
import { View, Text, Input, Picker } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Plus, PencilLine, Trash2, Settings2, Sparkles, Shield, UserRound, MoonStar, BellRing, RefreshCw } from 'lucide-react-taro'
import Starfield from '@/components/starfield'
import LevelBadge from '@/components/level-badge'
import DailyCheckin from '@/components/daily-checkin'
import { EmptyState } from '@/components/ui/empty-state'
import { PageShell } from '@/components/ui/page-shell'
import { SectionCard } from '@/components/ui/section-card'
import { useProfileStore } from '@/stores/profile-store'
import { useSettingsStore } from '@/stores/settings-store'
import { constants } from '@/utils/constants'
import { withResolvedBirthLocation } from '@/utils/location'
import './index.css'

type FormState = {
  name: string
  birthDate: string
  birthTime: string
  birthLocation: string
}

const EMPTY_FORM: FormState = {
  name: '',
  birthDate: '',
  birthTime: '',
  birthLocation: '',
}

export default function Profile() {
  const profiles = useProfileStore((state) => state.profiles)
  const currentId = useProfileStore((state) => state.currentId)
  const loadProfiles = useProfileStore((state) => state.loadProfiles)
  const switchProfile = useProfileStore((state) => state.switchProfile)
  const addProfile = useProfileStore((state) => state.addProfile)
  const updateProfile = useProfileStore((state) => state.updateProfile)
  const deleteProfile = useProfileStore((state) => state.deleteProfile)
  const clearAll = useProfileStore((state) => state.clearAll)

  const currentProfile = useMemo(
    () => profiles.find((item) => item.id === currentId),
    [profiles, currentId]
  )

  const dailyPush = useSettingsStore((state) => state.dailyPush)
  const eventReminder = useSettingsStore((state) => state.eventReminder)
  const darkMode = useSettingsStore((state) => state.darkMode)
  const initSettings = useSettingsStore((state) => state.initSettings)
  const toggleDailyPush = useSettingsStore((state) => state.toggleDailyPush)
  const toggleEventReminder = useSettingsStore((state) => state.toggleEventReminder)
  const toggleDarkMode = useSettingsStore((state) => state.toggleDarkMode)

  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState<FormState>(EMPTY_FORM)

  const profileCompletion = useMemo(() => {
    if (!currentProfile) return 0
    const fields = [
      currentProfile.name,
      currentProfile.birthDate,
      currentProfile.birthTime,
      currentProfile.birthLocation,
    ]
    const filled = fields.filter(Boolean).length
    return Math.round((filled / fields.length) * 100)
  }, [currentProfile])

  useEffect(() => {
    loadProfiles()
    initSettings()
  }, [loadProfiles, initSettings])

  const signLabel = useMemo(() => {
    if (!currentProfile?.sign) return '未设置星座'
    return constants.ZODIAC_SIGNS.find((s) => s.name === currentProfile.sign)?.name || currentProfile.sign
  }, [currentProfile?.sign])

  const profileStats = useMemo(() => ([
    { label: '完整度', value: `${profileCompletion}%` },
    { label: '档案数', value: String(profiles.length) },
    { label: '提醒', value: dailyPush ? '已开启' : '未开启' },
  ]), [dailyPush, profileCompletion, profiles.length])

  const openCreate = () => {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setShowForm(true)
  }

  const openEdit = (profile: any) => {
    setEditingId(profile.id)
    setForm({
      name: profile.name || '',
      birthDate: profile.birthDate || '',
      birthTime: profile.birthTime || '',
      birthLocation: profile.birthLocation || '',
    })
    setShowForm(true)
  }

  const saveForm = () => {
    const [year, month, day] = form.birthDate.split('-')
    const sign = form.birthDate ? constants.getSignByDate(Number(month), Number(day)) : ''
    const payload = withResolvedBirthLocation({ ...form, sign })

    if (editingId) {
      updateProfile(editingId, payload)
    } else {
      const profile = addProfile(payload)
      switchProfile(profile.id)
    }

    setShowForm(false)
    setEditingId(null)
    Taro.showToast({ title: '已保存', icon: 'success' })
  }

  const confirmDelete = (profile: any) => {
    Taro.showModal({
      title: '删除资料',
      content: `确定删除「${profile.name || '未命名'}」吗？`,
      success: (res) => {
        if (res.confirm) {
          deleteProfile(profile.id)
          loadProfiles()
        }
      },
    })
  }

  const confirmClear = () => {
    Taro.showModal({
      title: '清空资料',
      content: '这会删除所有本地资料，是否继续？',
      success: (res) => {
        if (res.confirm) {
          clearAll()
          loadProfiles()
          Taro.showToast({ title: '已清空', icon: 'success' })
        }
      },
    })
  }

  const goToHome = () => Taro.switchTab({ url: '/pages/index/index' })
  const goToAbout = () => Taro.showModal({
    title: '关于应用',
    content: '星座运势小程序 v1.0\n当前版本聚焦于日运、配对、塔罗和个人资料管理。',
    showCancel: false,
  })

  return (
    <View className="profile-page">
      <Starfield />
      <PageShell
        badge="个人中心"
        title="资料与偏好"
        subtitle="把资料管理、设置和说明收拢到同一页，避免和首页重复。"
        actions={(
          <View className="profile-hero-action" onClick={goToHome}>
            <Text>返回首页</Text>
          </View>
        )}
      >
        {!currentProfile ? (
          <EmptyState
            icon="🪐"
            title="还没有资料"
            description="先创建一个出生资料，后续的运势、配对和塔罗会更完整。"
            actionText="立即创建"
            onAction={openCreate}
          />
        ) : (
          <>
            <SectionCard
              title="当前资料"
              subtitle={`${currentProfile.name || '未命名'} · ${signLabel}`}
              extra={(
                <View className="profile-add-btn" onClick={openCreate}>
                  <Plus size={16} color="#f8fafc" />
                  <Text>新增</Text>
                </View>
              )}
            >
              <View className="profile-current">
                <View className="profile-avatar">
                  <Text className="profile-avatar__text">{(currentProfile.name || '我').slice(0, 1)}</Text>
                </View>
                <View className="profile-current__body">
                  <Text className="profile-current__name">{currentProfile.name || '未命名'}</Text>
                  <Text className="profile-current__meta">
                    {currentProfile.birthDate || '未填生日'}{currentProfile.birthTime ? ` · ${currentProfile.birthTime}` : ''}
                  </Text>
                  <Text className="profile-current__meta">{currentProfile.birthLocation || '未填出生地'}</Text>
                  <View className="profile-current__chips">
                    <Text className="profile-current__chip profile-current__chip--solid">{signLabel}</Text>
                    {currentProfile.birthTime ? <Text className="profile-current__chip">{currentProfile.birthTime}</Text> : null}
                    {currentProfile.birthLocation ? <Text className="profile-current__chip">{currentProfile.birthLocation}</Text> : null}
                  </View>
                </View>
              </View>

              <View className="profile-stat-row">
                {profileStats.map((item) => (
                  <View key={item.label} className="profile-stat-card">
                    <Text className="profile-stat-card__value">{item.value}</Text>
                    <Text className="profile-stat-card__label">{item.label}</Text>
                  </View>
                ))}
              </View>

              <View className="profile-quick-grid">
                <View className="profile-quick-card">
                  <Text className="profile-quick-card__label">星座</Text>
                  <Text className="profile-quick-card__value">{signLabel}</Text>
                </View>
                <View className="profile-quick-card">
                  <Text className="profile-quick-card__label">生日</Text>
                  <Text className="profile-quick-card__value">{currentProfile.birthDate || '未填写'}</Text>
                </View>
                <View className="profile-quick-card">
                  <Text className="profile-quick-card__label">城市</Text>
                  <Text className="profile-quick-card__value">{currentProfile.birthLocation || '未填写'}</Text>
                </View>
              </View>

              <View className="profile-list-actions">
                <View className="profile-list-actions__btn" onClick={() => openEdit(currentProfile)}>
                  <PencilLine size={16} color="#f8fafc" />
                  <Text>编辑</Text>
                </View>
                <View className="profile-list-actions__btn profile-list-actions__btn--ghost" onClick={() => goToHome()}>
                  <Sparkles size={16} color="#be185d" />
                  <Text>回首页</Text>
                </View>
              </View>
            </SectionCard>

            <SectionCard title="资料列表" subtitle="切换资料后，首页和详情页会同步更新。">
              <View className="profile-list">
                {profiles.map((profile) => (
                  <View key={profile.id} className={`profile-list-item ${profile.id === currentProfile.id ? 'is-active' : ''}`}>
                    <View className="profile-list-item__body" onClick={() => switchProfile(profile.id)}>
                      <Text className="profile-list-item__name">{profile.name || '未命名'}</Text>
                      <Text className="profile-list-item__meta">{profile.sign || '未设置星座'}</Text>
                      {profile.id === currentProfile.id ? <Text className="profile-list-item__state">当前使用</Text> : null}
                    </View>
                    <View className="profile-list-item__ops">
                      <View className="profile-op" onClick={() => openEdit(profile)}>
                        <PencilLine size={14} color="#be185d" />
                      </View>
                      {profiles.length > 1 ? (
                        <View className="profile-op profile-op--danger" onClick={() => confirmDelete(profile)}>
                          <Trash2 size={14} color="#ef4444" />
                        </View>
                      ) : null}
                    </View>
                  </View>
                ))}
              </View>
            </SectionCard>

            <SectionCard title="使用状态" subtitle="更少的设置，更直接的控制。">
              <View className="profile-level">
                <LevelBadge />
              </View>
              <View className="profile-checkin">
                <DailyCheckin compact />
              </View>
            </SectionCard>

            <SectionCard title="偏好设置" subtitle="保留真正有用的开关。">
              <View className="profile-settings">
                <View className="profile-setting-item">
                  <View className="profile-setting-item__copy">
                    <Text className="profile-setting-item__title">每日推送</Text>
                    <Text className="profile-setting-item__desc">每天自动提醒你查看运势。</Text>
                  </View>
                  <View className="profile-setting-item__switch" onClick={toggleDailyPush}>
                    <View className={`profile-toggle ${dailyPush ? 'is-on' : ''}`} />
                  </View>
                </View>
                <View className="profile-setting-item">
                  <View className="profile-setting-item__copy">
                    <Text className="profile-setting-item__title">天象提醒</Text>
                    <Text className="profile-setting-item__desc">逆行、满月等节点自动提示。</Text>
                  </View>
                  <View className="profile-setting-item__switch" onClick={toggleEventReminder}>
                    <View className={`profile-toggle ${eventReminder ? 'is-on' : ''}`} />
                  </View>
                </View>
                <View className="profile-setting-item">
                  <View className="profile-setting-item__copy">
                    <Text className="profile-setting-item__title">浅粉主题</Text>
                    <Text className="profile-setting-item__desc">当前页面统一为浅粉星盘风格。</Text>
                  </View>
                  <View className="profile-setting-item__switch" onClick={toggleDarkMode}>
                    <View className={`profile-toggle ${darkMode ? 'is-on' : ''}`} />
                  </View>
                </View>
              </View>
            </SectionCard>

            <SectionCard title="更多操作" subtitle="只保留必要入口。">
              <View className="profile-actions-grid">
                <View className="profile-action-card" onClick={goToAbout}>
                  <View className="profile-action-card__icon">
                    <Shield size={18} color="#f472b6" />
                  </View>
                  <View className="profile-action-card__copy">
                    <Text className="profile-action-card__title">关于应用</Text>
                    <Text className="profile-action-card__desc">查看版本与范围</Text>
                  </View>
                </View>
                <View className="profile-action-card" onClick={confirmClear}>
                  <View className="profile-action-card__icon">
                    <RefreshCw size={18} color="#f87171" />
                  </View>
                  <View className="profile-action-card__copy">
                    <Text className="profile-action-card__title">清空资料</Text>
                    <Text className="profile-action-card__desc">删除全部本地资料</Text>
                  </View>
                </View>
                <View className="profile-action-card" onClick={goToHome}>
                  <View className="profile-action-card__icon">
                    <MoonStar size={18} color="#60a5fa" />
                  </View>
                  <View className="profile-action-card__copy">
                    <Text className="profile-action-card__title">回到首页</Text>
                    <Text className="profile-action-card__desc">返回首页继续查看</Text>
                  </View>
                </View>
                <View className="profile-action-card" onClick={() => Taro.showToast({ title: '后续补充', icon: 'none' })}>
                  <View className="profile-action-card__icon">
                    <BellRing size={18} color="#fbbf24" />
                  </View>
                  <View className="profile-action-card__copy">
                    <Text className="profile-action-card__title">反馈建议</Text>
                    <Text className="profile-action-card__desc">后续补充反馈入口</Text>
                  </View>
                </View>
              </View>
            </SectionCard>
          </>
        )}
      </PageShell>

      {showForm && (
        <View className="profile-form-mask" onClick={() => setShowForm(false)}>
          <View className="profile-form" onClick={(e) => e.stopPropagation()}>
            <Text className="profile-form__title">{editingId ? '编辑资料' : '新增资料'}</Text>
            <Text className="profile-form__hint">保存后会同步到首页和个人中心。</Text>
            <View className="profile-form__field">
              <Text className="profile-form__label">昵称</Text>
              <View className="profile-form__control">
                <Input value={form.name} placeholder="输入昵称" onInput={(e) => setForm((prev) => ({ ...prev, name: e.detail.value }))} />
              </View>
            </View>
            <View className="profile-form__field">
              <Text className="profile-form__label">出生日期</Text>
              <Picker mode="date" value={form.birthDate || '1990-01-01'} onChange={(e) => setForm((prev) => ({ ...prev, birthDate: e.detail.value }))}>
                <View className="profile-form__picker">
                  <Text>{form.birthDate || '选择日期'}</Text>
                </View>
              </Picker>
            </View>
            <View className="profile-form__field">
              <Text className="profile-form__label">出生时间</Text>
              <Picker mode="time" value={form.birthTime || '12:00'} onChange={(e) => setForm((prev) => ({ ...prev, birthTime: e.detail.value }))}>
                <View className="profile-form__picker">
                  <Text>{form.birthTime || '选择时间'}</Text>
                </View>
              </Picker>
            </View>
            <View className="profile-form__field">
              <Text className="profile-form__label">出生地点</Text>
              <View className="profile-form__control">
                <Input value={form.birthLocation} placeholder="输入城市" onInput={(e) => setForm((prev) => ({ ...prev, birthLocation: e.detail.value }))} />
              </View>
            </View>
            <View className="profile-form__actions">
              <View className="profile-form__btn profile-form__btn--ghost" onClick={() => setShowForm(false)}>
                <Text>取消</Text>
              </View>
              <View className="profile-form__btn" onClick={saveForm}>
                <Text>保存</Text>
              </View>
            </View>
          </View>
        </View>
      )}
    </View>
  )
}
