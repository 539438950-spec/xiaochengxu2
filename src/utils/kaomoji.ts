// 颜文字库
const KAOMOJIS = {
  happy: ['(◕‿◕✿)', '(◠‿◠)', '(◕ᴗ◕✿)', '(✿◠‿◠)', '(◍•ᴗ•◍)', '♪(´∇`*)', 'ヾ(・∀・)ﾉ', '(´｡• ᵕ •｡)'],
  love: ['(｡♥‿♥｡)', '(♥ω♥*)', '(❤ω❤)', '(´♡‿♡`)', '( ˘ ³˘)♥', 'ฅ(=^･^=)ฅ', '(๑>◡<๑)', '(｡･ω･｡)'],
  calm: ['( ´･ᴗ･` )', '(´･_･`)', '(・∀・)', '(◡‿◡)', '(・ω・)', '(￣▽￣)', '(￣ー￣)', '(￣︶￣)'],
  energetic: ['(≧∇≦)/', 'ヾ(≧▽≦*)o', '(ノ>ω<)ノ', '(ノ*°▽°*)', '(∩❛ڡ❛∩)', '(ง •̀_•́)ง', 'ヾ(≧∇≦*)ゝ', '(๑•̀ㅂ•́)و✧'],
  gentle: ['(´｡• ᵕ •｡`)', '(｡･ω･｡)', '(◍•ᴗ•◍)', '(◡‿◡✿)', '(✿◠‿◠)', '(◕ᴗ◕✿)', '(´･ᴗ･`)', '(◠‿◕)'],
  lucky: ['ヾ(≧∇≦*)ゝ', '(ノ>ω<)ノ', '(๑>◡<๑)', '(✧ω✧)', '(◕‿◕)ノ', '☆*:.｡.o(≧▽≦)o.｡.:*☆', 'ヾ(◍•ᴗ•◍)ゝ', '(・∀・)ノ゛']
}

