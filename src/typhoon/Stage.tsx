import type { ReactNode } from 'react'
import PixelCharacter from '../components/PixelCharacter'
import type { Bg } from './types'
import { PEOPLE } from './data'

/** 全螢幕場景的背景：純 CSS，不用圖檔。 */
export function StageBg({ bg, phoneTitle }: { bg: Bg; phoneTitle?: string }) {
  return (
    <div className={`st-bg st-${bg}`} aria-hidden="true">
      {bg === 'night' && (
        <>
          <div className="st-rain" />
          <div className="st-rain r2" />
          <div className="st-flash" />
          <div className="st-roof" />
        </>
      )}
      {bg === 'field' && (
        <>
          <div className="st-sun" />
          <div className="st-cloud" />
          <div className="st-hills" />
          <div className="st-ground">
            {Array.from({ length: 9 }).map((_, i) => (
              <i key={i} className={`stalk s${i}`} />
            ))}
            <b className="puddle p1" />
            <b className="puddle p2" />
          </div>
        </>
      )}
      {bg === 'phone' && (
        <div className="st-phoneframe">
          <div className="st-phonebar">{phoneTitle ?? '十里方圓'}</div>
          <div className="st-bubble b1" />
          <div className="st-bubble b2" />
          <div className="st-bubble b3" />
        </div>
      )}
      {bg === 'talk' && (
        <>
          <div className="st-window"><span /><span /></div>
          <div className="st-lamp l1" />
          <div className="st-lamp l2" />
          <div className="st-table" />
        </>
      )}
      {bg === 'cafe' && (
        <>
          <div className="st-shelf" />
          <div className="st-line">
            <i /><i /><i /><i />
          </div>
          <div className="st-counter" />
        </>
      )}
      {bg === 'door' && (
        <>
          <div className="st-sun low" />
          <div className="st-building" />
          <div className="st-puddles" />
        </>
      )}
    </div>
  )
}

const stanceLabel = (n: number) => (n <= -1 ? '反對' : n === 0 ? '猶豫' : n === 1 ? '傾向' : '支持')

/** 場上的人。有票的人會顯示態度，態度會讓他靠近或轉開。 */
export function CastRow({
  cast,
  speaker,
  player,
  stances,
  pulse,
}: {
  cast: string[]
  speaker?: string
  player?: string
  stances?: Record<string, number>
  /** 剛被影響的人：播放一次動作 */
  pulse?: string
}) {
  const size = cast.length >= 7 ? 40 : cast.length >= 5 ? 52 : 72
  return (
    <div className="st-cast">
      {cast.map((id) => {
        const p = PEOPLE[id]
        if (!p) return null
        const n = stances?.[id]
        const mood = n === undefined ? '' : n >= 1 ? ' lean' : n <= -1 ? ' away' : ''
        return (
          <div key={id} className={`st-char${id === speaker ? ' speaking' : ''}${mood}${id === pulse ? ' pulse' : ''}`}>
            {n !== undefined && <span className={`st-stance s${Math.max(-1, Math.min(2, n))}`}>{stanceLabel(n)}</span>}
            <PixelCharacter look={p.look} size={size} />
            <span className="st-name">
              {p.name}
              {id === player ? '（你）' : ''}
            </span>
          </div>
        )
      })}
    </div>
  )
}

export function Hotspot({ label, x, y, onTap }: { label: string; x: number; y: number; onTap: () => void }) {
  return (
    <button type="button" className="st-hot" style={{ left: `${x}%`, top: `${y}%` }} onClick={onTap}>
      <span className="st-hot-dot" />
      <span className="st-hot-label">{label}</span>
    </button>
  )
}

export function StageFrame({ children }: { children: ReactNode }) {
  return <div className="st">{children}</div>
}
