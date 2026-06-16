export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '星盘解析' })
  : { navigationBarTitleText: '星盘解析' }