// 正文emoji装饰库（超丰富！）
const TEXT_EMOJIS = {
  overall: [
    '🌟', '✨', '⭐', '🔮', '🎯', '🌈', '💫', '🌸', '💖', '💝',
    '🌙', '☀️', '🌺', '🌻', '💮', '🎀', '🦋', '🐱', '🐶', '🐰',
    '🍀', '🍭', '🍬', '🎈', '🎊', '🎉', '🎁', '🎂', '🍰', '🧁',
    '☕', '🍵', '🌸', '🌷', '🌼', '💐', '🐝', '🐞', '🦄', '🐥',
    '✨', '💫', '⭐', '🌟', '🌠', '🌌', '🎆', '🎇', '💎', '💍'
  ],
  love: [
    '💕', '💞', '💓', '💗', '💖', '💝', '🥰', '💘', '💌', '❤️',
    '💙', '💜', '💛', '💚', '🧡', '🖤', '🤍', '🤎', '❣️', '💕',
    '💝', '💗', '💓', '🥺', '😊', '😌', '🤗', '😘', '😚',
    '😙', '🥰', '😻', '🙈', '🙉', '🙊', '🌸', '🌷', '🌺', '🌹',
    '🌻', '🌼', '💐', '🍓', '🍒', '🍑', '🍭', '🍬', '🧁', '🍰',
    '🎂', '🎁', '🎈', '🎀', '🦋', '🐱', '🐶', '🐰', '🐻', '🐼'
  ],
  career: [
    '💼', '🎯', '⭐', '✨', '🚀', '💪', '🔥', '🌟', '💡', '📈',
    '📊', '📚', '✍️', '🖊️', '📝', '📋', '📌', '📎', '🖇️', '🖇️',
    '🗂️', '📁', '📂', '🗃️', '🗄️', '🗄️', '💻', '⌨️', '🖥️', '🖨️',
    '🖲️', '🎯', '💪', '🏃', '🏃‍♀️', '🏃‍♂️', '🚴', '🚴‍♀️', '🚴‍♂️',
    '🏆', '🥇', '🥈', '🥉', '🏅', '🎖️', '🎗️', '👏', '👍', '🙌',
    '✊', '🤜', '🤛', '💯', '🔥', '💥', '⚡', '🌟', '✨', '🎆',
    '🎇', '🎉', '🎊', '🎁', '🎀', '🏠', '🏢', '🏬', '🏭', '🏗️'
  ],
  wealth: [
    '💰', '💎', '🎁', '🍀', '⭐', '🌟', '✨', '💵', '💴', '💶',
    '💷', '🪙', '💸', '💰', '🪙', '🏧', '🏦', '🏛️', '💳', '💴',
    '🏆', '🥇', '🎁', '🎊', '🎉', '🎈', '🎀', '🎂', '🍰', '🧁',
    '🍭', '🍬', '🍫', '🍩', '🍪', '🍰', '🍕', '🍔', '🍟', '🌭',
    '🍿', '🍱', '🍣', '🍤', '🍥', '🍦', '🍧', '🍨', '🍩', '🍪',
    '🎯', '🎲', '🃏', '♠️', '♥️', '♣️', '♦️', '🎴', '🎭', '🎪',
    '🎠', '🎡', '🎢', '🎪', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼',
    '🎹', '🎺', '🎸', '🪕', '🎻', '🏠', '🏡', '🏘️', '🏚️', '🏗️'
  ],
  health: [
    '🌱', '🍀', '🌸', '🌺', '☀️', '💧', '🌿', '🍃', '🌵', '🌴',
    '🌲', '🌳', '🌴', '🌵', '🌷', '🌻', '🌼', '🌽', '🍅', '🍆',
    '🥬', '🥦', '🥒', '🌶️', '🧄', '🧅', '🥕', '🌽', '🍠', '🥔',
    '🍎', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓', '🍒', '🍑', '🍍',
    '🥝', '🥥', '🥑', '🍅', '🥜', '🌰', '🥔', '🍠', '🌽', '🍯',
    '🧃', '🥛', '☕', '🍵', '🫖', '🧊', '💧', '🌊', '🏊', '🏃',
    '🚴', '🧘', '🧘‍♀️', '🧘‍♂️', '🧎', '🧎‍♀️', '🧎‍♂️', '🏃', '🏃‍♀️',
    '🏃‍♂️', '🚶', '🚶‍♀️', '🚶‍♂️', '🏋️', '🏋️‍♀️', '🏋️‍♂️', '🤸', '🤸‍♀️',
    '🤸‍♂️', '⛹️', '⛹️‍♀️', '⛹️‍♂️', '🏀', '⚽', '🏈', '⚾', '🥎', '🎾'
  ],
  compatibility: [
    '💕', '💞', '💓', '💗', '💖', '💝', '🥰', '💘', '💌', '❤️',
    '🌸', '🌷', '🌺', '🌹', '🌻', '🌼', '💐', '🍓', '🍒', '🍑',
    '🦋', '🐱', '🐶', '🐰', '🐻', '🐼', '🥳', '😘', '😚', '😙',
    '🎈', '🎀', '🎁', '🎂', '🍰', '🧁', '🍭', '🍬', '✨', '💫',
    '⭐', '🌟', '💎', '💍', '💒', '👰', '🤵', '💑', '👩‍❤️‍👨',
    '👨‍❤️‍👨', '👩‍❤️‍👩', '💏', '💋', '💌', '💐', '🌸', '🌺', '🌻'
  ],
  tarot: [
    '🃏', '✨', '🌟', '⭐', '🔮', '🌙', '☀️', '🌌', '🌠', '🎆',
    '🎇', '💫', '🌸', '🌺', '🌻', '🌷', '🌼', '💐', '🦋', '🐱',
    '🐶', '🐰', '🐦', '🦜', '🐝', '🐞', '🦉', '🦊', '🐺', '🐻',
    '🍀', '🍁', '🍂', '🍃', '🌿', '🌱', '🌲', '🌳', '🌴', '🌵',
    '🌊', '🌅', '🌄', '🌈', '☁️', '🌤️', '⛈️', '🌦️', '🌧️', '🌨️',
    '❄️', '⛄', '☃️', '🔥', '💧', '🌬️', '🌍', '🌎', '🌏', '🌕',
    '🌖', '🌗', '🌘', '🌑', '🌒', '🌓', '🌔', '🌝', '🌚', '🌛', '🌜'
  ]
}

// 运势类型对应的颜文字风格
const FORTUNE_KAOMOJI_THEME = {
  overall: 'happy',
  love: 'love',
  career: 'energetic',
  wealth: 'lucky',
  health: 'gentle'
}

// 运势类型对应的 emoji 前缀
const FORTUNE_TITLE_EMOJI = {
  overall: '🔮',
  love: '💞',
  career: '✨',
  wealth: '💸',
  health: '🌱'
}

/**
 * 获取带 emoji 的运势标题
 * @param type 运势类型
 * @param title 原本标题
 * @returns 带 emoji 的标题
 */
