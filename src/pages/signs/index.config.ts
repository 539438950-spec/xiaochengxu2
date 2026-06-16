export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '十二星座', navigationStyle: 'custom' })
  : { navigationBarTitleText: '十二星座', navigationStyle: 'custom' }
