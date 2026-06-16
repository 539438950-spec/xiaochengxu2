# 星座运势小程序 — 设计指南

## 品牌定位
- **应用类型**：星座运势 / 占星工具
- **设计风格**：暗色星空主题，神秘优雅
- **目标用户**：18-35岁对星座运势感兴趣的年轻用户

## 配色方案

### 主色板
| 用途 | 色值 | Tailwind 类名 |
|------|------|---------------|
| 页面背景 | #0a0a1a | `bg-[#0a0a1a]` |
| 导航栏 | #1a1a2e | - |
| 主色调（紫） | #9b59b6 | `text-purple-500` |
| 火象 | #FF6B6B | `text-red-400` |
| 土象 | #27ae60 | `text-green-500` |
| 风象 | #f1c40f | `text-yellow-400` |
| 水象 | #3498db | `text-blue-400` |
| 主文字 | #ffffff | `text-white` |
| 辅文字 | #8a8a9a | `text-gray-400` |

### 语义色
- 成功/和谐：#2ecc71
- 警告/挑战：#e74c3c
- 信息：#3498db
- 强调：#9b59b6

## 字体规范
- 页面标题：`text-3xl font-bold text-white`
- 区块标题：`text-lg font-semibold text-white`
- 正文：`text-sm text-gray-300`
- 辅助文字：`text-xs text-gray-400`

## 间距系统
- 页面边距：`px-6`
- 卡片内边距：`p-5`
- 组件间距：`gap-3` / `mb-4`
- 列表项间距：`mb-3`

## 组件使用原则
- 通用 UI 组件优先使用 `@/components/ui/*`（Button / Card / Input / Dialog / Badge / Tabs / Toast / Select 等）
- 禁止用 View/Text 手搓按钮、输入框、弹窗、Tabs 等通用 UI
- 页面容器使用 `bg-[#0a0a1a]` + `min-h-screen`
- 卡片容器使用半透明背景 `bg-white/5` + `border border-white/10` + `rounded-2xl`

## 导航结构

### TabBar（5个标签页）
| 标签 | 页面路由 | 图标关键词 |
|------|---------|-----------|
| 首页 | pages/index/index | house |
| 星座 | pages/signs/index | grid-2x2 |
| 配对 | pages/compatibility/index | heart |
| 塔罗 | pages/tarot/index | sparkles |
| 我的 | pages/profile/index | user |

### 非 TabBar 页面
| 页面 | 路由 | 入口 |
|------|------|------|
| 星盘 | pages/astrolabe/index | 首页快捷入口 |
| 本命星盘 | pages/birth-chart/index | 首页快捷入口 |
| 天象事件 | pages/events/index | 首页/导航 |
| 运势详情 | pages/horoscope/detail | 运势卡片点击 |
| 星座知识 | pages/learn/index | 多处入口 |

## 状态展示
- 加载态：使用 Skeleton 组件
- 空状态：星座主题插画 + 引导文案
- 错误态：友好提示 + 重试按钮

## 小程序约束
- 图片走 TOS 对象存储，TabBar 图标使用本地 PNG
- Canvas 使用 2D API
- 塔罗功能必须叫"塔罗灵感"，禁止"占卜"
- 结果必须含免责声明："仅供娱乐参考，请理性判断"
