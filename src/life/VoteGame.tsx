import { useState } from 'react'
import DialogBox from '../components/DialogBox'
import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import { roles } from '../data/roles'
import { voteEvent } from './data'
import { clamp10 } from './types'
import type { LifeResult } from './types'

const nameOf = (id: string) => roles.find((r) => r.id === id)?.name ?? id
const lookOf = (id: string) => roles.find((r) => r.id === id)!.look
const kind = (s: number) => (s >= 1 ? 'yes' : s <= -1 ? 'no' : 'abs')
const KIND_TEXT = { yes: '贊成', no: '反對', abs: '棄權' }
const cl = (n: number) => Math.max(-2, Math.min(2, n))

/**
 * 投票：玩家是提案的主導者。先選提案版本，看各角色的立場；沒過或想爭取更多，
 * 就最多交涉 3 輪（講道理／讓步交換／拉人幫忙），再表決。讓步交換代表你被對方說服一點。
 */
export default function VoteGame({ onFinish }: { onFinish: (r: LifeResult) => void }) {
  const ev = voteEvent
  const [version, setVersion] = useState<number | null>(null)
  const [stances, setStances] = useState<number[]>([])
  const [start, setStart] = useState<number[]>([])
  const [round, setRound] = useState(0)
  const [concessions, setConcessions] = useState(0)
  const [target, setTarget] = useState<number | null>(null)
  const [log, setLog] = useState<{ who: string; text: string }[]>([])
  const [last, setLast] = useState<string | null>(null)
  const [ready, setReady] = useState(false)

  const agree = stances.filter((s) => s >= 1).length
  const oppose = stances.filter((s) => s <= -1).length

  const choose = (v: number) => {
    const s = ev.voters.map((x) => x.stance[v])
    setVersion(v)
    setStances(s)
    setStart(s)
    setLog([{ who: '你（小農）', text: `提案：${ev.versions[v].label}版，${ev.versions[v].text}` }])
  }

  const persuade = (tactic: 0 | 1 | 2) => {
    if (target === null) return
    const v = ev.voters[target]
    let delta = tactic === v.best ? 2 : tactic === v.worst ? -1 : 1
    if (tactic === 2 && agree >= 3 && delta > 0) delta = Math.min(2, delta + 1)
    const next = stances.map((s, i) => (i === target ? cl(s + delta) : s))
    const line = tactic === v.best ? v.good : tactic === v.worst ? v.bad : v.mid
    setStances(next)
    if (tactic === 1) setConcessions(concessions + 1)
    setLog([...log, { who: `你對${nameOf(v.id)}（${ev.tactics[tactic]}）`, text: `「${line}」` }])
    setLast(`${nameOf(v.id)}：「${line}」`)
    setRound(round + 1)
    setTarget(null)
  }

  const finish = () => {
    if (version === null) return
    const passed = agree >= 4
    const persuaded = ev.voters.filter((_, i) => start[i] <= 0 && stances[i] >= 1).length
    const exp = persuaded * 10 + (passed ? 20 : 0) + (passed && agree >= 6 ? 10 : 0)
    const state = {
      balance: clamp10(8 - round * 1.5),
      community: clamp10(2 + agree * 0.8 - oppose * 0.5),
      efficiency: passed ? clamp10(ev.versions[version].income - concessions) : 3,
    }
    const [outcomeTitle, outcomeStory] = !passed
      ? ['提案被擱置', '支持的人不夠，這次沒有通過。反對的理由其實都很具體，下一次可以先去聽聽他們在意什麼。']
      : agree >= 6
        ? ['全場支持', '提案說清楚、也聽進了意見，幾乎所有人都點頭。']
        : oppose <= 1
          ? ['穩穩通過', '過半的人贊成，反對的聲音很少，事情可以往下做。']
          : ['險勝，有人不服', '提案過了，但還有人不認同。要小心這個決定留下的疙瘩。']
    onFinish({
      eventId: ev.id,
      kind: 'vote',
      title: ev.title,
      outcomeTitle,
      outcomeStory: `${outcomeStory}最後 ${agree} 票贊成、${oppose} 票反對、${7 - agree - oppose} 票棄權。`,
      state,
      lines: [...log, { who: '表決結果', text: `${agree} 贊成、${oppose} 反對、${7 - agree - oppose} 棄權，${passed ? '通過' : '未通過'}` }],
      reactions: ev.voters.map((v, i) => ({
        roleId: v.id,
        text: stances[i] >= 1 ? (start[i] <= 0 ? `被說服了，我投贊成。${v.good}` : '我投贊成。') : stances[i] <= -1 ? `我投反對：${v.reason}` : `我棄權：${v.reason}`,
      })),
      exp,
    })
  }

  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">投票</span>
        <span>{ev.title}</span>
      </div>
      <Scene backdrop="farm">
        <div className="duo" style={{ gap: 6 }}>
          <PixelCharacter look={lookOf(ev.protagonist)} size={44} />
          {ev.voters.map((v) => (
            <PixelCharacter key={v.id} look={lookOf(v.id)} size={30} />
          ))}
        </div>
      </Scene>

      {version === null ? (
        <>
          <DialogBox speaker="你（小農）" text={ev.narration} onFinish={() => setReady(true)} />
          <div className="options">
            {ev.versions.map((v, i) => (
              <button key={i} type="button" className="option" disabled={!ready} onClick={() => choose(i)}>
                <span className="option-id">{'ABC'[i]}</span>
                <span className="option-text">
                  <strong>{v.label}</strong>：{v.text}
                </span>
              </button>
            ))}
          </div>
          <p className="note">版本不同，一開始各角色的立場也不同。</p>
        </>
      ) : (
        <>
          <div className="panel">
            <h2 className="h2">
              目前：{agree} 贊成、{oppose} 反對、{7 - agree - oppose} 棄權
            </h2>
            <p className="note">要至少 4 票贊成才會通過。已交涉 {round} / {ev.rounds} 輪。</p>
            {ev.voters.map((v, i) => {
              const k = kind(stances[i])
              return (
                <p key={v.id} className="vote-row">
                  <span className={`chip chip-${k}`}>{KIND_TEXT[k]}</span>
                  <strong>{nameOf(v.id)}</strong>
                  {k !== 'yes' && <small>：{v.reason}</small>}
                </p>
              )
            })}
          </div>
          {last && <div className="panel"><p>{last}</p></div>}

          {round < ev.rounds && (
            <div className="panel">
              <h2 className="h2">交涉：先選一個人，再選說服的方式</h2>
              <div className="chips">
                {ev.voters.map((v, i) =>
                  stances[i] >= 2 ? null : (
                    <button key={v.id} type="button" className={`chip-btn${target === i ? ' on' : ''}`} onClick={() => setTarget(i)}>
                      {nameOf(v.id)}
                    </button>
                  ),
                )}
              </div>
              <div className="options">
                {ev.tactics.map((t, i) => (
                  <button key={t} type="button" className="option" disabled={target === null} onClick={() => persuade(i as 0 | 1 | 2)}>
                    <span className="option-id">{'ABC'[i]}</span>
                    <span className="option-text">
                      <strong>{t}</strong>：{ev.tacticHints[i]}
                    </span>
                  </button>
                ))}
              </div>
              <p className="note">每個人吃的招不同，用錯了還會讓他更反感。讓步交換會降低最後的成果，代表你被對方說服一點。</p>
            </div>
          )}
          <button type="button" className="btn btn-primary" onClick={finish}>
            {round < ev.rounds ? '不談了，直接表決' : '進行表決'}
          </button>
        </>
      )}
    </div>
  )
}
