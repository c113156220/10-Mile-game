import PixelCharacter from '../components/PixelCharacter'
import { M_KEYS, M_LABELS } from '../data/shared'
import { LEVELS, levelOf } from '../life/exp'
import { PEOPLE, groupOf } from './data'
import { SDG_COLORS } from './sdg'
import { Face } from './Stage'
import type { TyphoonResult } from './types'

const METER_COLORS: Record<string, string> = { balance: '#A8B99A', community: '#426B53', efficiency: '#DDA36C' }

/** 態度 → 文字。-2..2：支持、傾向、猶豫、反對。 */
const stanceOf = (n: number) => (n >= 2 ? { t: '支持', c: 'yes' } : n === 1 ? { t: '傾向', c: 'lean' } : n === 0 ? { t: '猶豫', c: 'maybe' } : { t: '反對', c: 'no' })

const shareUrl = () => `${window.location.host}${window.location.pathname}`.replace(/index\.html$/, '')

/** 聊天泡泡：你說的話靠右，別人靠左。 */
function Bubble({ id, who, text, mine }: { id: string; who: string; text: string; mine: boolean }) {
  return (
    <div className={`st-msg${mine ? ' mine' : ''}`}>
      {!mine && <Face id={id} />}
      <div className="st-msg-main">
        {!mine && <span className="st-msg-name">{who}</span>}
        <div className="st-bubbletext">{text}</div>
      </div>
    </div>
  )
}

function SdgBadges({ sdg }: { sdg: TyphoonResult['sdg'] }) {
  return (
    <div className="rp-sdgs">
      {sdg.map((g) => (
        <span key={g.n} className="rp-sdg">
          <i style={{ background: SDG_COLORS[g.n] }} />
          SDG {g.n} {g.name}
        </span>
      ))}
    </div>
  )
}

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
  const playerId = groupOf(result.group).person
  const player = PEOPLE[playerId]
  return (
    <div className="screen rp">
      <div className="topbar">
        <span className="pixel-font">REPORT</span>
        <span>颱風過後・結果卡</span>
      </div>

      <section className="rp-card" aria-label="結果卡">
        <div className="rp-who">
          <PixelCharacter look={player.look} size={40} />
          <div>
            <div className="rp-story">{result.storyTitle}</div>
            <div className="rp-role">{player.name}・颱風過後</div>
          </div>
        </div>
        <div className="rp-result">
          <div className="rp-outcome">{result.outcome.title}</div>
          <p className="rp-line">{result.outcome.story}</p>
        </div>
        <div className="rp-body">
          <div className="rp-h">4 位有票的人</div>
          <div className="rp-voters">
            {result.voters.map((v) => {
              const st = stanceOf(v.stance)
              return (
                <div key={v.id} className="rp-voter">
                  <Face id={v.id} size={44} />
                  <span className="rp-vname">{v.name}</span>
                  <span className={`rp-chip ${st.c}`}>{st.t}</span>
                </div>
              )
            })}
          </div>
          <div className="rp-meters">
            {M_KEYS.map((k) => (
              <div key={k} className="rp-meter">
                <span className="rp-mlabel">{M_LABELS[k]}</span>
                <div className="rp-bar" role="meter" aria-label={M_LABELS[k]} aria-valuemin={0} aria-valuemax={10} aria-valuenow={result.state[k]}>
                  <div style={{ width: `${result.state[k] * 10}%`, background: METER_COLORS[k] }} />
                </div>
                <span className="rp-mnum">{result.state[k]}/10</span>
              </div>
            ))}
          </div>
          <SdgBadges sdg={result.sdg} />
          <div className="rp-foot">
            <span className="rp-invite">
              你也來試試：合作社的一天
              <small>{shareUrl()}</small>
            </span>
          </div>
        </div>
      </section>
      <p className="rp-hint">想分享？截圖上面這張卡就好。</p>

      <details className="rp-more">
        <summary>聊聊現場怎麼發生的</summary>
        {result.log.length === 0 && <p className="chat">這次你沒有開口說服任何人。</p>}
        <div className="st-chat rp-log">
          {result.log.map((l, i) => (
            <Bubble key={i} id={l.id} who={l.who} text={l.text} mine={l.id === playerId} />
          ))}
        </div>
        <div className="rp-sep">大家最後的反應</div>
        <div className="st-chat rp-log">
          {result.reactions.map((r) => (
            <Bubble key={r.id} id={r.id} who={r.who} text={r.text} mine={false} />
          ))}
        </div>
      </details>

      <details className="rp-more">
        <summary>說服經驗值</summary>
        <p className="chat">
          這局 +{result.exp}，累計 {expTotal}，目前是「{lvl.name}」。
          {nextLvl ? `再 ${nextLvl.at - expTotal} 點升為「${nextLvl.name}」。` : '已經是最高等級。'}
        </p>
      </details>

      <button type="button" className="btn btn-primary" onClick={onAgain}>
        再玩一次這個角色
      </button>
      <div className="rp-two">
        <button type="button" className="btn btn-secondary" onClick={onDraw}>
          重新抽角色
        </button>
        <button type="button" className="btn btn-secondary" onClick={onHome}>
          回首頁
        </button>
      </div>
      <p className="note">故事皆為虛構，人物、情境與數值與任何真實事件無關。SDGs 標示僅表示故事主題的關聯。</p>
    </div>
  )
}
