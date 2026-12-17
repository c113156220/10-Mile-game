import PixelCharacter from '../components/PixelCharacter'
import SharedMeters from '../components/SharedMeters'
import { LEVELS, levelOf } from '../life/exp'
import { PEOPLE, groupOf } from './data'
import type { TyphoonResult } from './types'

export default function TyphoonReport({
  result,
  expTotal,
  onAgain,
  onDraw,
  onHome,
}: {
  result: TyphoonResult
  expTotal: number
  onAgain: () => void
  onDraw: () => void
  onHome: () => void
}) {
  const lvl = levelOf(expTotal)
  const nextLvl = LEVELS.find((l) => l.at > expTotal)
  const player = PEOPLE[groupOf(result.group).person]
  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">REPORT</span>
        <span>颱風過後・影響報告</span>
      </div>
      <div className="panel role-card">
        <PixelCharacter look={player.look} size={64} />
        <div>
          <div className="role-name">{result.storyTitle}</div>
          <div className="role-tagline">{player.name}</div>
        </div>
      </div>
      <div className="panel">
        <div className="ending-title">{result.outcome.title}</div>
        <p className="ending-story">{result.outcome.story}</p>
        <p className="note">四位有票的人裡，有 {result.agree} 位站在你這邊。每個決定都有得有失，沒有標準答案。</p>
      </div>
      <div className="panel">
        <div className="ending-title">對應的永續發展目標（SDGs）</div>
        <p className="chat">{result.sdg.map((g) => `SDG ${g.n} ${g.name}`).join('、')}</p>
      </div>
      <SharedMeters state={result.state} />
      <div className="panel">
        <div className="ending-title">聊聊現場怎麼發生的</div>
        {result.log.length === 0 && <p className="chat">這次你沒有開口說服任何人。</p>}
        {result.log.map((l, i) => (
          <p key={i} className="chat">
            <strong>{l.who}</strong>：{l.text}
          </p>
        ))}
      </div>
      <div className="panel">
        <div className="ending-title">大家最後的反應</div>
        {result.reactions.map((r) => (
          <p key={r.who} className="chat">
            <strong>{r.who}</strong>：「{r.text}」
          </p>
        ))}
      </div>
      <div className="panel">
        <div className="ending-title">說服經驗值</div>
        <p>
          這局 +{result.exp}，累計 {expTotal}，目前是「{lvl.name}」。
          {nextLvl ? `再 ${nextLvl.at - expTotal} 點升為「${nextLvl.name}」。` : '已經是最高等級。'}
        </p>
      </div>
      <button type="button" className="btn btn-primary" onClick={onAgain}>
        再玩一次這個角色
      </button>
      <button type="button" className="btn btn-secondary" onClick={onDraw}>
        重新抽角色
      </button>
      <button type="button" className="btn btn-secondary" onClick={onHome}>
        回首頁
      </button>
      <p className="note">故事皆為虛構，人物、情境與數值與任何真實事件無關。SDGs 標示僅表示故事主題的關聯。</p>
    </div>
  )
}
