import { useState } from 'react'
import { View, Text } from '@tarojs/components'
import { ChevronDown, ChevronUp, TriangleAlert } from 'lucide-react-taro'

// 水逆阶段样式配置（支持暗色主题，小巧版）
const PHASE_STYLES_SMALL: Record<string, {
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
    label: '水逆提示',
  },
  '2': {
    tagBg: 'rgba(239, 68, 68, 0.15)',
    tagBorder: 'rgba(239, 68, 68, 0.3)',
    tagText: '#F87171',
    iconColor: '#F87171',
    contentBg: 'rgba(239, 68, 68, 0.08)',
    contentBorder: 'rgba(239, 68, 68, 0.15)',
    contentText: 'rgba(45, 16, 64, 0.75)',
    label: '水逆提示',
  },
  '3': {
    tagBg: 'rgba(59, 130, 246, 0.15)',
    tagBorder: 'rgba(59, 130, 246, 0.3)',
    tagText: '#60A5FA',
    iconColor: '#60A5FA',
    contentBg: 'rgba(59, 130, 246, 0.08)',
    contentBorder: 'rgba(59, 130, 246, 0.15)',
    contentText: 'rgba(45, 16, 64, 0.75)',
    label: '水逆提示',
  },
}

interface RetrogradeRange {
  phase: number
  phaseName: string
  phaseColor: string
  dateRange: string // "2025-04-02 ~ 2025-04-25"
}

interface MercuryRetrogradeMiniTagProps {
  /** 水逆阶段：'1'前阴影期 / '2'正式期 / '3'后阴影期 */
  phase: string
  /** 阶段名称（覆盖默认标签文字） */
  phaseName?: string
  /** 水逆专属文案 */
  mrText?: string | null
  /** 是否为范围模式（周运/月运） */
  isRangeMode?: boolean
  /** 水逆时间范围列表（周运/月运用） */
  retrogradeRanges?: RetrogradeRange[]
}

export default function MercuryRetrogradeMiniTag({
  phase,
  phaseName,
  mrText,
  isRangeMode = false,
  retrogradeRanges = [],
}: MercuryRetrogradeMiniTagProps) {
  const [open, setOpen] = useState(false)

  const style = PHASE_STYLES_SMALL[phase]
  if (!style || !mrText) return null

  const label = phaseName || style.label

  // 范围模式：显示水逆时间范围
  if (isRangeMode && retrogradeRanges.length > 0) {
    return (
      <View className="mercury-retrograde-mini-tag-wrapper" style={{ marginTop: '10px' }}>
        {/* 标签栏 - 显示"水逆提示" */}
        <View
          style={{
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '8px 12px',
            backgroundColor: style.tagBg,
            borderRadius: '12px',
            border: `1px solid ${style.tagBorder}`,
          }}
          onClick={() => setOpen(!open)}
        >
          <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px' }}>
            <TriangleAlert size={14} color={style.iconColor} />
            <Text style={{ fontSize: '13px', fontWeight: '500', color: style.tagText }}>
              水逆提示
            </Text>
          </View>
          <View>
            {open ? (
              <ChevronUp size={14} color={style.iconColor} />
            ) : (
              <ChevronDown size={14} color={style.iconColor} />
            )}
          </View>
        </View>

        {/* 展开的水逆时间范围 + 文案 */}
        {open && (
          <View
            style={{
              marginTop: '8px',
              padding: '12px',
              backgroundColor: style.contentBg,
              borderRadius: '12px',
              border: `1px solid ${style.contentBorder}`,
            }}
          >
            {/* 水逆时间范围列表 */}
            {retrogradeRanges.map((range, idx) => {
              const rangeStyle = PHASE_STYLES_SMALL[String(range.phase)]
              return (
                <View key={idx} style={{ marginBottom: idx < retrogradeRanges.length - 1 ? '8px' : mrText ? '8px' : '0' }}>
                  <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px' }}>
                    <View
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '4px',
                        backgroundColor: rangeStyle ? rangeStyle.tagText : '#888',
                      }}
                    />
                    <Text style={{ fontSize: '13px', fontWeight: '500', color: rangeStyle ? rangeStyle.tagText : '#888' }}>
                      {range.phaseName}
                    </Text>
                  </View>
                  <Text style={{ fontSize: '12px', color: 'rgba(45, 16, 64, 0.5)', marginTop: '2px', display: 'block', paddingLeft: '14px' }}>
                    {range.dateRange}
                  </Text>
                </View>
              )
            })}
            {/* 水逆文案 */}
            {mrText && (
              <View style={{ marginTop: '8px', paddingTop: '8px', borderTop: '1px solid rgba(236,72,153,0.1)' }}>
                <Text style={{ fontSize: '13px', color: style.contentText, display: 'block', lineHeight: '1.8' }}>
                  {mrText}
                </Text>
              </View>
            )}
          </View>
        )}
      </View>
    )
  }

  // 日运模式：显示具体阶段
  return (
    <View className="mercury-retrograde-mini-tag-wrapper" style={{ marginTop: '10px' }}>
      {/* 标签栏（小巧版） */}
      <View
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '8px 12px',
          backgroundColor: style.tagBg,
          borderRadius: '12px',
          border: `1px solid ${style.tagBorder}`,
        }}
        onClick={() => setOpen(!open)}
      >
        <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '6px' }}>
          <TriangleAlert size={14} color={style.iconColor} />
          <Text style={{ fontSize: '13px', fontWeight: '500', color: style.tagText }}>
            {label}
          </Text>
        </View>
        <View>
          {open ? (
            <ChevronUp size={14} color={style.iconColor} />
          ) : (
            <ChevronDown size={14} color={style.iconColor} />
          )}
        </View>
      </View>

      {/* 展开的水逆专属文案 */}
      {open && mrText && (
        <View
          style={{
            marginTop: '8px',
            padding: '12px',
            backgroundColor: style.contentBg,
            borderRadius: '12px',
            border: `1px solid ${style.contentBorder}`,
          }}
        >
          <Text style={{ fontSize: '13px', color: style.contentText, display: 'block', lineHeight: '1.8' }}>
            {mrText}
          </Text>
        </View>
      )}
    </View>
  )
}
