# 全页面组件尺寸参考表

> 单位均为 px（Taro pxtransform 会自动转为 rpx/rem）
> 修改方式：直接改对应 CSS 文件中的数值

---

## 1. 首页 (src/pages/index/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .home-page | min-height | 100vh |
| .home-page | padding | 0 24px 120px |

### 用户信息区
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .user-info | padding | 40px 0 24px |
| .user-avatar | width/height | 64px / 圆形 |
| .user-name | font-size | 28px |
| .sign-badge | font-size | 26px |

### 星盘区
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .chart-section | margin-bottom | 32px |
| .chart-wrapper | overflow | visible |
| .horoscope-chart | width | 100% |
| .chart-toolbar(全屏) | padding/font-size | 12px 28px / 26px |
| .chart-label | font-size | 20px |

### 快速日期按钮
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .quick-date-row | padding | 16px 24px |
| .quick-date-btn | padding/font-size | 14px 0 / 24px |
| .quick-date-btn(激活) | width | 28px 高4px |

### 步进按钮
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .step-btn | padding/font-size | 12px 0 / 22px |

### 运势概览卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .fortune-overview | padding/font-size(icon) | 48px 32px / 64px |
| .fortune-score | font-size | 30px |
| .fortune-desc | font-size | 24px |

### 运势内容卡
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .fortune-card | padding/border-radius | 24px 28px / 24px |
| .fortune-card__title | font-size | 28px |
| .fortune-card__text | font-size/line-height | 24px / 1.8 |
| .fortune-card__tag | font-size/padding | 26px / 6px 16px |

### 综合评分区
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .score-item__label | font-size | 28px |
| .score-item__value | font-size | 26px |
| .score-bar | height | 16px |

### 幸运元素区
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .lucky-grid | gap | 16px |
| .lucky-item | padding/font-size(icon) | 20px 12px / 44px |
| .lucky-item__text | font-size | 22px |

### 全屏覆盖层
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .chart-fullscreen | width/height | 100vw / 100vh |

---

## 2. 塔罗页 (src/pages/tarot/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .tarot-page | padding | 30px 24px 120px |
| .tarot-title | font-size | 48px |
| .tarot-subtitle | font-size | 24px |

### Tab切换
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .tarot-tabs | padding/border-radius | 4px / 20px |
| .tarot-tab | padding/font-size | 16px 0 / 26px |

### 牌阵选择
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .spread-row | gap | 10px |
| .spread-card | padding | 14px 6px |
| .spread-card__icon | font-size | 32px |
| .spread-card__name | font-size | 24px |

### 抽牌区
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .draw-section | min-height | 280px |
| .drawn-card | width/height | 90×130 / 选中120×170 / 翻转100×150 |
| .draw-btn | padding/font-size | 24px 80px / 32px |

### 花色筛选
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .suit-chip | padding/font-size | 4px 14px / 22px |

### 牌库卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .card-grid-item | width/height | 180×270px |
| .card-grid-item__symbol | font-size | 56px |
| .card-grid-item__name | font-size | 24px |

---

## 3. 星座详情页 (src/pages/horoscope-detail/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .horoscope-detail | min-height/padding-bottom | 100vh / 100px |

### Header
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .detail-header | padding | 60px 32px 32px |
| .detail-header__back | padding/font-size | 12px 24px / 18px |
| .detail-header__symbol | width/height | 110×110px 圆形 |
| .detail-header__name | font-size | 60px |
| .detail-header__name-en | font-size | 36px |

### Period切换
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .period-tabs | margin/padding | 28px 32px / 6px |
| .period-tab | padding/font-size | 14px 0 / 20px |

### 评分环
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .score-ring | width/height | 110×110px |
| .score-ring__value | font-size | 42px |

### 四维评分
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .score-item__icon | width/height | 32×32px |
| .score-item__label | font-size | 18px |
| .score-item__value | font-size | 20px |
| .score-bar | height | 8px |

### 内容卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .content-card | padding/border-radius | 28px / 20px |
| .content-card__title | font-size | 22px |
| .content-card__subtitle | font-size | 19px |
| .content-card__text | font-size/line-height | 18px / 1.9 |

### 幸运元素
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .lucky-item__label | font-size | 16px |
| .lucky-item__value | font-size | 20px |

### 行星位置
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .planet-name | font-size | 18px |
| .retrograde-tag | font-size | 16px |

### 空状态
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .empty-state__icon | font-size | 100px |
| .empty-state__title | font-size | 36px |
| .empty-state__desc | font-size | 26px |

---

## 4. 星座列表页 (src/pages/signs/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .signs-page | padding-bottom | 140px |
| .signs-page__title | font-size | 44px |
| .signs-page__subtitle | font-size | 26px |

### 搜索栏
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .search-bar | padding/border-radius | 12px 24px / 32px |
| .search-bar__input | font-size | 24px |

