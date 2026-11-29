import { M_HINTS, M_KEYS, M_LABELS, S_HINTS, S_KEYS, S_LABELS } from '../data/shared'
import type { SState } from '../data/shared'

const COLORS: Record<string, string> = {
  balance: '#A8B99A',
  community: '#426B53',
  efficiency: '#DDA36C',
  supply: '#DDA36C',
  delivery: '#6A93B3',
  labor: '#A8B99A',
  trust: '#426B53',
}

interface Def {
  key: string
  label: string
  hint: string
}

const MAIN: Def[] = M_KEYS.map((k) => ({ key: k, label: M_LABELS[k], hint: M_HINTS[k] }))
const DETAIL: Def[] = S_KEYS.map((k) => ({ key: k, label: S_LABELS[k], hint: S_HINTS[k] }))

/** 數值條：預設顯示三項主要數值；detail 為 true 時顯示共同購買的四項細節。只顯示長度，不顯示精確數字。 */
export default function SharedMeters({
  state,
  deltas,
  detail = false,
}: {
  state: Record<string, number> | SState
  deltas?: Record<string, number>
  detail?: boolean
}) {
  const defs = detail ? DETAIL : MAIN
  const st = state as Record<string, number>
  return (
    <div className="panel meters">
      {defs.map(({ key, label, hint }) => {
        const d = deltas?.[key]
        return (
          <div className="meter-row" key={key}>
            <div className="meter-label">
              {label}
              <small className="meter-hint">{hint}</small>
            </div>
            <div className="meter-bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={10} aria-valuenow={st[key]}>
              <div className="meter-fill" style={{ width: `${st[key] * 10}%`, background: COLORS[key] }} />
            </div>
            <div className="meter-delta">{d === undefined ? '' : d > 0 ? '▲ 增加' : d < 0 ? '▼ 減少' : '－ 不變'}</div>
          </div>
        )
      })}
    </div>
  )
}
