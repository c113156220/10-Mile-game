import { useState } from 'react'
import DialogBox from '../components/DialogBox'
import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import SharedMeters from '../components/SharedMeters'
import { roles } from '../data/roles'
import type { MState, RoleId, Story } from '../data/shared'
import type { HistoryEntry } from '../engine/shared'
import type { Role } from '../types'

interface Props {
  story: Story
  roundIndex: number
  player: Role
  actor: Role
  state: MState
  /** 這一局有出場的角色 */
  cast: RoleId[]
  /** 這一輪已結算時才有值 */
  entry?: HistoryEntry
  onPick: (i: 0 | 1 | 2) => void
  onNext: () => void
}

const nameOf = (id: string) => roles.find((r) => r.id === id)?.name ?? id

/**
 * 一輪決策。主角是這一輪的決定者；同輪的其他角色也遇到同一件事，可以選自己的做法（立場對應主角的 A／B／C）。
 * 玩家在這一輪時由玩家選；不在時由規則決定，結果直接顯示。
 */
export default function RoundScreen({ story, roundIndex, player, actor, state, cast, entry, onPick, onNext }: Props) {
  const rounds = story.rounds
  const round = rounds[roundIndex]
  const [ready, setReady] = useState(false)
  const isLast = roundIndex === rounds.length - 1
  const chosen = entry ? round.options[entry.optionIndex] : null
  const coIds = (Object.keys(round.co ?? {}) as RoleId[]).filter((id) => cast.includes(id))
  const myCo = round.co?.[player.id as RoleId]
  const mine = actor.id === player.id || Boolean(myCo)
  const sceneIds = [actor.id, ...coIds, ...(mine ? [] : [player.id])]
  const prompt = myCo ? myCo.prompt : round.prompt
  const optionTexts = myCo ? myCo.options : round.options.map((o) => o.text)

  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">
          ROUND {roundIndex + 1} / {rounds.length}
        </span>
        <span>
          {actor.name}・{round.title}
        </span>
      </div>
      <SharedMeters state={state} deltas={chosen?.effect} />
      <Scene backdrop={round.backdrop} phoneTitle={round.phoneTitle}>
        <div className="duo">
          {sceneIds.map((id) => {
            const r = roles.find((x) => x.id === id)
            return r ? <PixelCharacter key={id} look={r.look} size={sceneIds.length > 2 ? 44 : id === actor.id ? 64 : 48} /> : null
          })}
        </div>
      </Scene>

      {!entry && (
        <>
          <DialogBox key={`p${roundIndex}`} speaker={`輪到你：${player.name}`} text={prompt} onFinish={() => setReady(true)} />
          <div className="options">
            {optionTexts.map((t, i) => (
              <button key={i} type="button" className="option" disabled={!ready} onClick={() => onPick(i as 0 | 1 | 2)}>
                <span className="option-id">{'ABC'[i]}</span>
                <span className="option-text">{t}</span>
              </button>
            ))}
          </div>
          <p className="note">
            {myCo
              ? `這一輪由${actor.name}做主，你的做法會一起影響生活餘裕、社群連結和資源效率。`
              : `你在乎的是「${round.stake}」。選擇會改變生活餘裕、社群連結和資源效率。`}
            {!ready && '（點對話框可跳過）'}
          </p>
        </>
      )}

      {entry && chosen && (
        <>
          <DialogBox
            key={`r${roundIndex}`}
            speaker={actor.id === player.id ? `你（${actor.name}）` : actor.name}
            text={`「${chosen.text}」${chosen.result}`}
            onFinish={() => setReady(true)}
          />
          {coIds.length > 0 && (
            <div className="panel">
              {coIds.map((id) => {
                const co = round.co![id]!
                const mineHere = id === player.id
                return (
                  <p key={id}>
                    <strong>{mineHere ? `你（${nameOf(id)}）` : nameOf(id)}</strong>：「{mineHere ? co.options[entry.optionIndex] : co.reactions[entry.optionIndex]}」
                  </p>
                )
              })}
            </div>
          )}
          <button type="button" className="btn btn-primary" onClick={onNext} disabled={!ready}>
            {isLast ? '看影響報告' : '下一輪'}
          </button>
          <p className="note">{entry.byPlayer ? '這是你的決定。' : `${actor.name}依自己的立場做了決定。`}</p>
        </>
      )}
    </div>
  )
}
