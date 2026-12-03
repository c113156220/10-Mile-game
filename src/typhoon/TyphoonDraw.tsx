import { useEffect, useRef, useState } from 'react'
import PixelCharacter from '../components/PixelCharacter'
import { GROUPS, PEOPLE } from './data'
import type { GroupId } from './types'

type Phase = 'idle' | 'drawing' | 'done'

/** 抽角色：8 個群體翻牌，只有已寫好故事的群體會被抽中，其餘標示「故事還在寫」。 */
export default function TyphoonDraw({ onStart, onBack }: { onStart: (g: 'student' | 'cafe') => void; onBack: () => void }) {
  const [phase, setPhase] = useState<Phase>('idle')
  const [active, setActive] = useState(0)
  const timer = useRef<number | undefined>(undefined)
  const pool = GROUPS.filter((g) => g.playable)
  const [picked, setPicked] = useState(pool[0])

  useEffect(() => () => window.clearInterval(timer.current), [])

  const draw = () => {
    const result = pool[Math.floor(Math.random() * pool.length)]
    setPicked(result)
    setPhase('drawing')
    let ticks = 0
    timer.current = window.setInterval(() => {
      ticks++
      setActive((a) => (a + 1) % GROUPS.length)
      if (ticks >= 16) {
        window.clearInterval(timer.current)
        setActive(GROUPS.findIndex((g) => g.id === result.id))
        setPhase('done')
      }
    }, 110)
  }

  const person = PEOPLE[picked.person]
  return (
    <div className="screen">
      <h2 className="h2">抽取你的角色</h2>
      <div className="role-grid">
        {GROUPS.map((g, i) => (
          <div key={g.id} className={`role-chip${i === active && phase !== 'idle' ? ' active' : ''}${g.playable ? '' : ' locked'}`}>
            <PixelCharacter look={PEOPLE[g.person].look} size={40} />
            <span>{g.name}</span>
            {!g.playable && <small>故事還在寫</small>}
          </div>
        ))}
      </div>

      {phase === 'done' ? (
        <div className="panel role-card">
          <PixelCharacter look={person.look} size={80} />
          <div>
            <div className="role-name">
              {picked.name}
              {picked.id === 'cafe' ? '：拾光咖啡館' : `：${person.name}`}
            </div>
            <div className="role-tagline">{picked.relation}</div>
            <p className="role-bg">{picked.vote ? '你有表決權。' : '你沒有表決權，要靠說服有票的人。'}同桌還會有 7 位其他角色。</p>
          </div>
        </div>
      ) : (
        <p className="note">{phase === 'drawing' ? '抽取中…' : '按下按鈕，從 8 個群體中抽一個身分。目前已完成大學生與漂書站主人。'}</p>
      )}

      {phase === 'done' ? (
        <button type="button" className="btn btn-primary" onClick={() => onStart(picked.id as GroupId as 'student' | 'cafe')}>
          開始這一天
        </button>
      ) : (
        <button type="button" className="btn btn-primary" onClick={draw} disabled={phase === 'drawing'}>
          抽取角色
        </button>
      )}
      <button type="button" className="btn btn-secondary" onClick={onBack}>
        回首頁
      </button>
    </div>
  )
}
