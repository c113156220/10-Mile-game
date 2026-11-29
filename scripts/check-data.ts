/**
 * 資料檢查：npm run check（期末版：共同事件 × 四位角色 × 四輪）
 * 1. 四輪的角色都存在且可玩、每輪 3 個選項、選項 A/B/C
 * 2. 每個選項都有改變共同狀態、文字不為空
 * 3. 窮舉：每個角色的 3 種選擇，印出共同結果；確認每個角色至少有 2 種結果、整體 3 種以上
 */
import { roleIntros, rounds } from '../src/data/shared'
import { roles } from '../src/data/roles'
import { day1Intros, scenes } from '../src/data/day1'
import { resolveScene } from '../src/engine/day'
import { START_STATE } from '../src/data/shared'
import { decideOutcome, newSharedGame, resolveRound } from '../src/engine/shared'

let errors = 0
const fail = (m: string) => {
  console.error(m)
  errors++
}

rounds.forEach((r, i) => {
  const role = roles.find((x) => x.id === r.roleId)
  if (!role || !role.playable) fail(`第 ${i + 1} 輪角色 ${r.roleId} 不存在或不可玩`)
  if (!roleIntros[r.roleId]) fail(`${r.roleId} 缺少開場文字`)
  if (r.options.length !== 3) fail(`第 ${i + 1} 輪選項不是 3 個`)
  r.options.forEach((o, k) => {
    if (o.id !== 'ABC'[k]) fail(`第 ${i + 1} 輪選項編號錯誤`)
    if (!o.text || !o.result) fail(`第 ${i + 1} 輪 ${o.id} 文字缺漏`)
    if (Object.values(o.effect).every((v) => v === 0)) fail(`第 ${i + 1} 輪 ${o.id} 沒有改變任何狀態`)
  })
})

const all = new Set<string>()
for (const r of rounds) {
  const seen = new Set<string>()
  const line: string[] = []
  for (const pick of [0, 1, 2] as const) {
    let g = newSharedGame(r.roleId)
    rounds.forEach((_, i) => {
      g = resolveRound(g, i, r.roleId === rounds[i].roleId ? pick : undefined)
    })
    const o = decideOutcome(g.state)
    seen.add(o.id)
    all.add(o.id)
    line.push(`${'ABC'[pick]}→${o.title}`)
  }
  console.log(`${r.roleId}：${line.join('、')}`)
  if (seen.size < 2) fail(`${r.roleId} 的三種選擇只會得到同一種結果`)
}
console.log(`整體可得到 ${all.size} 種共同結果`)
if (all.size < 3) fail('整體共同結果少於 3 種')

// 第 1 天（8 角色版）
const day1Roles = scenes.flatMap((s) => s.roleIds)
if (new Set(day1Roles).size !== 8 || day1Roles.length !== 8) fail('第 1 天的 8 個角色沒有各出現一次')
if (!scenes.some((s) => s.roleIds.length >= 3)) fail('第 1 天沒有 3 人以上的場景')
for (const s of scenes) {
  for (const id of s.roleIds) {
    if (!day1Intros[id]) fail(`${id} 缺少第 1 天開場文字`)
    const opts = s.options[id]
    if (!opts || opts.some((t) => !t)) fail(`場景 ${s.id} 的 ${id} 選項缺漏`)
    for (const k of [0, 1, 2] as const) if (!s.reactions[k][id]) fail(`場景 ${s.id} 立場 ${k} 缺少 ${id} 的回應`)
  }
  s.effects.forEach((e, k) => {
    if (Object.values(e).every((v) => v === 0)) fail(`場景 ${s.id} 立場 ${k} 沒有改變任何狀態`)
  })
}
for (const id of day1Roles) {
  const ends: string[] = []
  for (const pick of [0, 1, 2] as const) {
    let st = { ...START_STATE }
    for (const s of scenes) st = resolveScene(st, s, id, pick).state
    ends.push(`${pick}→供${st.supply}交${st.delivery}人${st.labor}信${st.trust}`)
  }
  console.log(`第 1 天 ${id}：${ends.join('、')}`)
}

if (errors) throw new Error(`共 ${errors} 個問題`)
console.log('資料檢查通過')
