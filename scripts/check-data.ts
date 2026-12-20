/**
 * 資料檢查：npm run check（颱風過後：8 個角色各自的故事）
 */
import { GROUPS, PEOPLE, STORIES, TRUNK } from '../src/typhoon/data'
import type { Node, VoterId } from '../src/typhoon/types'

let errors = 0
const fail = (m: string) => {
  console.error(m)
  errors++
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
