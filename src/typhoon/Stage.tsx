import type { CSSProperties, ReactNode } from 'react'
import Emote from '../components/Emote'
import PixelCharacter from '../components/PixelCharacter'
import type { Mood } from '../types'
import { PEOPLE, labelOf } from './data'
import { Item } from './Items'
import type { Bg, ChatMsg } from './types'

/** 群組訊息的頭像：只畫臉，跟著表情變。 */
export function Face({ id, size = 30, mood }: { id: string; size?: number; mood?: Mood }) {
  const p = PEOPLE[id]
  if (!p) return null
  return (
    <span className="st-face" style={{ width: size, height: size * 0.8 }}>
      <PixelCharacter look={p.look} size={size} crop="face" mood={mood} />
    </span>
  )
}

/** 手機畫面：群組訊息、公告卡片、購買頁都放在這裡。 */
export function PhoneFrame({ title, children, toast }: { title: string; children: ReactNode; toast?: string }) {
  return (
    <div className="st-phoneframe">
      <div className="st-phonebar">{title}</div>
      <div className="st-phonebody">{children}</div>
      {toast && <div className="st-toast">{toast}</div>}
    </div>
  )
}

/** 購買頁：可點的地方直接做在按鈕上，不同螢幕尺寸位置才不會跑掉。 */
export function ShopView({ onBuy, onJoin }: { onBuy?: () => void; onJoin?: () => void }) {
  return (
    <div className="st-shop">
      <div className="st-rice" />
      <div className="st-shop-title">風雨過後・新米預購</div>
      <div className="st-shop-tags">
        <span>預購開跑</span>
        <span>社員優先</span>
      </div>
      {onBuy ? (
        <button type="button" className="st-buy hot" onClick={onBuy}>購買</button>
      ) : (
        <div className="st-buy">購買</div>
      )}
      {onJoin ? (
        <button type="button" className="st-link hot" onClick={onJoin}>如何入社？</button>
      ) : (
        <div className="st-link">如何入社？</div>
      )}
    </div>
  )
}

