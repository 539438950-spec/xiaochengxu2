export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '星座配对', navigationStyle: 'custom' })
  : { navigationBarTitleText: '星座配对', navigationStyle: 'custom' }
