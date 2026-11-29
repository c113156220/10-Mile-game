import { stories } from '../data/stories'
import type { Role } from '../types'
import PixelCharacter from '../components/PixelCharacter'

/** 選故事：4 個故事對應簡報第 18 頁的 4 個真實服務，所有角色都能玩。 */
export default function StoryPickScreen({ role, onPick, onBack }: { role: Role; onPick: (storyId: string) => void; onBack: () => void }) {
  return (
    <div className="screen">
      <div className="panel role-card">
        <PixelCharacter look={role.look} size={56} />
        <div>
          <div className="role-name">{role.name}</div>
          <div className="role-tagline">想過哪一件事？</div>
        </div>
      </div>
      <div className="options">
        {stories.map((s, i) => (
          <button key={s.id} type="button" className="option" onClick={() => onPick(s.id)}>
            <span className="option-id">{i + 1}</span>
            <span className="option-text">
              <strong>{s.title}</strong>
              <br />
              <small>{s.tagline}</small>
            </span>
          </button>
        ))}
      </div>
      <button type="button" className="btn btn-secondary" onClick={onBack}>
        換個角色
      </button>
      <p className="note">每個故事都對應合作社的真實服務。內容為虛構模擬。</p>
    </div>
  )
}
