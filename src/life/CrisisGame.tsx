import { useEffect, useRef, useState } from 'react'
import DialogBox from '../components/DialogBox'
import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import SharedMeters from '../components/SharedMeters'
import { roles } from '../data/roles'
import { START_MAIN } from '../data/shared'
import type { MState } from '../data/shared'
import { decideOutcome } from '../engine/shared'
import { crisisEvent } from './data'
import { clamp10 } from './types'
import type { LifeResult } from './types'

const nameOf = (id: string) => roles.find((r) => r.id === id)?.name ?? id
const lookOf = (id: string) => roles.find((r) => r.id === id)!.look

/** 危機處理：每一步限時決定，沒選就自動當成「再等等看」。可勾選「不限時」。 */
export default function CrisisGame({ onFinish }: { onFinish: (r: LifeResult) => void }) {
  const ev = crisisEvent
  const [stage, setStage] = useState(0)
  const [state, setState] = useState<MState>({ ...START_MAIN })
  const [pick, setPick] = useState<number | null>(null)
  const [timedOut, setTimedOut] = useState(false)
  const [left, setLeft] = useState(ev.seconds)
  const [untimed, setUntimed] = useState(false)
  const [log, setLog] = useState<{ who: string; text: string }[]>([])
  const [dlgDone, setDlgDone] = useState(false)
  const picks = useRef<number[]>([])

  const st = ev.stages[stage]
  const answered = pick !== null

  const choose = (i: number, auto = false) => {
    if (answered) return
    const o = st.options[i]
    setPick(i)
    setTimedOut(auto)
    picks.current.push(i)
    setState({
      balance: clamp10(state.balance + o.effect.balance),
      community: clamp10(state.community + o.effect.community),
      efficiency: clamp10(state.efficiency + o.effect.efficiency),
    })
    setLog((l) => [...l, { who: `你（${st.title}）${auto ? '・超時' : ''}`, text: `${o.text}${o.result}` }])
  }

  useEffect(() => {
    if (untimed || answered || !dlgDone) return
    if (left <= 0) {
      choose(ev.defaultPick, true)
      return
    }
    const t = window.setTimeout(() => setLeft(left - 1), 1000)
    return () => window.clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left, untimed, answered, dlgDone])

  const next = () => {
    if (stage < ev.stages.length - 1) {
      setStage(stage + 1)
      setPick(null)
      setTimedOut(false)
      setLeft(ev.seconds)
      setDlgDone(false)
      return
    }
    const o = decideOutcome(state)
    onFinish({
      eventId: ev.id,
      kind: 'crisis',
      title: ev.title,
      outcomeTitle: o.title,
      outcomeStory: o.story,
      state,
      lines: log,
      reactions: ev.stages.flatMap((s) => s.chat.slice(0, 1)).map((c) => ({ roleId: c.who, text: c.text })),
      exp: 0,
    })
  }

  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">
          危機 {stage + 1} / {ev.stages.length}
        </span>
        <span>{st.title}</span>
      </div>
      <SharedMeters state={state} />
      <Scene backdrop="phone" phoneTitle="十里方圓・值班群組">
        <div className="duo" style={{ gap: 20 }}>
          <PixelCharacter look={lookOf(ev.protagonist)} size={52} />
          {st.chat.map((c) => (
            <PixelCharacter key={c.who} look={lookOf(c.who)} size={40} />
          ))}
        </div>
      </Scene>

      <div className="panel">
        {st.chat.map((c) => (
          <p key={c.who} className="chat">
            <strong>{nameOf(c.who)}</strong>：「{c.text}」
          </p>
        ))}
      </div>
      <DialogBox key={`s${stage}`} speaker="現場" text={stage === 0 ? `${ev.narration}\n\n${st.situation}` : st.situation} onFinish={() => setDlgDone(true)} />

      {!answered && (
        <>
          <div className="timer" role="timer" aria-label={untimed ? '不限時' : `剩下 ${left} 秒`}>
            <div style={{ width: untimed ? '100%' : `${(left / ev.seconds) * 100}%` }} />
          </div>
          <div className="options">
            {st.options.map((o, i) => (
              <button key={i} type="button" className="option" disabled={!dlgDone} onClick={() => choose(i)}>
                <span className="option-id">{'ABC'[i]}</span>
                <span className="option-text">{o.text}</span>
              </button>
            ))}
          </div>
          <label className="note">
            <input type="checkbox" checked={untimed} onChange={(e) => setUntimed(e.target.checked)} /> 不限時（需要多一點時間思考的人可以勾選）
          </label>
        </>
      )}
      {answered && (
        <>
          <div className="panel">
            {timedOut && <p className="note">時間到了，自動當成「再等等看」。</p>}
            <p>{st.options[pick as number].result}</p>
          </div>
          <button type="button" className="btn btn-primary" onClick={next}>
            {stage < ev.stages.length - 1 ? '下一步' : '看結果'}
          </button>
        </>
      )}
    </div>
  )
}
