import { useEffect, useMemo, useRef, useState } from 'react'
import { useTypewriter } from '../components/useTypewriter'
import type { Mood } from '../types'
import { PEOPLE, STORIES, TRUNK, groupOf, labelOf, talkOpening } from './data'
import { ArtView } from './ArtView'
import { CastRow, ChatView, Closeup, Hotspot, PhoneFrame, Reaction, RingCast, ShopView, StageBg, StageFrame } from './Stage'
import type { Bg, ChatMsg, GroupId, Node, OutcomeDef, TyphoonResult, VoterId } from './types'

type Say = Extract<Node, { k: 'say' }>
type Pick = Extract<Node, { k: 'pick' }>
type Tap = Extract<Node, { k: 'tap' }>

const ROUNDS = 3
const clamp = (n: number) => Math.max(-2, Math.min(2, n))
/** 有票者的態度會寫在臉上 */
const stanceMood = (n: number): Mood => (n >= 2 ? 'happy' : n === 1 ? 'normal' : n === 0 ? 'worried' : 'angry')
const concernMood = (voter: VoterId): Mood => (voter === 'laolin' ? 'normal' : 'worried')
const replyMood = (voter: VoterId, delta: number): Mood => (delta >= 2 ? 'happy' : delta === 1 ? 'normal' : voter === 'manager' ? 'angry' : 'worried')

