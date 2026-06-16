import Taro from '@tarojs/taro'

/**
 * 简单可靠的分享功能工具类
 */

// 生成分享图片的尺寸（rpx）
const SHARE_WIDTH = 750
const SHARE_HEIGHT = 1200

/**
 * 获取Canvas 2D上下文
 */
function getCanvasContext(canvasId: string = 'shareCanvas'): Promise<any> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const query = Taro.createSelectorQuery()
      query
        .select(`#${canvasId}`)
        .fields({ node: true, size: true })
        .exec((res) => {
          if (res && res[0] && res[0].node) {
            const canvas = res[0].node
            const ctx = canvas.getContext('2d')
            
            const dpr = Taro.getSystemInfoSync().pixelRatio || 2
            canvas.width = SHARE_WIDTH * dpr
            canvas.height = SHARE_HEIGHT * dpr
            ctx.scale(dpr, dpr)
            
            resolve({ canvas, ctx })
          } else {
            reject(new Error('Canvas not found'))
          }
        })
    }, 100)
  })
}

/**
 * 绘制简单背景
 */
function drawBackground(ctx: any, type: string = 'fortune') {
  let color1 = '#2d1b69'
  let color2 = '#11998e'
  
  if (type === 'compatibility') {
    color1 = '#ff6b6b'
    color2 = '#ee5a24'
  } else if (type === 'tarot') {
    color1 = '#2c3e50'
    color2 = '#4a69bd'
  }
  
  const gradient = ctx.createLinearGradient(0, 0, SHARE_WIDTH, SHARE_HEIGHT)
  gradient.addColorStop(0, color1)
  gradient.addColorStop(1, color2)
  
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, SHARE_WIDTH, SHARE_HEIGHT)
}

/**
 * 绘制运势分享卡片
 */
export async function drawFortuneShareCard(
  signName: string,
  dateText: string,
  overallScore: number,
  luckyColor: string,
  luckyNumber: number,
  summary: string
) {
  try {
    const env = Taro.getEnv()
    const isMiniProgram = env === Taro.ENV_TYPE.WEAPP || env === Taro.ENV_TYPE.TT
    
    if (!isMiniProgram) {
      Taro.showToast({
        title: '分享功能仅在小程序中可用',
        icon: 'none'
      })
      return null
    }
    
    const { canvas, ctx } = await getCanvasContext()
    
    // 1. 绘制背景
    drawBackground(ctx, 'fortune')
    
    // 2. 绘制内容
    ctx.fillStyle = '#ffffff'
    ctx.textAlign = 'center'
    
    ctx.font = 'bold 56px Arial'
    ctx.fillText(signName, SHARE_WIDTH / 2, 180)
    
    ctx.font = '28px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.fillText(dateText, SHARE_WIDTH / 2, 230)
    
    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 72px Arial'
    ctx.fillText(String(overallScore), SHARE_WIDTH / 2, 380)
    
    ctx.font = '28px Arial'
    ctx.fillText('综合运势', SHARE_WIDTH / 2, 430)
    
    ctx.textAlign = 'left'
    ctx.font = '28px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.fillText(`幸运颜色: ${luckyColor}`, 60, 520)
    ctx.fillText(`幸运数字: ${luckyNumber}`, 60, 570)
    
    if (summary) {
      ctx.font = '24px Arial'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      
      let y = 640
      const maxWidth = SHARE_WIDTH - 120
      const lines: string[] = []
      let currentLine = ''
      
      for (let i = 0; i < summary.length; i++) {
        const char = summary[i]
        const testLine = currentLine + char
        if (ctx.measureText(testLine).width > maxWidth) {
          lines.push(currentLine)
          currentLine = char
        } else {
          currentLine = testLine
        }
      }
      lines.push(currentLine)
      
      for (let i = 0; i < Math.min(lines.length, 5); i++) {
        ctx.fillText(lines[i], 60, y)
        y += 40
      }
    }
    
    ctx.textAlign = 'center'
    ctx.font = '20px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.fillText('🌟 星运指南', SHARE_WIDTH / 2, SHARE_HEIGHT - 30)
    
    // 保存图片
    return await saveCanvasToImage(canvas)
  } catch (error) {
    console.error('运势分享失败:', error)
    Taro.showToast({
      title: '生成分享图失败',
      icon: 'none'
    })
    return null
  }
}

/**
 * 绘制配对分享卡片
 */
