export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '星象预报' })
  : { navigationBarTitleText: '星象预报' }
