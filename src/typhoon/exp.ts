/** 說服經驗值：只存在本機瀏覽器，不需帳號。讀寫失敗時不影響遊戲。 */
const KEY = 'shili-exp-v1'

export const LEVELS: { at: number; name: string }[] = [
  { at: 0, name: '新手社員' },
  { at: 30, name: '熟手社員' },
  { at: 80, name: '老練社員' },
  { at: 150, name: '資深社員' },
]

export function readExp(): number {
  try {
    const n = Number(window.localStorage.getItem(KEY))
    return Number.isFinite(n) && n > 0 ? n : 0
  } catch {
    return 0
  }
}

export function addExp(gain: number): number {
  const total = readExp() + gain
  try {
    window.localStorage.setItem(KEY, String(total))
  } catch {
    // 忽略
  }
  return total
}

export const levelOf = (exp: number) => [...LEVELS].reverse().find((l) => exp >= l.at) ?? LEVELS[0]
