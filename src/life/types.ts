import type { MState, RoleId } from '../data/shared'

export type EventKind = 'vote' | 'alloc' | 'crisis'

export const KIND_LABEL: Record<EventKind, string> = { vote: '投票', alloc: '資源分配', crisis: '危機處理' }

/** 三種玩法共用的結算：影響報告用 */
export interface LifeResult {
  eventId: string
  kind: EventKind
  title: string
  outcomeTitle: string
  outcomeStory: string
  state: MState
  /** 這件事怎麼發生：每一條是「誰：說了什麼／做了什麼」 */
  lines: { who: string; text: string }[]
  /** 每位出場角色最後的反應 */
  reactions: { roleId: RoleId; text: string }[]
  /** 這局得到的說服經驗值（沒有就是 0） */
  exp: number
}

export const clamp10 = (n: number) => Math.max(0, Math.min(10, Math.round(n)))
