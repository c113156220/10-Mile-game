/**
 * 資料檢查：npm run check（期末版：共同事件 × 8 位角色 × 四輪）
 * 1. 每輪的主角與同輪角色都存在且可玩、每輪 3 個選項、選項 A/B/C
 * 2. 8 個角色都至少在一輪出現，同輪角色的選項與回應各 3 句
 * 3. 窮舉：每個角色的 3 種選擇，印出共同結果；確認每個角色至少有 2 種結果、整體 3 種以上
 */
import { roleIntros, roleReport, ROLE_ORDER, rounds } from '../src/data/shared'
import { roles } from '../src/data/roles'
import { decideOutcome, drawCast, newSharedGame, playerInRound, resolveRound } from '../src/engine/shared'

let errors = 0
const fail = (m: string) => {
  console.error(m)
  errors++
}

rounds.forEach((r, i) => {
  const role = roles.find((x) => x.id === r.roleId)
  if (!role || !role.playable) fail(`第 ${i + 1} 輪角色 ${r.roleId} 不存在或不可玩`)
  if (r.options.length !== 3) fail(`第 ${i + 1} 輪選項不是 3 個`)
  r.options.forEach((o, k) => {
    if (o.id !== 'ABC'[k]) fail(`第 ${i + 1} 輪選項編號錯誤`)
    if (!o.text || !o.result) fail(`第 ${i + 1} 輪 ${o.id} 文字缺漏`)
    if (Object.values(o.effect).every((v) => v === 0)) fail(`第 ${i + 1} 輪 ${o.id} 沒有改變任何狀態`)
  })
  for (const [id, co] of Object.entries(r.co ?? {})) {
    if (!roles.find((x) => x.id === id)) fail(`第 ${i + 1} 輪同輪角色 ${id} 不存在`)
    if (!co || !co.prompt || co.options.some((t) => !t) || co.reactions.some((t) => !t)) fail(`第 ${i + 1} 輪 ${id} 的文字缺漏`)
  }
})

for (const id of ROLE_ORDER) {
  if (!roleIntros[id]) fail(`${id} 缺少開場文字`)
  if (!roleReport[id]) fail(`${id} 缺少報告文字`)
  if (!rounds.some((_, i) => playerInRound(i, id))) fail(`${id} 沒有出現在任何一輪`)
}

// 隨機出場：每局 3～7 位電腦角色（含玩家共 4～8 位），玩家一定在
for (const id of ROLE_ORDER) {
  for (let t = 0; t < 200; t++) {
    const cast = drawCast(id)
    if (!cast.includes(id)) fail(`${id} 的出場名單沒有玩家自己`)
    if (cast.length - 1 < 3 || cast.length - 1 > 7) fail(`${id} 的電腦角色數 ${cast.length - 1} 不在 3～7`)
  }
}

const all = new Set<string>()
for (const id of ROLE_ORDER) {
  const seen = new Set<string>()
  const line: string[] = []
  for (const pick of [0, 1, 2] as const) {
    let g = newSharedGame(id, [...ROLE_ORDER])
    rounds.forEach((_, i) => {
      g = resolveRound(g, i, playerInRound(i, id) ? pick : undefined)
    })
    const o = decideOutcome(g.state)
    seen.add(o.id)
    all.add(o.id)
    line.push(`${'ABC'[pick]}→${o.title}`)
  }
  console.log(`${id}：${line.join('、')}`)
  if (seen.size < 2) fail(`${id} 的三種選擇只會得到同一種結果`)
}
console.log(`整體可得到 ${all.size} 種共同結果`)
if (all.size < 3) fail('整體共同結果少於 3 種')

if (errors) throw new Error(`共 ${errors} 個問題`)
console.log('資料檢查通過')
