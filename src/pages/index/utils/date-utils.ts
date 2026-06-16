const WEEK_DAYS = ['周日', '周一', '周二', '周三', '周四', '周五', '周六']

export function formatDateStr(date: Date): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export function formatDisplayDate(date: Date): string {
  return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${WEEK_DAYS[date.getDay()]}`
}

export function getNaturalMonthStart(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1)
}

export function getNaturalMonthEnd(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth() + 1, 0)
}

export function getNaturalWeekStart(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  return new Date(d.getFullYear(), d.getMonth(), diff)
}

export function getNaturalWeekEnd(date: Date): Date {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? 0 : 7)
  return new Date(d.getFullYear(), d.getMonth(), diff)
}

export function formatDateRange(startDate: Date, endDate: Date): string {
  const startY = startDate.getFullYear()
  const startM = startDate.getMonth() + 1
  const startD = startDate.getDate()
  const endY = endDate.getFullYear()
  const endM = endDate.getMonth() + 1
  const endD = endDate.getDate()

  if (startY === endY && startM === endM) {
    return `${startY}年${startM}月${startD}日 - ${endD}日`
  }

  if (startY === endY) {
    return `${startY}年${startM}月${startD}日 - ${endM}月${endD}日`
  }

  return `${startY}年${startM}月${startD}日 - ${endY}年${endM}月${endD}日`
}

