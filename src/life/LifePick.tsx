import PixelCharacter from '../components/PixelCharacter'
import { roles } from '../data/roles'
import { allocEvent, crisisEvent, voteEvent } from './data'
import { levelOf, readExp } from './exp'
import { KIND_LABEL } from './types'
import type { EventKind } from './types'

const events: { kind: EventKind; id: string; title: string; tagline: string; protagonist: string }[] = [
  { kind: 'vote', ...voteEvent },
  { kind: 'alloc', ...allocEvent },
  { kind: 'crisis', ...crisisEvent },
]

/** 選一件新竹生活裡的合作社事。每件事的主角固定，玩法不同。 */
export default function LifePick({ onPick, onBack }: { onPick: (kind: EventKind) => void; onBack: () => void }) {
  const exp = readExp()
  return (
    <div className="screen">
      <h1 className="h2">今天合作社發生了什麼事？</h1>
      <p className="note">新竹的生活裡，合作社每天都有要一起決定的事。選一件，你就是那件事的主角。</p>
      <div className="options">
        {events.map((e) => {
          const r = roles.find((x) => x.id === e.protagonist)!
          return (
            <button key={e.id} type="button" className="option" onClick={() => onPick(e.kind)}>
              <span className="option-id" style={{ fontSize: 11, padding: '0 4px', textAlign: 'center' }}>
                {KIND_LABEL[e.kind]}
              </span>
              <span className="option-text" style={{ gap: 10 }}>
                <PixelCharacter look={r.look} size={40} />
                <span>
                  <strong>{e.title}</strong>
                  <br />
                  <small>{e.tagline}</small>
                </span>
              </span>
            </button>
          )
        })}
      </div>
      <p className="note">
        你的說服經驗值：{exp}（{levelOf(exp).name}）。投票事件玩得越好，經驗值越高。
      </p>
      <button type="button" className="btn btn-secondary" onClick={onBack}>
        回首頁
      </button>
      <p className="note">情境與數值皆為虛構模擬，細節待合作社確認。</p>
    </div>
  )
}