/** 訊息時間：沒指定就從這串聊天的起始時間（預設 21:40）起，依順序一則一則往後排。 */
const msgTime = (m: ChatMsg, i: number, at = '21:40') => {
  if (m.time) return m.time
  const [h, mm] = at.split(':').map(Number)
  const t = h * 60 + mm + i + (i >> 1)
  return `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

/** 群組聊天：日期分隔、傳送時間、已讀、對方正在輸入。 */
export function ChatView({ msgs, shown, player, typing, at }: { msgs: ChatMsg[]; shown: number; player: string; typing?: string; at?: string }) {
  const visible = msgs.slice(0, shown)
  let lastMine = -1
  visible.forEach((m, i) => {
    if (m.who === player) lastMine = i
  })
  return (
    <div className="st-chat">
      <div className="st-date"><span>今天</span></div>
      {visible.map((m, i) => {
        const mine = m.who === player
        return (
          <div key={i} className={`st-msg${mine ? ' mine' : ''}`}>
            {!mine && <Face id={m.who} mood={m.mood} />}
            <div className="st-msg-main">
              {!mine && <span className="st-msg-name">{labelOf(m.who)}</span>}
              <div className="st-bubblerow">
                {m.post ? (
                  <div className="st-post">
                    <b className="st-post-title">{m.post.title}</b>
                    {m.post.lines.map((l) => (
                      <span key={l}>{l}</span>
                    ))}
                    <em className="st-post-badge">{m.post.badge}</em>
                  </div>
                ) : (
                  <div className="st-bubbletext">{m.text}</div>
                )}
                <span className="st-meta">
                  {i === lastMine && <span>已讀 {Math.min(2 + shown, 12)}</span>}
                  <span>{msgTime(m, i, at)}</span>
                </span>
              </div>
            </div>
          </div>
        )
      })}
      {typing && (
        <div className="st-msg">
          <Face id={typing} />
          <div className="st-msg-main">
            <span className="st-msg-name">{labelOf(typing)}</span>
            <div className="st-bubbletext st-typing" aria-label="正在輸入">
              <i /><i /><i />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const REACT_NEUTRAL = ['嗯。', '喔？', '原來如此。', '（點點頭）']
const REACT_YES = ['嗯嗯。', '對啊。', '有道理。']
const REACT_MAYBE = ['嗯……', '這樣喔。', '是喔……']
const REACT_NO = ['唉。', '……', '這個嘛……']

const hashOf = (t: string) => Array.from(t).reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)

/** 有人說話時，桌邊偶爾有別人跟著應一聲（約三句一次）。依台詞算出，同一句每次都一樣。 */
export function Reaction({ text, cast, speaker, player, stances }: { text: string; cast: string[]; speaker: string; player?: string; stances?: Record<string, number> }) {
  const h = hashOf(text)
  const others = cast.filter((id) => id !== speaker && id !== player && PEOPLE[id])
  if (h % 3 !== 0 || others.length === 0) return null
  const who = others[(h >>> 3) % others.length]
  const st = stances?.[who]
  const pool = st === undefined ? REACT_NEUTRAL : st >= 1 ? REACT_YES : st === 0 ? REACT_MAYBE : REACT_NO
  return (
    <div key={text} className="st-react">
      <Face id={who} size={26} />
      <span>
        <b>{PEOPLE[who].name}</b>
        {pool[(h >>> 6) % pool.length]}
      </span>
    </div>
  )
}

/** 全螢幕場景的背景：純 CSS，不用圖檔。 */
export function StageBg({ bg, phone }: { bg: Bg; phone?: ReactNode }) {
  return (
    <div className={`st-bg st-${bg}`} aria-hidden={bg === 'phone' ? undefined : true}>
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
      {bg === 'phone' && phone}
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
      {bg === 'room' && (
        <>
          <div className="st-roomwin"><span /><span /></div>
          <div className="st-roomboard" />
          <div className="st-roomtable" />
        </>
      )}
      {(bg === 'endCarry' || bg === 'endStudy' || bg === 'endAlone') && (
        <>
          <div className="st-sun low" />
          <div className="st-endhills" />
          {bg === 'endCarry' && <div className="st-endstalks">{Array.from({ length: 8 }).map((_, i) => <i key={i} className={`stalk s${i}`} />)}</div>}
          {bg === 'endStudy' && <div className="st-endlamp" />}
          {bg !== 'endCarry' && (
            <div className="st-silhs">
              {Array.from({ length: bg === 'endStudy' ? 3 : 5 }).map((_, i) => <i key={i} />)}
            </div>
          )}
          <div className="st-endground" />
        </>
      )}
    </div>
  )
}

const stanceLabel = (n: number) => (n <= -1 ? '反對' : n === 0 ? '猶豫' : n === 1 ? '傾向' : '支持')

/** 一個人：像素角色、名字與角色、態度標籤、頭上的情緒。 */
function Person({
  id,
  size,
  speaking,
  player,
  stance,
  mood,
  emote,
  pulse,
  style,
}: {
  id: string
  size: number
  speaking: boolean
  player?: string
  stance?: number
  mood: Mood
  emote: boolean
  pulse: boolean
  style?: CSSProperties
}) {
  const p = PEOPLE[id]
  if (!p) return null
  const lean = stance === undefined ? '' : stance >= 1 ? ' lean' : stance <= -1 ? ' away' : ''
  return (
    <div className={`st-char${speaking ? ' speaking' : ''}${lean}${pulse ? ' pulse' : ''}`} style={style}>
      {stance !== undefined && <span className={`st-stance s${Math.max(-1, Math.min(2, stance))}`}>{stanceLabel(stance)}</span>}
      <span className="st-sprite">
        <PixelCharacter look={p.look} size={size} mood={mood} />
        {emote && <Emote key={`${id}-${mood}`} mood={mood} size={Math.max(16, size * 0.4)} />}
      </span>
      <span className="st-name">
        {p.name}
        {id === player ? '（你）' : ''}
        {p.tag && <small>{p.tag}</small>}
      </span>
    </div>
  )
}

interface CastProps {
  cast: string[]
  speaker?: string
  player?: string
  stances?: Record<string, number>
  moods: Record<string, Mood>
  /** 剛被影響的人：播放一次動作 */
  pulse?: string
  /** 每個人頭上都冒情緒（結局用） */
  allEmote?: boolean
}

/** 一排站著（田邊、咖啡館等） */
export function CastRow({ cast, speaker, player, stances, moods, pulse, allEmote }: CastProps) {
  const size = cast.length >= 5 ? 52 : 72
  return (
    <div className={`st-cast${allEmote ? ' all-emote' : ''}`}>
      {cast.map((id) => (
        <Person
          key={id}
          id={id}
          size={size}
          speaking={id === speaker}
          player={player}
          stance={stances?.[id]}
          mood={moods[id] ?? 'normal'}
          emote={!!allEmote || id === speaker || id === pulse}
          pulse={id === pulse}
        />
      ))}
    </div>
  )
}

/** 圍成一圈：你坐在最下面，其他人繞著圓桌。mini 時縮到角落。 */
export function RingCast({ cast, speaker, player, stances, moods, pulse, mini }: CastProps & { mini?: boolean }) {
  const n = cast.length
  // 你固定在最下方，其他人依序繞圈
  const order = player && cast.includes(player) ? [player, ...cast.filter((c) => c !== player)] : cast
  return (
    <div className={`st-ring${mini ? ' mini' : ''}`}>
      {order.map((id, i) => {
        const a = (90 + (i * 360) / n) * (Math.PI / 180)
        const x = 50 + 41 * Math.cos(a)
        const y = 50 + 34 * Math.sin(a)
        return (
          <Person
            key={id}
            id={id}
            size={mini ? 44 : 38}
            speaking={id === speaker}
            player={player}
            stance={mini ? undefined : stances?.[id]}
            mood={moods[id] ?? 'normal'}
            emote={!mini && (id === speaker || id === pulse)}
            pulse={!mini && id === pulse}
            style={{ left: `${x}%`, top: `${y}%` }}
          />
        )
      })}
    </div>
  )
}

/** 第一人稱特寫：說話的人面對面看著你，其他人縮在角落。 */
export function Closeup({ id, mood }: { id: string; mood: Mood }) {
  const p = PEOPLE[id]
  if (!p) return null
  return (
    <div className="st-close">
      <div className="st-portrait">
        <PixelCharacter look={p.look} size={170} mood={mood} />
        <Emote key={`${id}-${mood}`} mood={mood} size={44} />
      </div>
      <div className="st-plate">{labelOf(id)}</div>
    </div>
  )
}

/** 場景裡可以點的東西。有 icon 就畫一個小物件放在場景上；沒有 icon 但有 box，就是點場景裡原本畫好的東西（窗、公布欄、書櫃）。 */
export function Hotspot({
  label, x, y, icon, size, box, onTap,
}: { label: string; x: number; y: number; icon?: string; size?: number; box?: [number, number]; onTap: () => void }) {
  const dot = icon ? { width: (size ?? 48) + 10, height: (size ?? 48) + 10 } : box ? { width: box[0], height: box[1] } : undefined
  return (
    <button type="button" className={`st-hot${icon ? ' with-item' : box ? ' on-object' : ''}`} style={{ left: `${x}%`, top: `${y}%` }} onClick={onTap}>
      <span className="st-hot-dot" style={dot}>
        {icon && <Item id={icon} size={size} />}
      </span>
      <span className="st-hot-label">{label}</span>
    </button>
  )
}

export function StageFrame({ children }: { children: ReactNode }) {
  return <div className="st">{children}</div>
}
