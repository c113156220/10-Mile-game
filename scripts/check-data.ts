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
import { GROUPS, PEOPLE, STORIES, TRUNK } from '../src/typhoon/data'
import type { Node, VoterId } from '../src/typhoon/types'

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

// ===== 颱風故事 =====
const walk = (nodes: Node[], f: (n: Node) => void) =>
  nodes.forEach((n) => {
    f(n)
    if (n.k === 'pick') n.opts.forEach((o) => walk(o.then, f))
    if (n.k === 'tap') n.items.forEach((i) => walk(i.then, f))
  })
const checkWho = (nodes: Node[], tag: string) =>
  walk(nodes, (n) => {
    if (n.k === 'say' && n.who && !PEOPLE[n.who]) fail(`${tag}：找不到說話的人 ${n.who}`)
    if (n.k === 'chat') n.msgs.forEach((m) => !PEOPLE[m.who] && fail(`${tag}：群組裡找不到 ${m.who}`))
    if (n.k === 'chat' && n.msgs.length === 0) fail(`${tag}：群組訊息是空的`)
    if (n.k === 'bg') (n.cast ?? []).forEach((c) => !PEOPLE[c] && fail(`${tag}：找不到場上的人 ${c}`))
  })
checkWho(TRUNK, '共用開場')
GROUPS.forEach((g) => !PEOPLE[g.person] && fail(`群體 ${g.id} 的人不存在`))
if (GROUPS.length !== 8) fail('群體不是 8 個')

const GROUP_IDS = GROUPS.map((g) => g.id)
if (Object.keys(STORIES).length !== 8) fail('故事不是 8 條')
for (const g of GROUPS) if (!STORIES[g.id]) fail(`群體 ${g.id} 沒有故事`)
for (const [key, st] of Object.entries(STORIES)) {
  const tag = `[颱風・${key}] `
  if (!GROUP_IDS.includes(st.group) || st.group !== key) fail(`${tag}群體對不上`)
  if (!st.sdg.length) fail(`${tag}沒有標 SDG`)
  const player = GROUPS.find((g) => g.id === st.group)!.person
  checkWho(st.nodes, tag)
  checkWho(st.speak, tag)
  // 同桌 8 人：不重複、都存在、含玩家、含 4 位有票者與盟友
  if (st.table.length !== 8) fail(`${tag}同桌不是 8 人（${st.table.length}）`)
  if (new Set(st.table).size !== st.table.length) fail(`${tag}同桌有重複的人`)
  st.table.forEach((t) => !PEOPLE[t] && fail(`${tag}同桌的人 ${t} 不存在`))
  if (!st.table.includes(player)) fail(`${tag}同桌沒有玩家 ${player}`)
  if (st.voters.length !== 4) fail(`${tag}有票者不是 4 位`)
  const VOTERS: VoterId[] = st.voters.map((v) => v.id)
  if (new Set(VOTERS).size !== VOTERS.length) fail(`${tag}有票者重複`)
  for (const v of VOTERS) {
    if (!st.table.includes(v)) fail(`${tag}有票者 ${v} 不在同桌`)
    if (v === player) fail(`${tag}有票者包含玩家自己 ${v}`)
    if (!st.reactions[v]) fail(`${tag}缺少 ${v} 的最後反應`)
  }
  if (!st.table.includes(st.ally.id)) fail(`${tag}幫腔的人 ${st.ally.id} 不在同桌`)
  if (VOTERS.includes(st.ally.id)) fail(`${tag}幫腔的人不該是有票者`)
  for (const c of st.voters) {
    const d = c.options.map((o) => o.delta).sort((a, b) => b - a).join(',')
    if (d !== '2,1,-1') fail(`${tag}${c.id} 的三個回應應為 +2、+1、-1，目前 ${d}`)
    if (c.options.some((o) => !o.text || !o.reply) || !c.concern) fail(`${tag}${c.id} 的文字缺漏`)
  }
  // 起與開口的選擇：態度加成只能指向有票者
  const stanceCheck = (nodes: Node[]) =>
    walk(nodes, (n) => {
      if (n.k !== 'pick') return
      n.opts.forEach((o) => Object.keys(o.stance ?? {}).forEach((k) => !VOTERS.includes(k) && fail(`${tag}選項「${o.text}」的態度加成指向非有票者 ${k}`)))
    })
  stanceCheck(st.nodes)
  stanceCheck(st.speak)
  // 窮舉：3 輪，每輪談一位有票者並選一種回應，或請盟友幫腔一次；起始態度取故事設定
  const seen = new Set<string>()
  const start = Object.fromEntries(st.voters.map((v) => [v.id, v.start])) as Record<VoterId, number>
  const clamp = (n: number) => Math.max(-2, Math.min(2, n))
  const result = (s: Record<VoterId, number>) => {
    const agree = VOTERS.filter((v) => s[v] >= 1).length
    return agree >= 3 ? 'carry' : agree === 2 ? 'study' : 'alone'
  }
  const rec = (round: number, s: Record<VoterId, number>, done: VoterId[], ally: boolean) => {
    if (round === 3) {
      seen.add(result(s))
      return
    }
    for (const v of VOTERS.filter((x) => !done.includes(x)))
      for (const o of st.voters.find((x) => x.id === v)!.options) rec(round + 1, { ...s, [v]: clamp(s[v] + o.delta) }, [...done, v], ally)
    if (!ally) for (const v of VOTERS) rec(round + 1, { ...s, [v]: clamp(s[v] + 1) }, done, true)
  }
  rec(0, start, [], false)
  console.log(`${tag}${st.title}：可得到的結局 ${[...seen].join('、')}`)
  if (seen.size < 3) fail(`${tag}說服結果不足 3 種`)
  for (const id of ['carry', 'study', 'alone'] as const) if (!st.outcomes[id]) fail(`${tag}缺少結局 ${id}`)
}

// 不該再出現的真實細節（老師要求不影射特定事件）
const BANNED = ['十講', '水木書苑', '漂書', '共購', '社員專屬', '限正式社員', '每月共同購買', '清大', '竹科', '新竹米', '取貨點', '理事', '十里方圓', '風雨過後，更需要彼此']
const dump = JSON.stringify([TRUNK, STORIES, PEOPLE, GROUPS])
for (const w of BANNED) if (dump.includes(w)) fail(`劇本裡出現了不該有的真實細節：${w}`)

if (errors) throw new Error(`共 ${errors} 個問題`)
console.log('資料檢查通過')
