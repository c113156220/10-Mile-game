import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import { roles } from '../data/roles'

export default function StartScreen({ onStart, onLife, onClassic }: { onStart: () => void; onLife?: () => void; onClassic?: () => void }) {
  const farmer = roles[0]
  return (
    <div className="screen center">
      <h1 className="title">合作社的一天</h1>
      <p className="eyebrow">今天，想走進哪個故事？</p> 
      <Scene tall>
        <PixelCharacter look={farmer.look} size={96} />
      </Scene>
      <p className="lead">換個身分，聽聽每個人的難處。</p>
      <button type="button" className="btn btn-primary" onClick={onStart}>
        開始遊戲
      </button>
      {onLife && (
        <button type="button" className="btn btn-secondary" onClick={onLife}>
          新竹生活：三種玩法範例
        </button>
      )}
      {onClassic && (
        <button type="button" className="btn btn-secondary" onClick={onClassic}>
          舊版：8 角色四輪決策
        </button>
      )}
      <p className="note">約 3 分鐘，手機打開網頁就能玩。故事與數值皆為虛構模擬。</p>
      <p className="note">匿名統計遊玩次數，不蒐集個人資料。</p>
    </div>
  )
}