export async function drawCompatibilityShareCard(
  sign1: any,
  sign2: any,
  result: any
) {
  try {
    const env = Taro.getEnv()
    const isMiniProgram = env === Taro.ENV_TYPE.WEAPP || env === Taro.ENV_TYPE.TT
    
    if (!isMiniProgram) {
      Taro.showToast({
        title: '分享功能仅在小程序中可用',
        icon: 'none'
      })
      return null
    }
    
    const { canvas, ctx } = await getCanvasContext()
    
    // 1. 绘制背景
    drawBackground(ctx, 'compatibility')
    
    // 2. 绘制内容
    ctx.textAlign = 'center'
    
    ctx.font = 'bold 72px Arial'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(sign1.symbol, 150, 200)
    ctx.fillText('💕', SHARE_WIDTH / 2, 200)
    ctx.fillText(sign2.symbol, SHARE_WIDTH - 150, 200)
    
    ctx.font = '28px Arial'
    ctx.fillText(sign1.name, 150, 250)
    ctx.fillText(sign2.name, SHARE_WIDTH - 150, 250)
    
    ctx.font = 'bold 64px Arial'
    ctx.fillText(String(result.score), SHARE_WIDTH / 2, 380)
    
    ctx.font = '28px Arial'
    ctx.fillText('配对指数', SHARE_WIDTH / 2, 430)
    
    ctx.textAlign = 'left'
    ctx.font = '26px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)'
    ctx.fillText(`爱情: ${result.love}`, 60, 510)
    ctx.fillText(`沟通: ${result.communication}`, 60, 560)
    ctx.fillText(`价值观: ${result.values}`, 60, 610)
    ctx.fillText(`生活: ${result.lifestyle}`, 60, 660)
    
    ctx.textAlign = 'center'
    ctx.font = '20px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.fillText('🌟 星运指南', SHARE_WIDTH / 2, SHARE_HEIGHT - 30)
    
    return await saveCanvasToImage(canvas)
  } catch (error) {
    console.error('配对分享失败:', error)
    Taro.showToast({
      title: '生成分享图失败',
      icon: 'none'
    })
    return null
  }
}

/**
 * 绘制塔罗分享卡片
 */
export async function drawTarotShareCard(
  cards: any[],
  summary: string,
  spreadName: string
) {
  try {
    const env = Taro.getEnv()
    const isMiniProgram = env === Taro.ENV_TYPE.WEAPP || env === Taro.ENV_TYPE.TT
    
    if (!isMiniProgram) {
      Taro.showToast({
        title: '分享功能仅在小程序中可用',
        icon: 'none'
      })
      return null
    }
    
    const { canvas, ctx } = await getCanvasContext()
    
    // 1. 绘制背景
    drawBackground(ctx, 'tarot')
    
    // 2. 绘制内容
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'
    
    ctx.font = 'bold 40px Arial'
    ctx.fillText('🃏 塔罗灵感', SHARE_WIDTH / 2, 120)
    
    ctx.font = '24px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)'
    ctx.fillText(`${spreadName}牌阵`, SHARE_WIDTH / 2, 160)
    
    ctx.fillStyle = '#ffd700'
    cards.forEach((card, index) => {
      const x = 130 + index * 170
      ctx.font = 'bold 40px Arial'
      ctx.fillText(card.symbol || '🃏', x, 260)
      
      ctx.font = '20px Arial'
      ctx.fillStyle = '#ffffff'
      ctx.fillText(card.name, x, 300)
      ctx.fillText(card.reversed ? '逆位' : '正位', x, 330)
      ctx.fillStyle = '#ffd700'
    })
    
    if (summary) {
      ctx.textAlign = 'left'
      ctx.font = '24px Arial'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
      
      let y = 400
      const maxWidth = SHARE_WIDTH - 120
      const lines: string[] = []
      let currentLine = ''
      
      for (let i = 0; i < summary.length; i++) {
        const char = summary[i]
        const testLine = currentLine + char
        if (ctx.measureText(testLine).width > maxWidth) {
          lines.push(currentLine)
          currentLine = char
        } else {
          currentLine = testLine
        }
      }
      lines.push(currentLine)
      
      for (let i = 0; i < Math.min(lines.length, 6); i++) {
        ctx.fillText(lines[i], 60, y)
        y += 40
      }
    }
    
    ctx.textAlign = 'center'
    ctx.font = '20px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)'
    ctx.fillText('🌟 星运指南', SHARE_WIDTH / 2, SHARE_HEIGHT - 30)
    
    return await saveCanvasToImage(canvas)
  } catch (error) {
    console.error('塔罗分享失败:', error)
    Taro.showToast({
      title: '生成分享图失败',
      icon: 'none'
    })
    return null
  }
}

