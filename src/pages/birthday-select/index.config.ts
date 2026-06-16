export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '选择生日', navigationStyle: 'custom' })
  : { navigationBarTitleText: '选择生日', navigationStyle: 'custom' }
