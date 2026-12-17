import { useState } from 'react'
import StoryScene from './StoryScenes'

interface StoryCard {
  id: string
  title: string
  short: string
  line: string
  sdg: number[]
  /** true 才能玩；其餘顯示「設計中，敬請期待」 */
  ready?: boolean
}

const SDG_COLORS: Record<number, string> = { 2: '#DDA63A', 4: '#C5192D', 8: '#A21942', 10: '#DD1367', 11: '#FD9D24', 12: '#BF8B2E', 13: '#3F7E44', 17: '#19486A' }
const ROLES = ['小農', '經營者', '社員', '大學生', '上班族', '家長', '退休居民', '店家']

/** 故事清單：做好新故事，就把 ready 設為 true，並在 App.tsx 指到它的入口。 */
const STORIES: StoryCard[] = [
  { id: 'typhoon', title: '颱風過後', short: '颱風過後', line: '稻子倒了一半，預購卻一夜爆單。你是誰？你要怎麼開口，請大家幫忙？', sdg: [2, 4, 8, 10, 11, 12, 13, 17], ready: true },
  { id: 'foodshare', title: '社區惜食', short: '社區惜食', line: '市集收攤後，還有三十箱菜，怎麼分出去？', sdg: [12] },
  { id: 'market', title: '社區小農市集', short: '小農市集', line: '攤位只有十個，怎麼分才公平？', sdg: [8, 11] },
  { id: 'digital', title: '鄰里數位小幫手', short: '數位小幫手', line: '長輩漏掉了通知，誰來陪他們？', sdg: [10, 11] },
  { id: 'tableware', title: '減少一次性餐具', short: '一次性餐具', line: '活動後垃圾堆積，能不能改用餐盒？', sdg: [12, 13] },
]

/** 選故事：上面一張大圖，下面一排 5 顆按鈕；目前只有「颱風過後」能玩。 */
export default function StoryMenu({ onPlay, onBack }: { onPlay: (id: string) => void; onBack: () => void }) {
  const [idx, setIdx] = useState(0)
  const cur = STORIES[idx]
  const ready = !!cur.ready
  return (
    <div className="screen menu">
      <header className="menu-head">
        <h1 className="menu-name">合作社的一天</h1>
        <p className="menu-sub">今天，走進哪個故事？</p>
      </header>

      <div className={'menu-pic' + (ready ? '' : ' gray')}>
        <StoryScene id={cur.id} />
        {!ready && <span className="menu-badge">設計中，敬請期待</span>}
      </div>

      <div className="panel menu-info">
        <div className="menu-row">
          <span className="menu-title">{cur.title}</span>
          <span className={'menu-pill' + (ready ? '' : ' off')}>{ready ? '可以玩' : '設計中'}</span>
        </div>
        <span className="menu-line">{cur.line}</span>
        {ready && (
          <div className="menu-roles">
            <span className="menu-roles-note">8 種身分，抽到誰就從誰開始</span>
            <div className="menu-chips">
              {ROLES.map((r) => (
                <span key={r} className="menu-chip">{r}</span>
              ))}
            </div>
          </div>
        )}
        <div className="menu-sdgs">
          {cur.sdg.map((n) => (
            <span key={n} className="menu-sdg">
              <i style={{ background: SDG_COLORS[n] }} />SDG {n}
            </span>
          ))}
        </div>
      </div>

      <div className="menu-picks">
        {STORIES.map((s, i) => (
          <button key={s.id} type="button" aria-label={s.title} aria-pressed={i === idx} className={'menu-pick' + (i === idx ? ' on' : '')} onClick={() => setIdx(i)}>
            <span className={'menu-thumb' + (s.ready ? '' : ' gray')}>
              <StoryScene id={s.id} />
            </span>
            <span className="menu-short">{s.short}</span>
          </button>
        ))}
      </div>

      <div className="menu-actions">
        <button type="button" className="menu-btn menu-back" onClick={onBack}>
          回首頁
        </button>
        <button type="button" className={'menu-btn menu-go' + (ready ? '' : ' off')} disabled={!ready} onClick={() => onPlay(cur.id)}>
          {ready ? '開始這個故事' : '設計中，敬請期待'}
        </button>
      </div>
    </div>
  )
}