/** 打字機對話框：沒打完時點一下顯示全文，打完再點一下繼續。 */
function Line({ line, player, onNext }: { line: Say; player: string; onNext: () => void }) {
  const { shown, done, skip } = useTypewriter(line.text, 22)
  const name = line.who ? labelOf(line.who) : undefined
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

const CLOSING = ['故事到這裡', '這是一個小城、一間合作社，和幾位鄰居的故事。', '但你的答案，還沒有結束。']

/** 結局文字逐字出現；點一下直接顯示全部。 */
function Typewriter({ text, onDone }: { text: string; onDone: () => void }) {
  const [n, setN] = useState(0)
  const chars = Array.from(text)
  const done = n >= chars.length
  useEffect(() => {
    if (done) {
      onDone()
      return
    }
    const t = setTimeout(() => setN((v) => v + 1), 45)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [n, done])
  return (
    <p className="ending-story ending-type" onClick={() => setN(chars.length)}>
      {chars.slice(0, n).join('')}
      <span className="ghost">{chars.slice(n).join('')}</span>
    </p>
  )
}

export default function TyphoonPlay({ group, onFinish }: { group: GroupId; onFinish: (r: TyphoonResult) => void }) {
  const story = STORIES[group]
  const player = groupOf(story.group).person

  // 同桌的人：每條故事自己指定 8 位（含玩家、4 位有票者與盟友）
  const talkCast = story.table

  const script = useMemo<Node[]>(
    () => [
      ...TRUNK,
      ...story.nodes,
      { k: 'bg', bg: 'talk', cast: talkCast },
      ...talkOpening(story),
      ...story.speak,
      { k: 'persuade' },
    ],
    [story, talkCast],
  )

  const [bg, setBg] = useState<Bg>('night')
  const [phoneTitle, setPhoneTitle] = useState<string | undefined>()
  const [cast, setCast] = useState<string[]>([])
  const [line, setLine] = useState<Say | null>(null)
  const [pick, setPick] = useState<Pick | null>(null)
  const [tap, setTap] = useState<{ node: Tap; left: Tap['items'] } | null>(null)
  const [persuading, setPersuading] = useState(false)
  const [title, setTitle] = useState<string[] | null>(null)
  const [chat, setChat] = useState<{ title: string; msgs: ChatMsg[]; n: number; waiting: boolean; typing?: string } | null>(null)
  const [view, setView] = useState<'shop' | undefined>()
  const [toast, setToast] = useState<string | undefined>()
  const [curMood, setCurMood] = useState<Mood>('normal')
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
  const [scene, setScene] = useState<string | undefined>()
  const [pic, setPic] = useState<string | null>(null)
  const [endCard, setEndCard] = useState(false)
  const [typedAll, setTypedAll] = useState(false)
  const log = useRef<{ id: string; who: string; text: string }[]>([])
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
        setScene(n.scene)
        setPic(null)
        setCast(n.cast ?? [])
        setPhoneTitle(n.phoneTitle)
        setView(n.view)
        setToast(n.toast)
        setChat(null)
        continue
      }
      if (n.k === 'pic') {
        setPic(n.id)
        continue
      }
      if (n.k === 'toast') {
        setToast(n.text)
        continue
      }
      queue.current = rest
      if (n.k === 'title') {
        setPic(null)
        setLine(null)
        setTitle(n.lines)
        return
      }
      if (n.k === 'chat') {
        setPic(null)
        setLine(null)
        setSpeaker(undefined)
        setBg('phone')
        setCast([])
        setPhoneTitle(n.title)
        setView(undefined)
        setChat({ title: n.title, msgs: n.msgs, n: 1, waiting: true })
        return
      }
      if (n.k === 'say') {
        setLine(n)
        setSpeaker(n.who)
        setCurMood(n.mood ?? 'normal')
        return
      }
      setLine(null)
      setSpeaker(undefined)
      setPic(null)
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

  const typingTimer = useRef<number | undefined>(undefined)
  useEffect(() => () => window.clearTimeout(typingTimer.current), [])

  const advanceChat = () => {
    if (!chat || chat.typing) return
    if (chat.n < chat.msgs.length) {
      const nextMsg = chat.msgs[chat.n]
      const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (nextMsg.who === player || calm) {
        setChat({ ...chat, n: chat.n + 1 })
        return
      }
      // 別人傳訊息前，先看到「正在輸入…」
      setChat({ ...chat, typing: nextMsg.who })
      typingTimer.current = window.setTimeout(() => setChat((c) => (c ? { ...c, n: c.n + 1, typing: undefined } : c)), 800)
    } else {
      setChat({ ...chat, waiting: false })
      run(queue.current)
    }
  }

  const closeTitle = () => {
    setTitle(null)
    run(queue.current)
  }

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
    setSpeaker(undefined)
    setPulse(undefined)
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
    log.current.push({ id: player, who: PEOPLE[player].name, text: o.text }, { id: voter, who: PEOPLE[voter].name, text: o.reply })
    setAddressed((a) => [...a, voter])
    setPulse(voter)
    setSpeaker(voter)
    setCurMood(replyMood(voter, o.delta))
    setPhase({ t: 'reply', voter, text: o.reply })
  }

  const callAlly = (voter: VoterId) => {
    setStances((s) => ({ ...s, [voter]: clamp(s[voter] + 1) }))
    log.current.push({ id: story.ally.id, who: PEOPLE[story.ally.id].name, text: story.ally.line })
    setPulse(voter)
    setSpeaker(story.ally.id)
    setCurMood('normal')
    setAllyUsed(true)
    setPhase({ t: 'ally', voter })
  }

  const finish = () => {
    const agree = story.voters.filter((v) => stances[v.id] >= 1).length
    const id: OutcomeDef['id'] = agree >= 3 ? 'carry' : agree === 2 ? 'study' : 'alone'
    const o = story.outcomes[id]
    setOutcome(o)
    const agreeing = story.voters.filter((v) => stances[v.id] >= 1).map((v) => v.id as string)
    // 結局畫面：有人接手＝全員到場；再研議＝只剩點頭的人；沒談成＝只剩你和盟友
    const keep = id === 'carry' ? cast : cast.filter((c) => c === player || c === story.ally.id || agreeing.includes(c))
    setCast(keep)
    setBg(id === 'carry' ? 'endCarry' : id === 'study' ? 'endStudy' : 'endAlone')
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
      sdg: story.sdg,
      outcome,
      state: outcome.state,
      log: log.current,
      reactions: story.voters.map((v) => ({
        id: v.id,
        who: PEOPLE[v.id].name,
        text: story.reactions[v.id][stances[v.id] >= 1 ? 0 : 1],
      })),
      exp,
      agree,
      voters: story.voters.map((v) => ({
        id: v.id,
        name: PEOPLE[v.id].name,
        stance: stances[v.id],
      })),
    })
  }

  const voterIds = story.voters.map((v) => v.id)
  const stanceMap = persuading && !outcome ? (stances as Record<string, number>) : undefined
  const viewCast = cast

  // 每個人的表情：說話的人用台詞的情緒，有票者平常就把態度寫在臉上
  const moods: Record<string, Mood> = {}
  const ended = outcome?.id
  viewCast.forEach((id) => {
    if (ended) {
      moods[id] = ended === 'carry' ? 'happy' : ended === 'study' ? (id === player ? 'normal' : 'happy') : id === player ? 'sad' : 'normal'
    } else if (id === speaker) moods[id] = curMood
    else if (persuading && stances[id as VoterId] !== undefined) moods[id] = stanceMood(stances[id as VoterId])
  })
  const inTalk = bg === 'talk' && viewCast.length > 0
  const closeup = inTalk && !!speaker && speaker !== player && viewCast.includes(speaker) && !outcome
  /** 現在正在說的那句話（圍桌時用來決定旁人要不要應一聲） */
  const spoken =
    line?.who
      ? line.text
      : persuading
        ? phase.t === 'concern'
          ? cfg(phase.voter).concern
          : phase.t === 'reply'
            ? phase.text
            : phase.t === 'ally'
              ? story.ally.line
              : undefined
        : undefined
  const castProps = { cast: viewCast, speaker, player, stances: stanceMap, moods, pulse, allEmote: ended === 'carry' }

  /** 購買頁上的按鈕對應到 tap 節點裡同名的項目 */
  const shopTap = (label: string) => {
    const i = tap ? tap.left.findIndex((it) => it.label === label) : -1
    return i >= 0 ? () => tapItem(i) : undefined
  }

  const phoneNode =
    bg === 'phone' ? (
      <PhoneFrame title={phoneTitle ?? '社區合作社'} toast={toast}>
        {chat ? <ChatView msgs={chat.msgs} shown={chat.n} player={player} typing={chat.typing} /> : view === 'shop' ? <ShopView onBuy={shopTap('購買')} onJoin={shopTap('入社說明')} /> : null}
      </PhoneFrame>
    ) : undefined

  return (
    <StageFrame>
      {endCard && (
        <button type="button" className="st-title closing" onClick={report}>
          {CLOSING.map((t, i) => (
            <span key={t} style={{ animationDelay: `${0.4 + i * 1.3}s` }}>
              {t}
            </span>
          ))}
          <small style={{ animationDelay: `${0.4 + CLOSING.length * 1.3}s` }}>點一下，看影響報告</small>
        </button>
      )}
      {title && (
        <button type="button" className="st-title" onClick={closeTitle}>
          {title.map((t, i) => (
            <span key={t} style={{ animationDelay: `${0.4 + i * 1.3}s` }}>
              {t}
            </span>
          ))}
          <small style={{ animationDelay: `${0.4 + title.length * 1.3}s` }}>點一下開始</small>
        </button>
      )}
      <div className="st-view">
        <StageBg bg={bg} phone={phoneNode} scene={scene} />
        {pic && <ArtView key={pic} id={pic} />}
        {viewCast.length > 0 && (inTalk ? <RingCast {...castProps} mini={closeup} /> : <CastRow {...castProps} />)}
        {closeup && speaker && <Closeup id={speaker} mood={curMood} />}
        {inTalk && speaker && spoken && !outcome && (
          <Reaction text={spoken} cast={viewCast} speaker={speaker} player={player} stances={stanceMap} />
        )}
        {tap &&
          view !== 'shop' &&
          tap.left.map((it, i) => <Hotspot key={it.label} label={it.label} x={it.x} y={it.y} onTap={() => tapItem(i)} />)}
        {persuading && !outcome && (
          <div className="st-round">
            第 {Math.min(round + 1, ROUNDS)} / {ROUNDS} 輪
          </div>
        )}
      </div>

      <div className="st-ui">
        {chat?.waiting && (
          <button type="button" className="panel st-prompt st-chatnext" disabled={!!chat.typing} onClick={advanceChat}>
            {chat.typing ? `${PEOPLE[chat.typing]?.name ?? '對方'} 正在輸入…` : chat.n < chat.msgs.length ? '點一下，看下一則' : '繼續'}
            <span className="dialog-caret">▼</span>
          </button>
        )}
        {line && <Line key={line.text + (line.who ?? '')} line={line} player={player} onNext={next} />}

        {tap && (
          <div className="panel st-prompt">
            {tap.node.prompt}
            <small>{view === 'shop' ? '（點手機畫面上閃爍的按鈕）' : '（點場景裡閃爍的東西）'}</small>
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
                  <button key={v} type="button" className="option" onClick={() => { setSpeaker(v); setCurMood(concernMood(v)); setPhase({ t: 'concern', voter: v }) }}>
                    <span className="option-id">談</span>
                    <span className="option-text">跟 {labelOf(v)} 談</span>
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
                  <span className="option-text">{labelOf(v)}</span>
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
              <Typewriter key={outcome.id} text={outcome.story} onDone={() => setTypedAll(true)} />
            </div>
            {typedAll && (
              <button type="button" className="btn btn-primary" onClick={() => setEndCard(true)}>
                繼續
              </button>
            )}
          </div>
        )}
      </div>
    </StageFrame>
  )
}