/**
 * 绘制塔罗PK结果分享卡片
 */
export async function drawTarotPkShareCard(result: any) {
  try {
    const env = Taro.getEnv()
    const isMiniProgram = env === Taro.ENV_TYPE.WEAPP || env === Taro.ENV_TYPE.TT

    if (!isMiniProgram) {
      Taro.showToast({
        title: '分享功能仅在小程序中可用',
        icon: 'none',
      })
      return null
    }

    const { canvas, ctx } = await getCanvasContext()
    drawBackground(ctx, 'tarot')

    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'

    ctx.font = 'bold 40px Arial'
    ctx.fillText('⚔️ 塔罗好友PK', SHARE_WIDTH / 2, 120)

    ctx.font = '24px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)'
    ctx.fillText(result.challenge?.spreadLabel || 'PK对局', SHARE_WIDTH / 2, 165)

    ctx.fillStyle = '#ffffff'
    ctx.font = 'bold 32px Arial'
    ctx.fillText(result.challenge?.challengerName || '挑战方', 180, 260)
    ctx.fillText(result.responderName || '应战方', SHARE_WIDTH - 180, 260)

    ctx.font = 'bold 64px Arial'
    ctx.fillStyle = '#ffd700'
    ctx.fillText(String(result.challenge?.score || 0), 180, 360)
    ctx.fillText(String(result.responderScore || 0), SHARE_WIDTH - 180, 360)

    ctx.font = 'bold 26px Arial'
    ctx.fillStyle = '#ffffff'
    ctx.fillText('VS', SHARE_WIDTH / 2, 330)

    ctx.font = 'bold 30px Arial'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(result.winnerName === '平局' ? '本轮平局' : `${result.winnerName} 胜出`, SHARE_WIDTH / 2, 460)

    if (result.summary) {
      ctx.textAlign = 'left'
      ctx.font = '24px Arial'
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)'

      let y = 560
      const maxWidth = SHARE_WIDTH - 120
      const lines: string[] = []
      let currentLine = ''

      for (let i = 0; i < result.summary.length; i++) {
        const char = result.summary[i]
        const testLine = currentLine + char
        if (ctx.measureText(testLine).width > maxWidth) {
          lines.push(currentLine)
          currentLine = char
        } else {
          currentLine = testLine
        }
      }
      lines.push(currentLine)

      for (let i = 0; i < Math.min(lines.length, 7); i++) {
        ctx.fillText(lines[i], 60, y)
        y += 40
      }
    }

    ctx.textAlign = 'center'
    ctx.font = '20px Arial'
    ctx.fillStyle = 'rgba(255, 255, 255, 0.52)'
    ctx.fillText('🌟 星运指南', SHARE_WIDTH / 2, SHARE_HEIGHT - 30)

    return await saveCanvasToImage(canvas)
  } catch (error) {
    console.error('塔罗PK分享失败:', error)
    Taro.showToast({
      title: '生成分享图失败',
      icon: 'none',
    })
    return null
  }
}

/**
 * 保存Canvas到图片
 */
function saveCanvasToImage(canvas: any): Promise<string> {
  return new Promise((resolve, reject) => {
    try {
      Taro.canvasToTempFilePath({
        canvas,
        fileType: 'png',
        quality: 0.9,
        success: (res: any) => {
          resolve(res.tempFilePath)
        },
        fail: (err: any) => {
          console.error('保存失败:', err)
          reject(err)
        }
      })
    } catch (error) {
      reject(error)
    }
  })
}

/**
 * 保存图片到相册
 */
export async function saveImageToAlbum(filePath: string) {
  try {
    await Taro.saveImageToPhotosAlbum({
      filePath
    })
    
    Taro.showToast({
      title: '已保存到相册',
      icon: 'success'
    })
  } catch (error: any) {
    console.error('保存相册失败:', error)
    
    if (error.errMsg?.includes('auth')) {
      Taro.showModal({
        title: '需要授权',
        content: '请授权保存到相册',
        showCancel: false,
        success: () => {
          Taro.openSetting()
        }
      })
    } else {
      Taro.showToast({
        title: '保存失败',
        icon: 'none'
      })
    }
  }
}
