import { useEffect, useMemo, useRef, useState } from 'react'
import { useTypewriter } from '../components/useTypewriter'
import { BYSTANDERS, PEOPLE, STORIES, TRUNK, talkOpening } from './data'
import { CastRow, Hotspot, StageBg, StageFrame } from './Stage'
import type { Bg, Node, OutcomeDef, TyphoonResult, VoterId } from './types'

type Say = Extract<Node, { k: 'say' }>
type Pick = Extract<Node, { k: 'pick' }>
type Tap = Extract<Node, { k: 'tap' }>

const FIXED_TALK = ['xiaowen', 'farmer', 'manager', 'abin', 'laolin']
const ROUNDS = 3
const clamp = (n: number) => Math.max(-2, Math.min(2, n))

/** 打字機對話框：沒打完時點一下顯示全文，打完再點一下繼續。 */
function Line({ line, player, onNext }: { line: Say; player: string; onNext: () => void }) {
  const { shown, done, skip } = useTypewriter(line.text, 22)
  const name = line.who ? PEOPLE[line.who]?.name : undefined
  return (
    <button type="button" className="panel dialog st-dialog" onClick={() => (done ? onNext() : skip())}>
      {name ? (
        <span className="dialog-speaker">
          {name}
          {line.who === player ? '（你）' : ''}
        </span>
      ) : null}
      <span className={`dialog-text${name ? '' : ' narr'}`}>{shown}</span>
      {done && <span className="dialog-caret">▼</span>}
    </button>
  )
}

