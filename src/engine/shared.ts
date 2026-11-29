import { computerPick, outcomes, roleReport } from '../data/rules'
import type { Outcome } from '../data/rules'
import { M_KEYS, ROLE_ORDER, START_MAIN } from '../data/shared'
import type { MState, RoleId, SState, Story } from '../data/shared'
import { S_KEYS } from '../data/shared'

const clamp = (n: number) => Math.max(0, Math.min(10, n))

export interface HistoryEntry {
  roundIndex: number
  /** 這一輪的主角 */
  roleId: RoleId
  optionIndex: 0 | 1 | 2
  byPlayer: boolean
}

export interface SharedGame {
  storyId: string
  roleId: RoleId
  /** 這一局有出場的角色（玩家 ＋ 3～7 位電腦角色） */
  cast: RoleId[]
  state: MState
  /** 共同購買才有：供貨／交期／人力／信任 */
  detail?: SState
  history: HistoryEntry[]
}

/** 每局出場：各輪主角必定出場，其餘角色隨機加入；玩家自己一定在。 */
export function drawCast(story: Story, roleId: RoleId, rand: () => number = Math.random): RoleId[] {
  const lead = story.rounds.map((r) => r.roleId)
  const pool = ROLE_ORDER.filter((id) => !lead.includes(id) && id !== roleId)
  const extra = pool
    .map((id) => ({ id, k: rand() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, Math.floor(rand() * (pool.length + 1)))
    .map((x) => x.id)
  return ROLE_ORDER.filter((id) => lead.includes(id) || id === roleId || extra.includes(id))
}

export function newSharedGame(story: Story, roleId: string, cast?: RoleId[]): SharedGame {
  const id = roleId as RoleId
  return {
    storyId: story.id,
    roleId: id,
    cast: cast ?? drawCast(story, id),
    state: { ...START_MAIN },
    detail: story.startDetail ? { ...story.startDetail } : undefined,
    history: [],
  }
}

export const applyMain = (s: MState, e: MState): MState => {
  const out = { ...s }
  for (const k of M_KEYS) out[k] = clamp(s[k] + e[k])
  return out
}

const applyDetail = (s: SState, e: SState): SState => {
  const out = { ...s }
  for (const k of S_KEYS) out[k] = clamp(s[k] + e[k])
  return out
}

/** 玩家是不是這一輪的主角，或同輪的其他角色 */
export const playerInRound = (story: Story, roundIndex: number, roleId: RoleId): boolean =>
  story.rounds[roundIndex].roleId === roleId || Boolean(story.rounds[roundIndex].co?.[roleId])

/** 結算第 roundIndex 輪：玩家所在的那一輪用玩家的選擇，其他輪用規則。 */
export function resolveRound(story: Story, g: SharedGame, roundIndex: number, playerPick?: 0 | 1 | 2): SharedGame {
  const r = story.rounds[roundIndex]
  const byPlayer = playerInRound(story, roundIndex, g.roleId)
  const pick = byPlayer ? (playerPick ?? 1) : computerPick(roundIndex, g.state)
  const o = r.options[pick]
  return {
    ...g,
    state: applyMain(g.state, o.effect),
    detail: g.detail && o.detail ? applyDetail(g.detail, o.detail) : g.detail,
    history: [...g.history, { roundIndex, roleId: r.roleId, optionIndex: pick, byPlayer }],
  }
}

export const decideOutcome = (s: MState): Outcome => outcomes.find((o) => o.test(s)) as Outcome

export function describeRole(roleId: RoleId, s: MState): string {
  const r = roleReport[roleId]
  const avg = (s[r.keys[0]] + s[r.keys[1]]) / 2
  return avg >= 6.5 ? r.high : avg <= 4 ? r.low : r.mid
}