export function getFortuneTitleWithEmoji(type: keyof typeof FORTUNE_TITLE_EMOJI, title: string): string {
  const emoji = FORTUNE_TITLE_EMOJI[type] || '✨'
  return `${emoji} ${title}`
}

/**
 * 确定性哈希：同样的字符串永远返回相同的 0-1 浮点数
 */
function deterministicHash(str: string): number {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + ch
    hash |= 0 // Convert to 32bit integer
  }
  return (Math.abs(hash) % 10000) / 10000
}

/**
 * 给正文内容添加均匀分布的emoji装饰
 * 使用固定间距策略：每2~3句话插入1个emoji，保证视觉均匀
 * 颜文字多样性保留，同一个文案永远得到同样的emoji
 */
export function addEmojiToText(text: string, type: keyof typeof TEXT_EMOJIS): string {
  // 空文案兜底：返回占位提示
  if (!text || text.trim() === '') return '⭐ 文案正在赶来中，请稍候...'

  let result = text.trim()
  const list = TEXT_EMOJIS[type] || TEXT_EMOJIS.overall

  // 收集所有断句位置
  const breakPoints: Array<{ pos: number; len: number; punc: string; space: string }> = []
  const regex = /([。！？.!?；;])(\s*)/g
  let match
  let idx = 0
  while ((match = regex.exec(result)) !== null) {
    breakPoints.push({ pos: match.index, len: match[0].length, punc: match[1], space: match[2] })
    idx++
  }

  if (breakPoints.length === 0) {
    // 无断句的短文案：在末尾加一个emoji
    const emojiIdx = Math.floor(deterministicHash(type + text + 'tail') * list.length)
    return `${result} ${list[emojiIdx]}`
  }

  // 均匀间距：每隔 2~3 个断句插入1个emoji
  const step = breakPoints.length <= 3 ? 2 : 3
  let inserted = 0

  // 从后往前替换，避免位置偏移
  for (let i = breakPoints.length - 1; i >= 0; i--) {
    if (i % step === 0) {
      const bp = breakPoints[i]
      const seed = deterministicHash(type + text + String(i))
      const emoji = list[Math.floor(seed * list.length)]
      const before = result.substring(0, bp.pos + bp.punc.length)
      const after = result.substring(bp.pos + bp.len)
      result = before + ' ' + emoji + ' ' + after
      inserted++
    }
  }

  // 如果一个emoji都没插入（极端情况），在末尾追加一个
  if (inserted === 0) {
    const emojiIdx = Math.floor(deterministicHash(type + text + 'end') * list.length)
    result = result + ' ' + list[emojiIdx]
  }

  return result
}

/**
 * 给文案添加可爱的颜文字
 * @param text 原本文案
 * @param type 运势类型: overall|love|career|wealth|health
 * @param position 颜文字位置: start|end|both，默认 end
 * @returns 添加了颜文字的文案
 */
export function addKaomojiToText(text: string, type: keyof typeof FORTUNE_KAOMOJI_THEME, position: 'start' | 'end' | 'both' = 'end'): string {
  if (!text || text.trim() === '') return text

  const theme = FORTUNE_KAOMOJI_THEME[type] || 'happy'
  const kaomojiList = KAOMOJIS[theme]
  
  // 基于文案内容确定性选择颜文字，同一个文案永远得到同样的结果
  const kaomoji = kaomojiList[Math.floor(deterministicHash(text + type) * kaomojiList.length)]
  
  const trimmedText = text.trim()
  
  switch (position) {
    case 'start':
      return `${kaomoji} ${trimmedText}`
    case 'both':
      return `${kaomoji} ${trimmedText} ${kaomoji}`
    case 'end':
    default:
      return `${trimmedText} ${kaomoji}`
  }
}

/**
 * 给运势内容对象添加颜文字
 * @param content 运势内容对象或字符串
 * @param type 运势类型
 * @returns 添加了颜文字的内容
 */
export function addKaomojiToContent(
  content: string | { analysis?: string; suggestion?: string } | null | undefined,
  type: keyof typeof FORTUNE_KAOMOJI_THEME
): string | { analysis?: string; suggestion?: string } {
  if (!content) return ''
  
  if (typeof content === 'string') {
    return addKaomojiToText(content, type)
  }
  
  const result: { analysis?: string; suggestion?: string } = {}
  if (content.analysis) {
    result.analysis = addKaomojiToText(content.analysis, type, 'end')
  }
  if (content.suggestion) {
    result.suggestion = addKaomojiToText(content.suggestion, type, 'end')
  }
  return result
}