/** 洗牌，讓最有效的回應不固定出現在同一個位置。 */
const shuffled = (n: number) => {
  const a = Array.from({ length: n }, (_, i) => i)
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

type Phase =
  | { t: 'choose' }
  | { t: 'concern'; voter: VoterId }
  | { t: 'reply'; voter: VoterId; text: string }
  | { t: 'allyTarget' }
  | { t: 'ally'; voter: VoterId }
  | { t: 'end' }

export default function TyphoonPlay({ group, onFinish }: { group: 'student' | 'cafe'; onFinish: (r: TyphoonResult) => void }) {
  const story = STORIES[group]
  const player = story.group === 'student' ? 'xiaoyu' : 'cafe'

  // 同桌的人：固定 5 位 + 另一條故事的主角 + 一位路人（咖啡館線固定是周伯，因為他要幫腔）
  const bystander = useMemo(() => {
    if (group === 'cafe') return BYSTANDERS.find((b) => b.id === 'zhoubo')!
    const pool = BYSTANDERS.filter((b) => b.id !== 'zhoubo' || Math.random() < 0.5)
    return pool[Math.floor(Math.random() * pool.length)]
  }, [group])
  const talkCast = useMemo(() => [player, ...FIXED_TALK, ...story.castExtra, bystander.id], [player, story, bystander])

  const script = useMemo<Node[]>(
    () => [
      ...TRUNK,
      ...story.nodes,
      { k: 'bg', bg: 'talk', cast: talkCast },
      ...talkOpening(bystander),
      ...story.speak,
      { k: 'persuade' },
    ],
    [story, talkCast, bystander],
  )

  const [bg, setBg] = useState<Bg>('night')
  const [phoneTitle, setPhoneTitle] = useState<string | undefined>()
  const [cast, setCast] = useState<string[]>([])
  const [line, setLine] = useState<Say | null>(null)
  const [pick, setPick] = useState<Pick | null>(null)
  const [tap, setTap] = useState<{ node: Tap; left: Tap['items'] } | null>(null)
  const [persuading, setPersuading] = useState(false)
  const queue = useRef<Node[]>([])

  const [stances, setStances] = useState<Record<VoterId, number>>(() => {
    const o = {} as Record<VoterId, number>
    story.voters.forEach((v) => (o[v.id] = v.start))
    return o
  })
  const [round, setRound] = useState(0)
  const [addressed, setAddressed] = useState<VoterId[]>([])
  const [allyUsed, setAllyUsed] = useState(false)
  const [phase, setPhase] = useState<Phase>({ t: 'choose' })
  const [pulse, setPulse] = useState<string | undefined>()
  const [speaker, setSpeaker] = useState<string | undefined>()
  const [outcome, setOutcome] = useState<OutcomeDef | null>(null)
  const log = useRef<{ who: string; text: string }[]>([])
  const best = useRef(0)
  const orders = useRef<Record<string, number[]>>({})

  /** 照順序處理節點，遇到需要玩家動作的就停下來。 */
  const run = (nodes: Node[]) => {
    let rest = nodes
    while (rest.length) {
      const [n, ...next] = rest
      rest = next
      if (n.k === 'bg') {
        setBg(n.bg)
        setCast(n.cast ?? [])
        setPhoneTitle(n.phoneTitle)
        continue
      }
      queue.current = rest
      if (n.k === 'say') {
        setLine(n)
        setSpeaker(n.who)
        return
      }
      setLine(null)
      setSpeaker(undefined)
      if (n.k === 'pick') {
        setPick(n)
        return
      }
      if (n.k === 'tap') {
        setTap({ node: n, left: n.items })
        return
      }
      if (n.k === 'persuade') {
        setPersuading(true)
        setPhase({ t: 'choose' })
        return
      }
    }
    queue.current = []
    setLine(null)
  }

  useEffect(() => {
    run(script)
    // 只在進入時從頭開始
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const next = () => run(queue.current)

  const addStance = (s?: Partial<Record<VoterId, number>>) => {
    if (!s) return
    setStances((cur) => {
      const o = { ...cur }
      ;(Object.keys(s) as VoterId[]).forEach((k) => (o[k] = clamp((o[k] ?? 0) + (s[k] ?? 0))))
      return o
    })
  }

  const choosePick = (i: number) => {
    if (!pick) return
    const o = pick.opts[i]
    addStance(o.stance)
    setPick(null)
    run([...o.then, ...queue.current])
  }

  const tapItem = (i: number) => {
    if (!tap) return
    const item = tap.left[i]
    const left = tap.left.filter((_, k) => k !== i)
    setTap(null)
    const after: Node[] = left.length ? [{ k: 'tap', prompt: tap.node.prompt, items: left }] : []
    run([...item.then, ...after, ...queue.current])
  }

  // ---- 說服戰 ----
  const cfg = (id: VoterId) => story.voters.find((v) => v.id === id)!
  const stepRound = () => {
    if (round + 1 >= ROUNDS) finish()
    else {
      setRound(round + 1)
      setPhase({ t: 'choose' })
    }
  }

  const answer = (voter: VoterId, i: number) => {
    const o = cfg(voter).options[i]
    setStances((s) => ({ ...s, [voter]: clamp(s[voter] + o.delta) }))
    if (o.delta === 2) best.current += 1
    log.current.push({ who: PEOPLE[player].name, text: o.text }, { who: PEOPLE[voter].name, text: o.reply })
    setAddressed((a) => [...a, voter])
    setPulse(voter)
    setSpeaker(voter)
    setPhase({ t: 'reply', voter, text: o.reply })
  }

  const callAlly = (voter: VoterId) => {
    setStances((s) => ({ ...s, [voter]: clamp(s[voter] + 1) }))
    log.current.push({ who: PEOPLE[story.ally.id].name, text: story.ally.line })
    setPulse(voter)
    setSpeaker(story.ally.id)
    setAllyUsed(true)
    setPhase({ t: 'ally', voter })
  }

  const finish = () => {
    const agree = story.voters.filter((v) => stances[v.id] >= 1).length
    const id: OutcomeDef['id'] = agree >= 3 ? 'carry' : agree === 2 ? 'study' : 'alone'
    const o = story.outcomes[id]
    setOutcome(o)
    setBg('door')
    setSpeaker(undefined)
    setPulse(undefined)
    setPhase({ t: 'end' })
  }

  const report = () => {
    if (!outcome) return
    const agree = story.voters.filter((v) => stances[v.id] >= 1).length
    const exp = agree * 4 + best.current * 3 + (outcome.id === 'carry' ? 5 : 0)
    onFinish({
      group: story.group,
      storyTitle: story.title,
      outcome,
      state: outcome.state,
      log: log.current,
      reactions: story.voters.map((v) => ({
        who: PEOPLE[v.id].name,
        text: story.reactions[v.id][stances[v.id] >= 1 ? 0 : 1],
      })),
      exp,
      agree,
    })
  }

  const voterIds = story.voters.map((v) => v.id)
  const showStance = persuading
  const stanceMap = showStance ? (stances as Record<string, number>) : undefined
  const viewCast = bg === 'door' ? [] : cast

  return (
    <StageFrame>
      <div className="st-view">
        <StageBg bg={bg} phoneTitle={phoneTitle} />
        {viewCast.length > 0 && <CastRow cast={viewCast} speaker={speaker} player={player} stances={stanceMap} pulse={pulse} />}
        {tap &&
          tap.left.map((it, i) => <Hotspot key={it.label} label={it.label} x={it.x} y={it.y} onTap={() => tapItem(i)} />)}
        {persuading && !outcome && (
          <div className="st-round">
            第 {Math.min(round + 1, ROUNDS)} / {ROUNDS} 輪
          </div>
        )}
      </div>

      <div className="st-ui">
        {line && <Line key={line.text + (line.who ?? '')} line={line} player={player} onNext={next} />}

        {tap && (
          <div className="panel st-prompt">
            {tap.node.prompt}
            <small>（點場景裡閃爍的東西）</small>
            {tap.left.length < tap.node.items.length && (
              <button type="button" className="btn btn-secondary st-skip" onClick={() => run(queue.current)}>
                繼續
              </button>
            )}
          </div>
        )}

        {pick && (
          <div className="st-pick">
            <div className="panel st-prompt">{pick.prompt}</div>
            <div className="options">
              {pick.opts.map((o, i) => (
                <button key={o.text} type="button" className="option" onClick={() => choosePick(i)}>
                  <span className="option-id">{'ABC'[i]}</span>
                  <span className="option-text">{o.text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {persuading && !outcome && phase.t === 'choose' && (
          <div className="st-pick">
            <div className="panel st-prompt">
              要說服誰？<small>（有票的人，每人只能談一次；最多 {ROUNDS} 輪）</small>
            </div>
            <div className="options">
              {voterIds
                .filter((v) => !addressed.includes(v))
                .map((v) => (
                  <button key={v} type="button" className="option" onClick={() => { setSpeaker(v); setPhase({ t: 'concern', voter: v }) }}>
                    <span className="option-id">談</span>
                    <span className="option-text">跟 {PEOPLE[v].name} 談</span>
                  </button>
                ))}
              {!allyUsed && (
                <button type="button" className="option" onClick={() => setPhase({ t: 'allyTarget' })}>
                  <span className="option-id">幫</span>
                  <span className="option-text">{story.ally.label}（只能一次）</span>
                </button>
              )}
            </div>
          </div>
        )}

        {persuading && !outcome && phase.t === 'allyTarget' && (
          <div className="st-pick">
            <div className="panel st-prompt">{story.ally.label}，請他幫誰說話？</div>
            <div className="options">
              {voterIds.map((v) => (
                <button key={v} type="button" className="option" onClick={() => callAlly(v)}>
                  <span className="option-id">→</span>
                  <span className="option-text">{PEOPLE[v].name}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {persuading && !outcome && phase.t === 'concern' && (
          <div className="st-pick">
            <Line key={`c-${phase.voter}`} line={{ k: 'say', who: phase.voter, text: cfg(phase.voter).concern }} player={player} onNext={() => undefined} />
            <div className="options">
              {(orders.current[phase.voter] ??= shuffled(3)).map((idx, pos) => (
                <button key={idx} type="button" className="option" onClick={() => answer(phase.voter, idx)}>
                  <span className="option-id">{'ABC'[pos]}</span>
                  <span className="option-text">{cfg(phase.voter).options[idx].text}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {persuading && !outcome && phase.t === 'reply' && (
          <Line key={`r-${phase.voter}-${round}`} line={{ k: 'say', who: phase.voter, text: phase.text }} player={player} onNext={stepRound} />
        )}

        {persuading && !outcome && phase.t === 'ally' && (
          <Line
            key={`a-${phase.voter}`}
            line={{ k: 'say', who: story.ally.id, text: story.ally.line }}
            player={player}
            onNext={() => {
              setSpeaker(undefined)
              stepRound()
            }}
          />
        )}

        {outcome && (
          <div className="st-pick">
            <div className="panel result">
              <div className="ending-title">{outcome.title}</div>
              <p className="ending-story">{outcome.story}</p>
            </div>
            <button type="button" className="btn btn-primary" onClick={report}>
              看影響報告
            </button>
          </div>
        )}
      </div>
    </StageFrame>
  )
}
