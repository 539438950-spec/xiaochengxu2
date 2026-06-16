export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '本命盘' })
  : { navigationBarTitleText: '本命盘' }
