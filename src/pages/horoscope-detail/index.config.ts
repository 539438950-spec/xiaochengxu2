export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '星座详情' })
  : { navigationBarTitleText: '星座详情' }
