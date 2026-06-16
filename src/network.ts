/**
 * 增强版网络请求模块
 * 保持原有 Network namespace 兼容，新增拦截器、重试、错误处理、Loading 管理
 */

import Taro from '@tarojs/taro'

// ===== 类型定义 =====

export interface RequestOptions extends Taro.request.Option {
  skipErrorHandler?: boolean
  retryCount?: number
  showLoading?: boolean
  loadingText?: string
}

export interface ApiResponse<T = any> {
  statusCode: number
  data: T
  header?: Record<string, string>
}

type RequestInterceptor = (config: RequestOptions) => RequestOptions | Promise<RequestOptions>
type ResponseInterceptor = (response: ApiResponse) => ApiResponse | Promise<ApiResponse>
type ErrorInterceptor = (error: any) => any

// ===== 默认配置 =====

const DEFAULT_CONFIG = {
  timeout: 15000,
  retryCount: 2,
  retryDelay: 1000,
}

// ===== HTTP Client =====

class HttpClient {
  private baseUrl: string = ''
  private requestInterceptors: RequestInterceptor[] = []
  private responseInterceptors: ResponseInterceptor[] = []
  private errorInterceptors: ErrorInterceptor[] = []

  constructor(baseUrl?: string) {
    this.baseUrl = baseUrl || ''
  }

  // ===== 拦截器管理 =====

  onRequest(interceptor: RequestInterceptor): void {
    this.requestInterceptors.push(interceptor)
  }

  onResponse(interceptor: ResponseInterceptor): void {
    this.responseInterceptors.push(interceptor)
  }

  onError(interceptor: ErrorInterceptor): void {
    this.errorInterceptors.push(interceptor)
  }

  // ===== 核心请求方法 =====

  async request<T = any>(options: RequestOptions): Promise<ApiResponse<T>> {
    const {
      skipErrorHandler = false,
      retryCount = DEFAULT_CONFIG.retryCount,
      showLoading = false,
      loadingText = '加载中...',
      ...taroOptions
    } = options

    if (showLoading) {
      Taro.showLoading({ title: loadingText, mask: true })
    }

    // 构建 URL
    let url = taroOptions.url
    if (url && !url.startsWith('http://') && !url.startsWith('https://')) {
      url = `${this.baseUrl}${url}`
    }

    // 应用请求拦截器
    let config: RequestOptions = { ...taroOptions, url } as RequestOptions
    for (const interceptor of this.requestInterceptors) {
      config = await interceptor(config)
    }

    // 带重试的请求执行
    let lastError: any
    for (let attempt = 0; attempt <= retryCount; attempt++) {
      try {
        const res = await Taro.request({
          ...config,
          url: config.url!,
          timeout: config.timeout || DEFAULT_CONFIG.timeout,
        } as Taro.request.Option)

        const response: ApiResponse<T> = {
          statusCode: res.statusCode,
          data: res.data as T,
          header: res.header as Record<string, string>,
        }

        // 应用响应拦截器
        for (const interceptor of this.responseInterceptors) {
          Object.assign(response, await interceptor(response))
        }

        if (showLoading) Taro.hideLoading()
        return response
      } catch (error) {
        lastError = error
        if (attempt < retryCount) {
          await new Promise(r => setTimeout(r, DEFAULT_CONFIG.retryDelay * (attempt + 1)))
        }
      }
    }

    // 所有重试失败
    if (showLoading) Taro.hideLoading()

    if (!skipErrorHandler) {
      for (const interceptor of this.errorInterceptors) {
        const handled = interceptor(lastError)
        if (handled !== undefined) return handled
      }
      this.handleError(lastError)
    }

    throw lastError
  }

  // ===== 便捷方法 =====

  get<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<ApiResponse<T>> {
    return this.request<T>({ url, method: 'GET', data, ...options })
  }

  post<T = any>(url: string, data?: any, options?: Partial<RequestOptions>): Promise<ApiResponse<T>> {
    return this.request<T>({ url, method: 'POST', data, ...options })
  }

  // ===== 兼容原有接口 =====

  requestCompat(option: Parameters<typeof Taro.request>[0]) {
    return Taro.request({
      ...option,
      url: this.createUrl(option.url as string),
    })
  }

  uploadFile = (option: Parameters<typeof Taro.uploadFile>[0]) => {
    return Taro.uploadFile({
      ...option,
      url: this.createUrl(option.url),
    })
  }

  downloadFile = (option: Parameters<typeof Taro.downloadFile>[0]) => {
    return Taro.downloadFile({
      ...option,
      url: this.createUrl(option.url),
    })
  }

  private createUrl(url: string): string {
    if (url && (url.startsWith('http://') || url.startsWith('https://'))) {
      return url
    }
    return `${this.baseUrl}${url}`
  }

  // ===== 错误处理 =====

  private handleError(error: any): void {
    const errMsg = error?.errMsg || error?.message || '网络异常'
    console.error('[Network] Request failed:', errMsg)

    if (errMsg.includes('timeout')) {
      Taro.showToast({ title: '请求超时，请检查网络', icon: 'none' })
    } else if (errMsg.includes('fail to connect') || errMsg.includes('request:fail')) {
      Taro.showToast({ title: '网络连接失败', icon: 'none' })
    } else {
      Taro.showToast({ title: '请求失败，请稍后重试', icon: 'none' })
    }
  }
}

// ===== 创建全局实例 =====

const httpClient = new HttpClient(PROJECT_DOMAIN)

// ===== 注册默认拦截器 =====

// 响应拦截器：统一处理 HTTP 状态码
httpClient.onResponse((response) => {
  if (response.statusCode === 401) {
    console.warn('[Network] 401 Unauthorized — token may have expired')
  } else if (response.statusCode >= 500) {
    console.error('[Network] Server error:', response.statusCode)
  }
  return response
})

// 错误拦截器：网络异常日志
httpClient.onError((error) => {
  console.error('[Network] Unhandled error:', error?.errMsg || error?.message)
  return undefined
})

// ===== 导出 =====

// 增强版 client（新代码使用）
export { httpClient }

// 兼容原有 Network namespace（旧代码无需修改）
export const Network = {
  request: httpClient.requestCompat.bind(httpClient),
  uploadFile: httpClient.uploadFile.bind(httpClient),
  downloadFile: httpClient.downloadFile.bind(httpClient),
  // 新增便捷方法
  get: httpClient.get.bind(httpClient),
  post: httpClient.post.bind(httpClient),
}

export default httpClient
