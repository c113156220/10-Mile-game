import { computerPick, outcomes, roleReport, ROLE_ORDER, rounds, START_STATE } from '../data/shared'
import type { Outcome, RoleId, SState } from '../data/shared'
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
  roleId: RoleId
  /** 這一局有出場的角色（玩家 ＋ 3～7 位電腦角色） */
  cast: RoleId[]
  state: SState
  history: HistoryEntry[]
}

/** 四個主角每局一定出場；其他四位（上班族、家長、退休居民、大學生）隨機 0～4 位加入。玩家自己一定在。 */
export function drawCast(roleId: RoleId, rand: () => number = Math.random): RoleId[] {
  const lead = rounds.map((r) => r.roleId)
  const pool = ROLE_ORDER.filter((id) => !lead.includes(id) && id !== roleId)
  const extra = pool
    .map((id) => ({ id, k: rand() }))
    .sort((a, b) => a.k - b.k)
    .slice(0, Math.floor(rand() * (pool.length + 1)))
    .map((x) => x.id)
  return ROLE_ORDER.filter((id) => lead.includes(id) || id === roleId || extra.includes(id))
}

export function newSharedGame(roleId: string, cast?: RoleId[]): SharedGame {
  const id = roleId as RoleId
  return { roleId: id, cast: cast ?? drawCast(id), state: { ...START_STATE }, history: [] }
}

export const applyEffect = (s: SState, e: SState): SState => {
  const out = { ...s }
  for (const k of S_KEYS) out[k] = clamp(s[k] + e[k])
  return out
}

/** 玩家是不是這一輪的主角，或同輪的其他角色 */
export const playerInRound = (roundIndex: number, roleId: RoleId): boolean =>
  rounds[roundIndex].roleId === roleId || Boolean(rounds[roundIndex].co?.[roleId])

/** 結算第 roundIndex 輪：玩家自己的回合用玩家的選擇，其他回合用規則。 */
export function resolveRound(g: SharedGame, roundIndex: number, playerPick?: 0 | 1 | 2): SharedGame {
  const r = rounds[roundIndex]
  const byPlayer = playerInRound(roundIndex, g.roleId)
  const pick = byPlayer ? (playerPick ?? 1) : computerPick(roundIndex, g.state)
  return {
    ...g,
    state: applyEffect(g.state, r.options[pick].effect),
    history: [...g.history, { roundIndex, roleId: r.roleId, optionIndex: pick, byPlayer }],
  }
}

export const decideOutcome = (s: SState): Outcome => outcomes.find((o) => o.test(s)) as Outcome

export function describeRole(roleId: RoleId, s: SState): string {
  const r = roleReport[roleId]
  const avg = (s[r.keys[0]] + s[r.keys[1]]) / 2
  return avg >= 6.5 ? r.high : avg <= 4 ? r.low : r.mid
}
