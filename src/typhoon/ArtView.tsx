import { ART, type Shape } from './art'

function Piece({ s }: { s: Shape }) {
  const style: React.CSSProperties = {
    left: `${s.x}%`,
    top: `${s.y}%`,
    width: `${s.w}%`,
  }
  if (s.ppl) {
    style.aspectRatio = '1 / 2'
    return (
      <div className="art-p" style={style}>
        <i className="art-head" />
        <b className="art-body" style={{ background: s.ppl }} />
        <u className={s.sad ? 'art-mouth sad' : 'art-mouth'} />
      </div>
    )
  }
  if (s.h !== undefined) style.height = `${s.h}%`
  if (s.c) style.background = s.c
  if (s.bd) style.border = `2px solid ${s.bd}`
  if (s.r) style.transform = `rotate(${s.r}deg)`
  if (s.round) style.borderRadius = '50%'
  if (s.t !== undefined) {
    style.fontSize = `${s.fs ?? 4}cqw`
    style.color = s.tc ?? '#3b2f25'
  }
  return (
    <div className="art-s" style={style}>
      {s.t}
    </div>
  )
}

/** 畫出一組方塊：scene = 疊在背景上的道具；否則是全螢幕特寫。 */
export function ArtView({ id, scene }: { id: string; scene?: boolean }) {
  const art = ART[id]
  if (!art) return null
  return (
    <div className={scene ? 'art art-scene' : 'art art-pic'} style={!scene && art.bg ? { background: art.bg } : undefined} aria-hidden>
      {!scene && art.tag && <span className="art-tag">{art.tag}</span>}
      {art.s.map((s, i) => (
        <Piece key={i} s={s} />
      ))}
    </div>
  )
}
