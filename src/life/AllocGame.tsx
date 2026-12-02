import { useState } from 'react'
import DialogBox from '../components/DialogBox'
import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import { roles } from '../data/roles'
import { allocEvent } from './data'
import { clamp10 } from './types'
import type { LifeResult } from './types'

const lookOf = (id: string) => roles.find((r) => r.id === id)!.look

/** 資源分配：24 份菜分給 5 組人。每組分到的不會超過他需要的；留著不分，菜會壞掉。 */
export default function AllocGame({ onFinish }: { onFinish: (r: LifeResult) => void }) {
  const ev = allocEvent
  const [alloc, setAlloc] = useState<number[]>(ev.groups.map(() => 0))
  const [ready, setReady] = useState(false)
  const used = alloc.reduce((a, b) => a + b, 0)
  const left = ev.supply - used

  const change = (i: number, d: number) => {
    const next = alloc[i] + d
    if (next < 0 || next > ev.groups[i].need || (d > 0 && left <= 0)) return
    setAlloc(alloc.map((a, k) => (k === i ? next : a)))
  }

  const finish = () => {
    const sat = alloc.map((a, i) => a / ev.groups[i].need)
    const avg = sat.reduce((a, b) => a + b, 0) / sat.length
    const gap = Math.max(...sat) - Math.min(...sat)
    const state = {
      balance: clamp10(3 + 6 * sat[4]),
      community: clamp10(10 - 12 * gap),
      efficiency: clamp10(10 * avg - left),
    }
    const lowest = sat.indexOf(Math.min(...sat))
    const [outcomeTitle, outcomeStory] =
      Math.min(...sat) < 0.25
        ? ['有人被留在外面', `${ev.groups[lowest].name.split('（')[0]}幾乎沒分到。分配有它的理由，但被留下的人不會自己消失，下次要先跟他們說清楚。`]
        : state.community >= 7 && state.efficiency >= 5
          ? ['大家都分到一點', '每一組都有拿到，沒有人被丟下。菜不夠，但大家知道你有顧到每個人。']
          : state.balance <= 3
            ? ['把自己的份讓出去，人累了', '志工的工作餐被壓縮，撐得過這一次，下次願意來的人可能變少。']
            : ['勉強分完', '菜分完了，每一組都有點遺憾。']
    onFinish({
      eventId: ev.id,
      kind: 'alloc',
      title: ev.title,
      outcomeTitle,
      outcomeStory: `${outcomeStory}${left > 0 ? `還有 ${left} 份沒分出去，放壞了。` : ''}`,
      state,
      lines: ev.groups.map((g, i) => ({ who: g.name.split('（')[0], text: `分到 ${alloc[i]} / ${g.need} 份` })),
      reactions: ev.groups.map((g, i) => ({
        roleId: g.id,
        text: ev.lines[g.id][sat[i] >= 0.75 ? 0 : sat[i] >= 0.4 ? 1 : 2],
      })),
      exp: 0,
    })
  }

  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">資源分配</span>
        <span>{ev.title}</span>
      </div>
      <Scene backdrop="farm">
        <div className="duo" style={{ gap: 8 }}>
          <PixelCharacter look={lookOf(ev.protagonist)} size={48} />
          {ev.groups.map((g) => (
            <PixelCharacter key={g.id} look={lookOf(g.id)} size={34} />
          ))}
        </div>
      </Scene>
      <DialogBox speaker="你（經營者）" text={ev.narration} onFinish={() => setReady(true)} />
      <div className="panel">
        <h2 className="h2">還有 {left} 份可以分</h2>
        {ev.groups.map((g, i) => (
          <div key={g.id} className="alloc-row">
            <div className="alloc-name">
              {g.name}
              <small>需要 {g.need} 份</small>
            </div>
            <button type="button" className="stepper" disabled={!ready || alloc[i] <= 0} onClick={() => change(i, -1)} aria-label={`減少${g.name}`}>
              −
            </button>
            <div className="alloc-bar" aria-hidden="true">
              <div style={{ width: `${(alloc[i] / g.need) * 100}%` }} />
            </div>
            <button type="button" className="stepper" disabled={!ready || left <= 0 || alloc[i] >= g.need} onClick={() => change(i, 1)} aria-label={`增加${g.name}`}>
              ＋
            </button>
            <span className="alloc-num">{alloc[i]}</span>
          </div>
        ))}
      </div>
      <button type="button" className="btn btn-primary" disabled={!ready || used === 0} onClick={finish}>
        {left > 0 ? `確定分配（還剩 ${left} 份會壞掉）` : '確定分配'}
      </button>
      <p className="note">每一組分到的不會超過他需要的。分得太不平均，大家的連結會變弱。</p>
    </div>
  )
}
