import { useState } from 'react'
import DialogBox from '../components/DialogBox'
import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import SharedMeters from '../components/SharedMeters'
import { dayNote, day1Title, scenes } from '../data/day1'
import type { RoleId } from '../data/day1'
import { roles } from '../data/roles'
import { START_STATE } from '../data/shared'
import type { SState } from '../data/shared'
import { resolveScene } from '../engine/day'
import type { SceneResult } from '../engine/day'

const nameOf = (id: string) => roles.find((r) => r.id === id)?.name ?? id

/**
 * 第 1 天：3 個場景、8 個角色。玩家只決定自己所在的場景，其他場景由規則決定並顯示出來。
 * step 0~2 為場景，3 為一天的結果。
 */
export default function DayScreen({ roleId, onRestart }: { roleId: RoleId; onRestart: () => void }) {
  const [step, setStep] = useState(0)
  const [state, setState] = useState<SState>({ ...START_STATE })
  const [results, setResults] = useState<SceneResult[]>([])
  const [current, setCurrent] = useState<SceneResult | null>(null)
  const [ready, setReady] = useState(false)

  const scene = scenes[step]
  const mine = scene?.roleIds.includes(roleId)

  const settle = (pick?: 0 | 1 | 2) => {
    const r = resolveScene(state, scene, roleId, pick)
    setState(r.state)
    setCurrent(r.result)
  }

  const next = () => {
    if (current) setResults((rs) => [...rs, current])
    setCurrent(null)
    setReady(false)
    setStep(step + 1)
  }

  if (step >= scenes.length) {
    const note = dayNote(state)
    const total = results.reduce<SState>(
      (a, r) => ({ supply: a.supply + r.effect.supply, delivery: a.delivery + r.effect.delivery, labor: a.labor + r.effect.labor, trust: a.trust + r.effect.trust }),
      { supply: 0, delivery: 0, labor: 0, trust: 0 },
    )
    return (
      <div className="screen">
        <div className="topbar">
          <span className="pixel-font">DAY 1</span>
          <span>今天的結果</span>
        </div>
        <SharedMeters state={state} deltas={total} />
        <div className="panel">
          <h2 className="h2">今天 8 個人的處境</h2>
          {results.map((r) => (
            <p key={r.scene.id} className="note">
              <strong>{r.scene.title}</strong>（{r.scene.roleIds.map(nameOf).join('、')}）：{r.scene.stances[r.stance]}
              {r.byPlayer ? '（你的場景）' : ''}
            </p>
          ))}
        </div>
        <div className="panel">
          <h2 className="h2">明天預告</h2>
          <p>今天最吃緊的是「{note.weakest}」。{note.next}</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onRestart}>
          換個角色再玩
        </button>
        <p className="note">本遊戲的角色、事件與數值皆為虛構模擬，並非合作社真實發生的事。</p>
      </div>
    )
  }

  const opts = scene.options[roleId]

  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">
          {step + 1} / {scenes.length}
        </span>
        <span>
          {day1Title.split('・')[0]}・{scene.title}
        </span>
      </div>
      <SharedMeters state={state} deltas={current?.effect} />
      <Scene backdrop={scene.backdrop}>
        <div className="duo">
          {scene.roleIds.map((id) => {
            const r = roles.find((x) => x.id === id)
            return r ? <PixelCharacter key={id} look={r.look} size={scene.roleIds.length > 2 ? 44 : 56} /> : null
          })}
        </div>
      </Scene>

      {!current && (
        <>
          <DialogBox key={`n${step}`} speaker={scene.place} text={scene.narration} onFinish={() => setReady(true)} />
          {mine && opts ? (
            <>
              <div className="options">
                {opts.map((t, i) => (
                  <button key={i} type="button" className="option" disabled={!ready} onClick={() => settle(i as 0 | 1 | 2)}>
                    <span className="option-id">{'ABC'[i]}</span>
                    <span className="option-text">{t}</span>
                  </button>
                ))}
              </div>
              <p className="note">這是你（{nameOf(roleId)}）所在的場景。你的選擇會影響在場的所有人。</p>
            </>
          ) : (
            <>
              <button type="button" className="btn btn-primary" disabled={!ready} onClick={() => settle()}>
                看看他們怎麼決定
              </button>
              <p className="note">你不在這個場景。在場的人：{scene.roleIds.map(nameOf).join('、')}。</p>
            </>
          )}
        </>
      )}

      {current && (
        <>
          <div className="panel">
            <h2 className="h2">結果：{scene.stances[current.stance]}</h2>
            {scene.roleIds.map((id) => (
              <p key={id}>
                <strong>
                  {id === roleId ? `你（${nameOf(id)}）` : nameOf(id)}
                </strong>
                ：「{scene.reactions[current.stance][id]}」
              </p>
            ))}
          </div>
          <button type="button" className="btn btn-primary" onClick={next}>
            {step === scenes.length - 1 ? '看今天的結果' : '下一個場景'}
          </button>
        </>
      )}
    </div>
  )
}
