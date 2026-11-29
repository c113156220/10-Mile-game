import { useState } from 'react'
import DialogBox from '../components/DialogBox'
import PixelCharacter from '../components/PixelCharacter'
import Scene from '../components/Scene'
import SharedMeters from '../components/SharedMeters'
import { roles } from '../data/roles'
import { sharedEvent } from '../data/shared'
import type { RoleId, SState } from '../data/shared'

/** 共同事件頁：先說明這一回合大家共同遇到的事，並列出這一局有出場的角色。 */
export default function SharedEventScreen({ state, cast, onContinue }: { state: SState; cast: RoleId[]; onContinue: () => void }) {
  const [ready, setReady] = useState(false)
  return (
    <div className="screen">
      <div className="topbar">
        <span className="pixel-font">EVENT</span>
        <span>{sharedEvent.title}</span>
      </div>
      <SharedMeters state={state} />
      <Scene>
        <div className="duo" style={{ gap: cast.length > 5 ? 6 : cast.length > 3 ? 24 : 56 }}>
          {cast.map((id) => (
            <PixelCharacter key={id} look={roles.find((x) => x.id === id)!.look} size={cast.length > 5 ? 30 : 48} />
          ))}
        </div>
      </Scene>
      <DialogBox speaker="今天的事" text={sharedEvent.narration} onFinish={() => setReady(true)} />
      <button type="button" className="btn btn-primary" onClick={onContinue} disabled={!ready}>
        開始第一輪
      </button>
      <p className="note">這一局有 {cast.length} 位角色：{cast.map((id) => roles.find((x) => x.id === id)?.name).join('、')}。{!ready && '（點對話框可跳過）'}</p>
    </div>
  )
}
