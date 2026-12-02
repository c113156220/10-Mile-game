import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import SharedMeters from '../components/SharedMeters'
import { roles } from '../data/roles'
import { LEVELS, levelOf } from './exp'
import { KIND_LABEL } from './types'
import type { LifeResult } from './types'

const nameOf = (id: string) => roles.find((r) => r.id === id)?.name ?? id

export default function LifeReport({
  result,
  expTotal,
  onAgain,
  onPick,
  onHome,
}: {
  result: LifeResult
  expTotal: number
  onAgain: () => void
  onPick: () => void
  onHome: () => void
}) {
  const lvl = levelOf(expTotal)
  const nextLvl = LEVELS.find((l) => l.at > expTotal)
  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">REPORT</span>
        <span>
          {KIND_LABEL[result.kind]}・影響報告
        </span>
      </div>
      <Scene>
        <PixelCharacter look={roles.find((r) => r.id === (result.reactions[0]?.roleId ?? 'farmer'))!.look} size={64} />
      </Scene>
      <div className="panel">
        <div className="ending-title">{result.outcomeTitle}</div>
        <p className="ending-story">{result.outcomeStory}</p>
        <p className="note">{result.title}。每個決定都有得有失，沒有標準答案。</p>
      </div>
      <SharedMeters state={result.state} />
      <div className="panel">
        <div className="ending-title">這件事怎麼發生的</div>
        {result.lines.map((l, i) => (
          <p key={i} className="chat">
            <strong>{l.who}</strong>：{l.text}
          </p>
        ))}
      </div>
      <div className="panel">
        <div className="ending-title">大家最後的反應</div>
        {result.reactions.map((r, i) => (
          <p key={i} className="chat">
            <strong>{nameOf(r.roleId)}</strong>：「{r.text}」
          </p>
        ))}
      </div>
      {result.kind === 'vote' && (
        <div className="panel">
          <div className="ending-title">說服經驗值</div>
          <p>
            這局 +{result.exp}，累計 {expTotal}，目前是「{lvl.name}」。
            {nextLvl ? `再 ${nextLvl.at - expTotal} 點升為「${nextLvl.name}」。` : '已經是最高等級。'}
          </p>
        </div>
      )}
      <button type="button" className="btn btn-primary" onClick={onAgain}>
        再玩一次這件事
      </button>
      <button type="button" className="btn btn-secondary" onClick={onPick}>
        換一件事
      </button>
      <button type="button" className="btn btn-secondary" onClick={onHome}>
        回首頁
      </button>
      <p className="note">本遊戲的情境、角色與數值皆為虛構模擬，並非合作社真實發生的事。</p>
    </div>
  )
}
