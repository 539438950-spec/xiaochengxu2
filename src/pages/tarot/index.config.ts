export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '塔罗灵感', navigationStyle: 'custom' })
  : { navigationBarTitleText: '塔罗灵感', navigationStyle: 'custom' }
