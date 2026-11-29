/** 圖鑑進度：只存在本機瀏覽器，不需帳號（簡報第 16～17 頁）。讀寫失敗時不影響遊戲。 */
const KEY = 'shili-life-v2'

export interface Saved {
  roles: string[]
  /** 格式：故事編號:結果編號 */
  outcomes: string[]
  stories: string[]
}

function read(): Saved {
  try {
    const raw = window.localStorage.getItem(KEY)
    if (raw) {
      const d = JSON.parse(raw)
      const arr = (x: unknown) => (Array.isArray(x) ? (x as string[]) : [])
      return { roles: arr(d.roles), outcomes: arr(d.outcomes), stories: arr(d.stories) }
    }
  } catch {
    // 忽略
  }
  return { roles: [], outcomes: [], stories: [] }
}

export function recordPlay(storyId: string, roleId: string, outcomeId: string): Saved {
  const s = read()
  const key = `${storyId}:${outcomeId}`
  if (!s.roles.includes(roleId)) s.roles.push(roleId)
  if (!s.stories.includes(storyId)) s.stories.push(storyId)
  if (!s.outcomes.includes(key)) s.outcomes.push(key)
  try {
    window.localStorage.setItem(KEY, JSON.stringify(s))
  } catch {
    // 忽略
  }
  return s
}
