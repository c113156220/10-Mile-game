/**
 * 資料檢查：npm run check（期末版：4 個故事 × 8 個角色 × 四輪）
 * 1. 每個故事：8 個角色都有開場文字、每輪主角與同輪角色存在、每輪 3 個選項、效果不為 0
 * 2. 8 個角色都至少在一輪出現；隨機出場的電腦角色數在 3～7
 * 3. 窮舉：每個故事每個角色的 3 種選擇，確認每個角色至少 2 種結果、每個故事至少 3 種結果
 */
import { roleReport, outcomes } from '../src/data/rules'
import { M_KEYS, ROLE_ORDER } from '../src/data/shared'
import { roles } from '../src/data/roles'
import { stories } from '../src/data/stories'
import { decideOutcome, drawCast, newSharedGame, playerInRound, resolveRound } from '../src/engine/shared'

let errors = 0
const fail = (m: string) => {
  console.error(m)
  errors++
}

for (const id of ROLE_ORDER) if (!roleReport[id]) fail(`${id} 缺少報告文字`)

for (const st of stories) {
  const tag = `【${st.title}】`
  if (st.rounds.length !== 4) fail(`${tag}不是 4 輪`)
  for (const id of ROLE_ORDER) {
    if (!st.intros[id]) fail(`${tag}${id} 缺少開場文字`)
    if (!st.rounds.some((_, i) => playerInRound(st, i, id))) fail(`${tag}${id} 沒有出現在任何一輪`)
  }
  st.rounds.forEach((r, i) => {
    const role = roles.find((x) => x.id === r.roleId)
    if (!role || !role.playable) fail(`${tag}第 ${i + 1} 輪角色 ${r.roleId} 不存在或不可玩`)
    if (r.options.length !== 3) fail(`${tag}第 ${i + 1} 輪選項不是 3 個`)
    r.options.forEach((o, k) => {
      if (o.id !== 'ABC'[k]) fail(`${tag}第 ${i + 1} 輪選項編號錯誤`)
      if (!o.text || !o.result) fail(`${tag}第 ${i + 1} 輪 ${o.id} 文字缺漏`)
      if (M_KEYS.every((key) => o.effect[key] === 0)) fail(`${tag}第 ${i + 1} 輪 ${o.id} 沒有改變任何數值`)
    })
    for (const [id, co] of Object.entries(r.co ?? {})) {
      if (!roles.find((x) => x.id === id)) fail(`${tag}第 ${i + 1} 輪同輪角色 ${id} 不存在`)
      if (!co || !co.prompt || co.options.some((t) => !t) || co.reactions.some((t) => !t)) fail(`${tag}第 ${i + 1} 輪 ${id} 的文字缺漏`)
    }
  })

  for (const id of ROLE_ORDER) {
    for (let t = 0; t < 100; t++) {
      const cast = drawCast(st, id)
      if (!cast.includes(id)) fail(`${tag}${id} 的出場名單沒有玩家自己`)
      if (cast.length - 1 < 3 || cast.length - 1 > 7) fail(`${tag}${id} 的電腦角色數 ${cast.length - 1} 不在 3～7`)
    }
  }

  const all = new Set<string>()
  for (const id of ROLE_ORDER) {
    const seen = new Set<string>()
    const line: string[] = []
    for (const pick of [0, 1, 2] as const) {
      let g = newSharedGame(st, id, [...ROLE_ORDER])
      st.rounds.forEach((_, i) => {
        g = resolveRound(st, g, i, playerInRound(st, i, id) ? pick : undefined)
      })
      const o = decideOutcome(g.state)
      seen.add(o.id)
      all.add(o.id)
      line.push(`${'ABC'[pick]}→${o.title}`)
    }
    console.log(`${tag}${id}：${line.join('、')}`)
    if (seen.size < 2) fail(`${tag}${id} 的三種選擇只會得到同一種結果`)
  }
  console.log(`${tag}可得到 ${all.size} / ${outcomes.length} 種共同結果`)
  if (all.size < 3) fail(`${tag}共同結果少於 3 種`)
}

if (errors) throw new Error(`共 ${errors} 個問題`)
console.log('資料檢查通過')
