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

/** 取第一句（引號裡的句號不算結尾）。 */
function firstSentence(text: string) {
  let depth = 0
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (ch === '「') depth++
    else if (ch === '」') depth = Math.max(0, depth - 1)
    else if (depth === 0 && '。！？'.includes(ch)) return text.slice(0, i + 1)
  }
  return text
}

const shareUrl = () => `${window.location.host}${window.location.pathname}`.replace(/index\.html$/, '')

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
  const player = PEOPLE[groupOf(result.group).person]
  const first = firstSentence(result.outcome.story)
  const more = result.outcome.story.length > first.length
  const carry = result.outcome.id === 'carry'
  // 還沒被說服的人裡，挑最接近點頭的 1～2 位
  const retry = result.voters
    .filter((v) => v.stance < 1)
    .sort((a, b) => b.stance - a.stance)
    .slice(0, 2)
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
          <p className="rp-line">{first}</p>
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
        </div>
      </section>

      {retry.length > 0 ? (
        <section className="panel rp-retry">
          <div className="rp-title">如果當時換個說法……</div>
          <p className="rp-sub">這{retry.length === 1 ? '位' : '幾位'}還沒被你說服。直接回應他們在意的事，通常最有效。</p>
          {retry.map((v) => {
            const st = stanceOf(v.stance)
            return (
              <div key={v.id} className="rp-retry-item">
                <div className="rp-retry-head">
                  <Face id={v.id} size={32} />
                  <b>{v.name}</b>
                  <span className={`rp-chip ${st.c}`}>{st.t}</span>
                </div>
                <p className="rp-quote">
                  <span className="rp-tag">他說</span>「{v.concern}」
                </p>
                <p className="rp-quote">
                  <span className="rp-tag you">你說</span>
                  {v.said ? `「${v.said}」` : '你沒有對他開口。'}
                </p>
              </div>
            )
          })}
          <p className="rp-sub">換個說法再試一次，他可能會點頭。</p>
        </section>
      ) : (
        <section className="panel rp-retry">
          <div className="rp-title">四位都站在你這邊</div>
          <p className="rp-sub">換個身分再來一次，聽聽別人的難處。</p>
        </section>
      )}

      <section className="rp-sharewrap">
        <div className="rp-h">想分享？截圖這張卡</div>
        <div className="rp-share">
          <div className="rp-share-top">
            <span>合作社的一天</span>
            <span>颱風過後</span>
          </div>
          <div className="rp-share-pic">
            {carry && (
              <>
                <b className="rp-heart l">♥</b>
                <b className="rp-heart r">♥</b>
              </>
            )}
            <PixelCharacter look={player.look} size={104} />
          </div>
          <div className="rp-share-title">{result.outcome.title}</div>
          <div className="rp-share-line">
            我是{player.name}。
            <br />4 位有票的人，{result.agree} 位站在我這邊。
          </div>
          <div className="rp-share-sdg">
            {result.sdg.map((g) => (
              <span key={g.n}>
                <i style={{ background: SDG_COLORS[g.n] }} />
                SDG {g.n} {g.name}
              </span>
            ))}
          </div>
          <div className="rp-share-foot">
            你也來試試：合作社的一天
            <small>{shareUrl()}</small>
          </div>
        </div>
      </section>

      {more && (
        <details className="rp-more">
          <summary>結局故事</summary>
          <p className="ending-story">{result.outcome.story}</p>
          <p className="note">每個決定都有得有失，沒有標準答案。</p>
        </details>
      )}
      <details className="rp-more">
        <summary>聊聊現場怎麼發生的</summary>
        {result.log.length === 0 && <p className="chat">這次你沒有開口說服任何人。</p>}
        {result.log.map((l, i) => (
          <p key={i} className="chat">
            <strong>{l.who}</strong>：{l.text}
          </p>
        ))}
      </details>
      <details className="rp-more">
        <summary>大家最後的反應</summary>
        {result.reactions.map((r) => (
          <p key={r.who} className="chat">
            <strong>{r.who}</strong>：「{r.text}」
          </p>
        ))}
      </details>
      <div className="panel rp-exp">
        <b>說服經驗值</b>
        <span>
          +{result.exp}・{lvl.name}（累計 {expTotal}
          {nextLvl ? `，再 ${nextLvl.at - expTotal} 升級` : ''}）
        </span>
      </div>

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
