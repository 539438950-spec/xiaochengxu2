import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import { ChevronDown, ChevronUp, TriangleAlert } from 'lucide-react-taro'

// 水逆阶段样式配置（支持暗色主题）
const PHASE_STYLES: Record<string, {
  tagBg: string
  tagBorder: string
  tagText: string
  iconColor: string
  contentBg: string
  contentBorder: string
  contentText: string
  label: string
}> = {
  '1': {
    tagBg: 'rgba(245, 158, 11, 0.15)',
    tagBorder: 'rgba(245, 158, 11, 0.3)',
    tagText: '#FBBF24',
    iconColor: '#FBBF24',
    contentBg: 'rgba(245, 158, 11, 0.08)',
    contentBorder: 'rgba(245, 158, 11, 0.15)',
    contentText: 'rgba(45, 16, 64, 0.75)',
    label: '水逆前阴影期',
  },
  '2': {
    tagBg: 'rgba(239, 68, 68, 0.15)',
    tagBorder: 'rgba(239, 68, 68, 0.3)',
    tagText: '#F87171',
    iconColor: '#F87171',
    contentBg: 'rgba(239, 68, 68, 0.08)',
    contentBorder: 'rgba(239, 68, 68, 0.15)',
    contentText: 'rgba(45, 16, 64, 0.75)',
    label: '水逆正式期',
  },
  '3': {
    tagBg: 'rgba(59, 130, 246, 0.15)',
    tagBorder: 'rgba(59, 130, 246, 0.3)',
    tagText: '#60A5FA',
    iconColor: '#60A5FA',
    contentBg: 'rgba(59, 130, 246, 0.08)',
    contentBorder: 'rgba(59, 130, 246, 0.15)',
    contentText: 'rgba(45, 16, 64, 0.75)',
    label: '水逆后阴影期',
  },
}

interface MercuryRetrogradeTagProps {
  /** 水逆阶段：'1'前阴影期 / '2'正式期 / '3'后阴影期 */
  phase: string
  /** 阶段名称（覆盖默认标签文字） */
  phaseName?: string
  /** 阶段图标（覆盖默认图标） */
  phaseIcon?: string
  /** 阶段颜色（覆盖默认颜色） */
  phaseColor?: string
  /** 水逆专属文案 */
  mrText?: string | null
  /** 受影响领域文案 */
  affectedAreas?: string[]
  /** 是否默认展开 */
  defaultOpen?: boolean
}

export default function MercuryRetrogradeTag({
  phase,
  phaseName,
  phaseIcon,
  mrText,
  affectedAreas,
  defaultOpen = false,
}: MercuryRetrogradeTagProps) {
  const [open, setOpen] = useState(defaultOpen)

  const style = PHASE_STYLES[phase]
  if (!style) return null

  const label = phaseName || style.label

  return (
    <View className="mercury-retrograde-tag-wrapper" style={{ marginBottom: '12px' }}>
      {/* 标签栏 */}
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '12px 16px',
          backgroundColor: style.tagBg,
          borderRadius: '16px',
          border: `1px solid ${style.tagBorder}`,
        }}
        onClick={() => setOpen(!open)}
      >
        <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
          {phaseIcon ? (
            <Text style={{ fontSize: '16px' }}>{phaseIcon}</Text>
          ) : (
            <TriangleAlert size={16} color={style.iconColor} />
          )}
          <Text style={{ fontSize: '14px', fontWeight: '600', color: style.tagText }}>
            {label}
          </Text>
        </View>
        <View>
          {open ? (
            <ChevronUp size={16} color={style.iconColor} />
          ) : (
            <ChevronDown size={16} color={style.iconColor} />
          )}
        </View>
      </View>

      {/* 展开的水逆专属文案 */}
      {open && (mrText || (affectedAreas && affectedAreas.length > 0)) && (
        <View
          style={{
            marginTop: '8px',
            padding: '16px',
            backgroundColor: style.contentBg,
            borderRadius: '16px',
            border: `1px solid ${style.contentBorder}`,
          }}
        >
          {/* 受影响领域 */}
          {affectedAreas && affectedAreas.length > 0 && (
            <View style={{ marginBottom: '12px' }}>
              <Text style={{ fontSize: '12px', fontWeight: '600', color: style.tagText, marginBottom: '4px', display: 'block' }}>
                受影响领域
              </Text>
              <Text style={{ fontSize: '13px', color: 'rgba(45, 16, 64, 0.7)', display: 'block', lineHeight: '1.6' }}>
                {affectedAreas.join('、')}
              </Text>
            </View>
          )}
          {/* 水逆专属文案 */}
          {mrText && (
            <Text style={{ fontSize: '13px', color: style.contentText, display: 'block', lineHeight: '1.8' }}>
              {mrText}
            </Text>
          )}
        </View>
      )}
    </View>
  )
}

export { PHASE_STYLES }
