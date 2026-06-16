const tabbarIconBase = 'assets/tabbar/'
const tabbarIcon = (name: string) => `${tabbarIconBase}${name}.png`

export default defineAppConfig({
  entryPagePath: 'pages/launch/index',
  pages: [
    'pages/launch/index',
    'pages/index/index',
    'pages/first-meeting-welcome/index',
    'pages/birthday-select/index',
    'pages/fortune-result/index',
    'pages/final-enter/index',
    'pages/style-demo/index',
    'pages/signs/index',
    'pages/compatibility/index',
    'pages/tarot/index',
    'pages/profile/index',
    'pages/astrolabe/index',
    'pages/birth-chart/index',
    'pages/events/index',
    'pages/horoscope-detail/index',
    'pages/learn/index'
  ],
  window: {
    backgroundTextStyle: 'dark',
    navigationBarBackgroundColor: '#fdf2f8',
    navigationBarTitleText: '\u661f\u5ea7\u8fd0\u52bf',
    navigationBarTextStyle: 'black'
  },
  tabBar: {
    color: '#a0a0b8',
    selectedColor: '#ec4899',
    backgroundColor: '#ffffff',
    borderStyle: 'white',
    list: [
      {
        pagePath: 'pages/index/index',
        text: '\u8fd0\u52bf',
        iconPath: tabbarIcon('sparkles'),
        selectedIconPath: tabbarIcon('sparkles-active')
      },
      {
        pagePath: 'pages/signs/index',
        text: '\u661f\u5ea7',
        iconPath: tabbarIcon('sun'),
        selectedIconPath: tabbarIcon('sun-active')
      },
      {
        pagePath: 'pages/compatibility/index',
        text: '\u914d\u5bf9',
        iconPath: tabbarIcon('heart'),
        selectedIconPath: tabbarIcon('heart-active')
      },
      {
        pagePath: 'pages/tarot/index',
        text: '\u5854\u7f57',
        iconPath: tabbarIcon('wand-sparkles'),
        selectedIconPath: tabbarIcon('wand-sparkles-active')
      },
      {
        pagePath: 'pages/profile/index',
        text: '\u6211\u7684',
        iconPath: tabbarIcon('user'),
        selectedIconPath: tabbarIcon('user-active')
      }
    ]
  }
})
