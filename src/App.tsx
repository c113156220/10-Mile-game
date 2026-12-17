import { useState } from 'react'
import { roles } from './data/roles'
import { stories } from './data/stories'
import { recordPlay } from './engine/collection'
import type { Saved } from './engine/collection'
import { decideOutcome, newSharedGame, playerInRound, resolveRound } from './engine/shared'
import type { SharedGame } from './engine/shared'
import ReportScreen from './screens/ReportScreen'
import RoleDrawScreen from './screens/RoleDrawScreen'
import RoundScreen from './screens/RoundScreen'
import SharedEventScreen from './screens/SharedEventScreen'
import StartScreen from './screens/StartScreen'
import StoryPickScreen from './screens/StoryPickScreen'
import StoryScreen from './screens/StoryScreen'
import AllocGame from './life/AllocGame'
import CrisisGame from './life/CrisisGame'
import { addExp } from './life/exp'
import LifePick from './life/LifePick'
import LifeReport from './life/LifeReport'
import VoteGame from './life/VoteGame'
import StoryMenu from './typhoon/StoryMenu'
import TyphoonDraw from './typhoon/TyphoonDraw'
import TyphoonPlay from './typhoon/TyphoonPlay'
import TyphoonReport from './typhoon/TyphoonReport'
import type { GroupId, TyphoonResult } from './typhoon/types'
import type { EventKind, LifeResult } from './life/types'

type Screen = 'start' | 'draw' | 'pick' | 'story' | 'event' | 'round' | 'report' | 'life-pick' | 'life-play' | 'life-report' | 'ty-menu' | 'ty-draw' | 'ty-play' | 'ty-report'

/**
 * 期末版：抽一個角色 → 選一個故事 → 共同事件 × 四輪決策 → 影響報告（簡報第 8～10、18、20 頁）。
 * 4 個故事、8 個角色，每局玩家加 3～7 位電腦角色；主要數值為生活餘裕、社群連結、資源效率。
 * 較早的單人事件版與兩兩對話版（data/ 與 screens/ 內的其他檔案）仍保留在專案中，目前不使用。
 */
/** 新竹生活：依事件的玩法選對應的畫面 */
function LifePlay({ kind, onFinish }: { kind: EventKind; onFinish: (r: LifeResult) => void }) {
  if (kind === 'vote') return <VoteGame onFinish={onFinish} />
  if (kind === 'alloc') return <AllocGame onFinish={onFinish} />
  return <CrisisGame onFinish={onFinish} />
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('start')
  const [roleId, setRoleId] = useState('farmer')
  const [storyId, setStoryId] = useState(stories[0].id)
  const [game, setGame] = useState<SharedGame | null>(null)
  const [round, setRound] = useState(0)
  const [lifeKind, setLifeKind] = useState<EventKind>('vote')
  const [lifeRun, setLifeRun] = useState(0)
  const [lifeResult, setLifeResult] = useState<LifeResult | null>(null)
  const [expTotal, setExpTotal] = useState(0)
  const [tyGroup, setTyGroup] = useState<GroupId>('student')
  const [tyRun, setTyRun] = useState(0)
  const [tyResult, setTyResult] = useState<TyphoonResult | null>(null)
  const [progress, setProgress] = useState<Saved>({ roles: [], outcomes: [], stories: [] })

  const story = stories.find((s) => s.id === storyId) ?? stories[0]
  const role = roles.find((r) => r.id === roleId) ?? roles[0]
  const actor = roles.find((r) => r.id === story.rounds[round].roleId) ?? roles[0]
  const entry = game?.history.find((h) => h.roundIndex === round)

  /** 進入某一輪：玩家不在這一輪時，由規則立刻決定。 */
  const enter = (g: SharedGame, i: number) => {
    const next = playerInRound(story, i, g.roleId) ? g : resolveRound(story, g, i)
    setGame(next)
    setRound(i)
    setScreen('round')
  }

  const begin = (id: string) => {
    setRoleId(id)
    setScreen('pick')
  }

  const startStory = (id: string) => {
    setStoryId(id)
    setGame(newSharedGame(stories.find((s) => s.id === id) ?? stories[0], roleId))
    setRound(0)
    setScreen('story')
  }

  const pick = (i: 0 | 1 | 2) => game && setGame(resolveRound(story, game, round, i))

  const next = () => {
    if (!game) return
    if (round >= story.rounds.length - 1) {
      setProgress(recordPlay(story.id, game.roleId, decideOutcome(game.state).id))
      setScreen('report')
    } else enter(game, round + 1)
  }

  return (
    <main className="app">
      {screen === 'start' && <StartScreen onStart={() => setScreen('ty-menu')} />}
      {screen === 'ty-menu' && <StoryMenu onPlay={() => setScreen('ty-draw')} onBack={() => setScreen('start')} />}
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
            setTyRun((n) => n + 1)
            setScreen('ty-play')
          }}
          onDraw={() => setScreen('ty-draw')}
          onHome={() => setScreen('start')}
        />
      )}
      {screen === 'life-pick' && (
        <LifePick
          onPick={(k) => {
            setLifeKind(k)
            setLifeRun((n) => n + 1)
            setScreen('life-play')
          }}
          onBack={() => setScreen('start')}
        />
      )}
      {screen === 'life-play' && (
        <LifePlay
          key={`${lifeKind}-${lifeRun}`}
          kind={lifeKind}
          onFinish={(r) => {
            setExpTotal(addExp(r.exp))
            setLifeResult(r)
            setScreen('life-report')
          }}
        />
      )}
      {screen === 'life-report' && lifeResult && (
        <LifeReport
          result={lifeResult}
          expTotal={expTotal}
          onAgain={() => {
            setLifeRun((n) => n + 1)
            setScreen('life-play')
          }}
          onPick={() => setScreen('life-pick')}
          onHome={() => setScreen('start')}
        />
      )}
      {screen === 'draw' && <RoleDrawScreen onStart={begin} />}
      {screen === 'pick' && <StoryPickScreen role={role} onPick={startStory} onBack={() => setScreen('draw')} />}
      {screen === 'story' && game && <StoryScreen role={role} intro={story.intros[role.id as keyof typeof story.intros]} onContinue={() => setScreen('event')} />}
      {screen === 'event' && game && <SharedEventScreen story={story} state={game.state} cast={game.cast} onContinue={() => enter(game, 0)} />}
      {screen === 'round' && game && (
        <RoundScreen
          key={`${round}-${entry ? 1 : 0}`}
          story={story}
          roundIndex={round}
          player={role}
          actor={actor}
          state={game.state}
          cast={game.cast}
          entry={entry}
          onPick={pick}
          onNext={next}
        />
      )}
      {screen === 'report' && game && (
        <ReportScreen
          story={story}
          role={role}
          game={game}
          progress={progress}
          onOtherStory={() => setScreen('pick')}
          onRestart={() => {
            setGame(null)
            setScreen('draw')
          }}
        />
      )}
    </main>
  )
}
