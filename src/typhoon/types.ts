import type { MState } from '../data/shared'
import type { PixelLook } from '../types'

/** 颱風故事：出場的人。小農、經營者不取名；其他人用名字。 */
export interface Person {
  id: string
  /** 畫面上顯示的名字 */
  name: string
  /** 所屬群體 */
  group: GroupId
  look: PixelLook
}

export type GroupId = 'farmer' | 'manager' | 'member' | 'student' | 'worker' | 'parent' | 'retiree' | 'cafe'

export interface Group {
  id: GroupId
  name: string
  /** 和合作社的關係 */
  relation: string
  /** 有沒有表決權 */
  vote: boolean
  /** 抽中這個群體時，玩家扮演的人 */
  person: string
  /** 第一階段是否已有完整故事 */
  playable: boolean
}

export type Bg = 'night' | 'field' | 'phone' | 'talk' | 'cafe' | 'door'

/** 能被說服的有票者 */
export type VoterId = 'manager' | 'abin' | 'laolin' | 'xiaowen'
export type Stance = Partial<Record<VoterId, number>>

/** 劇本節點：旁白／對話、互動點、點場景物件、說服戰 */
export type Node =
  | { k: 'bg'; bg: Bg; cast?: string[]; phoneTitle?: string }
  | { k: 'say'; who?: string; text: string }
  | { k: 'pick'; prompt: string; opts: { text: string; then: Node[]; stance?: Stance }[] }
  | { k: 'tap'; prompt: string; items: { label: string; x: number; y: number; then: Node[] }[] }
  | { k: 'persuade' }

export interface PersuadeOption {
  text: string
  /** 態度變化：最有效 +2、普通 +1、不對 -1 */
  delta: number
  reply: string
}

export interface VoterConfig {
  id: VoterId
  /** 這個人最在意什麼（他丟出的顧慮） */
  concern: string
  /** 一開始的態度 -2..2 */
  start: number
  options: [PersuadeOption, PersuadeOption, PersuadeOption]
}

export interface Ally {
  id: string
  label: string
  line: string
}

export interface OutcomeDef {
  id: 'carry' | 'study' | 'alone'
  title: string
  story: string
  state: MState
}

export interface ProtagonistStory {
  /** 玩家扮演的群體 */
  group: GroupId
  title: string
  tagline: string
  /** 起：從颱風夜到說出口之前 */
  nodes: Node[]
  /** 聊聊現場開場之後，玩家第一次開口 */
  speak: Node[]
  voters: VoterConfig[]
  ally: Ally
  /** 結局：三種 */
  outcomes: Record<OutcomeDef['id'], OutcomeDef>
  /** 說服結束後，每位有票者的最後一句（同意／還沒） */
  reactions: Record<VoterId, [string, string]>
  /** 聊聊場上固定的其他人（不含有票者、小農與選用的路人） */
  castExtra: string[]
}

export interface TyphoonResult {
  group: GroupId
  storyTitle: string
  outcome: OutcomeDef
  state: MState
  log: { who: string; text: string }[]
  reactions: { who: string; text: string }[]
  exp: number
  agree: number
}