### 星座卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .sign-card | padding/border-radius | 24px 20px / 24px |
| .sign-card | width | calc(50% - 10px) |
| .sign-card__symbol | font-size | 48px |
| .sign-card__name | font-size | 32px |
| .sign-card__date | font-size | 30px |
| .sign-card__element | font-size | 22px |
| .sign-card__score-bar | height | 16px |

---

## 5. 配对页 (src/pages/compatibility/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .compatibility-page | padding | 40px 24px 120px |
| .page-title | font-size | 48px |

### 选择器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .sign-selector | padding/border-radius | 32px / 24px |
| .sign-selector__symbol | font-size | 64px |
| .sign-selector__name | font-size | 30px |
| .vs-text | font-size | 60px |

### 结果区
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .compatibility-score | width/height | 160×160px 圆形 |
| .compatibility-score__value | font-size | 56px |
| .compatibility-score__label | font-size | 36px |
| .dimension-bar | height | 16px |
| .dimension-label | font-size | 26px |
| .dimension-value | font-size | 28px |
| .summary-text | font-size/line-height | 28px / 1.8 |
| .advice-tag | padding/font-size | 12px 24px / 26px |

---

## 6. 个人中心 (src/pages/profile/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .profile-page | padding-bottom | 80px |
| .profile-title | font-size | 44px |
| .profile-subtitle | font-size | 26px |

### 头像区
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .profile-avatar | width/height | 160×160px 圆形 |
| .profile-avatar__symbol | font-size | 64px |

### 信息行
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .info-item | padding | 20px 0 |
| .info-item__label | font-size | 26px |
| .info-item__value | font-size | 28px |

### 编辑弹窗
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .profile-form-overlay | z-index | 9999 |
| .profile-form | width/max-height | 90% / 80vh |
| .profile-form | border-radius/padding | 32px / 40px 32px |
| .profile-form__title | font-size | 36px |

### 菜单项
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .menu-item | padding | 16px 0 |
| .menu-item__icon | font-size | 28px |
| .menu-item__text | font-size | 28px |

---

## 7. 星盘页 (src/pages/astrolabe/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .astrolabe-page | padding | 40px 24px 120px |
| .page-title | font-size | 48px |

### 星盘Canvas
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .astrolabe-canvas | width/height | 600×600px |

### 解读卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .reading-card | padding/border-radius | 24px / 24px |
| .reading-card__title | font-size | 28px |
| .reading-card__value | font-size | 48px |
| .reading-card__desc | font-size/line-height | 24px / 1.6 |

### 行星列表
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .planet-row | padding | 20px 0 |
| .planet-name | font-size | 28px |
| .planet-degree | font-size | 26px |
| .planet-sign | font-size | 22px |

---

## 8. 本命盘页 (src/pages/birth-chart/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .birth-chart-page | padding-bottom | 80px |

### Canvas
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .birth-chart-canvas | width/height | 600×600px |

### 卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .chart-card | padding/border-radius | 24px / 24px |
| .chart-card__title | font-size | 28px |
| .planet-grid-item | width | calc(33.33% - 14px) |
| .planet-grid-item__name | font-size | 22px |
| .planet-grid-item__degree | font-size | 28px |

---

## 9. 天象页 (src/pages/events/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .events-page | padding | 40px 24px 120px |
| .page-title | font-size | 48px |

### 事件卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .event-card | padding/border-radius | 28px / 24px |
| .event-card__title | font-size | 28px |
| .event-card__desc | font-size/line-height | 24px / 1.8 |
| .event-card__symbol | font-size | 44px |
| .event-type-tag | padding/font-size | 8px 16px / 22px |

### 逆行卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .retrograde-card | padding/border-radius | 24px / 24px |
| .retrograde-planet | font-size | 32px |
| .retrograde-name | font-size | 28px |
| .retrograde-date | font-size | 24px |

---

## 10. 学习页 (src/pages/learn/index.css)

### 页面容器
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .learn-page | padding | 40px 24px 120px |
| .page-title | font-size | 48px |
| .page-subtitle | font-size | 26px |

### 课程卡片
| 组件 | 属性 | 当前值 |
|------|------|--------|
| .lesson-card | padding/border-radius | 28px / 24px |
| .lesson-card__icon | font-size | 44px |
| .lesson-card__title | font-size | 28px |
| .lesson-card__desc | font-size/line-height | 24px / 1.8 |

---

## 字号规范速查

| 级别 | 用途 | 常用值 |
|------|------|--------|
| 超大 | 页面主标题 | 48px |
| 大 | 区块标题 | 36px |
| 中大 | 卡片标题/分数 | 28-30px |
| 中 | 正文/标签 | 24-26px |
| 小 | 辅助信息 | 20-22px |
| 极小 | 角标/备注 | 16-18px |

## 间距规范速查

| 级别 | 用途 | 常用值 |
|------|------|--------|
| 页面边距 | 左右padding | 24px |
| 卡片内边距 | padding | 24-32px |
| 区块间距 | margin-bottom | 24-32px |
| 元素间距 | gap | 10-20px |
| TabBar避让 | padding-bottom | 80-120px |
