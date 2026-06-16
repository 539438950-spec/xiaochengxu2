export default typeof definePageConfig === 'function'
  ? definePageConfig({
    navigationStyle: 'custom',
    enablePullDownRefresh: false
  })
  : {
    navigationStyle: 'custom',
    enablePullDownRefresh: false
  }
