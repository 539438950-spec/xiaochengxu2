export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '星座运势' })
  : { navigationBarTitleText: '星座运势' }
