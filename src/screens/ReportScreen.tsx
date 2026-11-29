import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import SharedMeters from '../components/SharedMeters'
import { roles } from '../data/roles'
import { M_KEYS, M_LABELS, ROLE_ORDER } from '../data/shared'
import type { Story } from '../data/shared'
import { outcomes, roleReport, services } from '../data/rules'
import { stories } from '../data/stories'
import { decideOutcome, describeRole } from '../engine/shared'
import type { SharedGame } from '../engine/shared'
import type { Role } from '../types'

// ⚠ 連結需和合作社確認後再公開使用
const COOP_URL = 'https://linktr.ee/coop4s.hsinchu'

export default function ReportScreen({
  story,
  role,
  game,
  progress,
  onRestart,
  onOtherStory,
}: {
  story: Story
  role: Role
  game: SharedGame
  progress: { roles: string[]; outcomes: string[]; stories: string[] }
  onRestart: () => void
  onOtherStory: () => void
}) {
  const rounds = story.rounds
  const outcome = decideOutcome(game.state)
  const fxWords = (i: number, k: number) => {
    const e = rounds[i].options[k].effect
    return M_KEYS.filter((s) => e[s] !== 0)
      .map((s) => `${M_LABELS[s]}${e[s] > 0 ? '▲' : '▼'}`)
      .join(' ')
  }
  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">REPORT</span>
        <span>影響報告</span>
      </div>
      <Scene>
        <PixelCharacter look={role.look} size={72} />
      </Scene>
      <div className="panel ending-card">
        <div className="ending-title">{outcome.title}</div>
        <p className="ending-story">{outcome.story}</p>
        <p className="note">每個決定都有得有失，沒有標準答案。</p>
      </div>

      <SharedMeters state={game.state} />
      {game.detail && (
        <>
          <p className="note">更細的來看（共同購買）：</p>
          <SharedMeters state={game.detail} detail />
        </>
      )}

      <div className="panel ending-card">
        <div className="ending-title">這件事，{game.cast.length} 個人的處境</div>
        {ROLE_ORDER.filter((id) => game.cast.includes(id)).map((id) => {
          const who = roles.find((x) => x.id === id)!
          return (
            <p className="ending-story" key={id}>
              <strong>{id === role.id ? `你（${who.name}）` : who.name}</strong>
              <span className="note">（{roleReport[id].stake}）</span>：{describeRole(id, game.state)}
            </p>
          )
        })}
      </div>

      <div className="panel ending-card">
        <div className="ending-title">每一輪發生了什麼</div>
        <ol className="timeline">
          {game.history.map((h) => {
            const who = roles.find((x) => x.id === h.roleId)!
            const o = rounds[h.roundIndex].options[h.optionIndex]
            const co = rounds[h.roundIndex].co?.[role.id as keyof NonNullable<(typeof rounds)[number]['co']>]
            const mine = h.byPlayer && h.roleId !== role.id && co
            return (
              <li key={h.roundIndex}>
                <span className="who">{mine ? `你（${role.name}）` : h.byPlayer ? `你（${who.name}）` : who.name}</span>：{mine ? co.options[h.optionIndex] : o.text}
                <br />
                <span className="fx">{fxWords(h.roundIndex, h.optionIndex)}</span>
              </li>
            )
          })}
        </ol>
      </div>

      <div className="panel ending-card">
        <div className="ending-title">你的圖鑑</div>
        <p className="ending-story">
          已體驗角色 {progress.roles.length} / {ROLE_ORDER.length}，已玩故事 {progress.stories.length} / {stories.length}，已收集共同結果 {progress.outcomes.length} / {outcomes.length * stories.length}。
          換個角色再玩，看看同一件事在別人身上是什麼感覺。
        </p>
      </div>

      <div className="panel ending-card">
        <div className="ending-title">這件事在真實的合作社裡</div>
        <ul className="service-list">
          {[...services].sort((a, b) => Number(b.name === story.service) - Number(a.name === story.service)).map((s) => (
            <li key={s.name}>
              <strong>{s.name}</strong>{s.name === story.service ? '（這次體驗的）' : ''}：{s.hint}
            </li>
          ))}
        </ul>
      </div>

      <button type="button" className="btn btn-primary" onClick={onOtherStory}>
        同一個角色，換個故事
      </button>
      <button type="button" className="btn btn-secondary" onClick={onRestart}>
        換個角色再玩
      </button>
      <a className="btn btn-secondary" href={COOP_URL} target="_blank" rel="noreferrer">
        認識十里方圓
      </a>
      <p className="note">本遊戲的角色、事件與數值皆為虛構模擬，並非合作社真實發生的事。</p>
    </div>
  )
}
