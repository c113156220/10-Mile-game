import { useState } from 'react'
import StartScreen from './screens/StartScreen'
import { track } from './stats'
import { addExp } from './typhoon/exp'
import StoryMenu from './typhoon/StoryMenu'
import TyphoonDraw from './typhoon/TyphoonDraw'
import TyphoonPlay from './typhoon/TyphoonPlay'
import TyphoonReport from './typhoon/TyphoonReport'
import type { GroupId, TyphoonResult } from './typhoon/types'

type Screen = 'start' | 'ty-menu' | 'ty-draw' | 'ty-play' | 'ty-report'

/** 合作社的一天：首頁 → 選故事 → 抽角色 → 故事與說服 → 結果卡。目前只有「颱風過後」可玩。 */
export default function App() {
  const [screen, setScreen] = useState<Screen>('start')
  const [expTotal, setExpTotal] = useState(0)
  const [tyGroup, setTyGroup] = useState<GroupId>('student')
  const [tyRun, setTyRun] = useState(0)
  const [tyResult, setTyResult] = useState<TyphoonResult | null>(null)

  return (
    <main className="app">
      {screen === 'start' && <StartScreen onStart={() => setScreen('ty-menu')} />}
      {screen === 'ty-menu' && <StoryMenu onPlay={() => {
            track('開始')
            setScreen('ty-draw')
          }} onBack={() => setScreen('start')} />}
      {screen === 'ty-draw' && (
        <TyphoonDraw
          onStart={(g) => {
            setTyGroup(g)
            setTyRun((n) => n + 1)
            setScreen('ty-play')
          }}
          onBack={() => setScreen('ty-menu')}
        />
      )}
      {screen === 'ty-play' && (
        <TyphoonPlay
          key={`${tyGroup}-${tyRun}`}
          group={tyGroup}
          onFinish={(r) => {
            setExpTotal(addExp(r.exp))
            setTyResult(r)
            setScreen('ty-report')
          }}
        />
      )}
      {screen === 'ty-report' && tyResult && (
        <TyphoonReport
          result={tyResult}
          expTotal={expTotal}
          onAgain={() => {
            // 重玩算新的一輪，跳過的步驟在這裡補記
            track('開始')
            track('抽角色', tyGroup)
            setTyRun((n) => n + 1)
            setScreen('ty-play')
          }}
          onDraw={() => {
            track('開始')
            setScreen('ty-draw')
          }}
          onHome={() => setScreen('start')}
        />
      )}
    </main>
  )
}
