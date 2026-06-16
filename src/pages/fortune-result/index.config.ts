export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '初见运势', navigationStyle: 'custom' })
  : { navigationBarTitleText: '初见运势', navigationStyle: 'custom' }
