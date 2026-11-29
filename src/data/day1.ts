/**
 * 第 1 天（8 角色版）：同一天裡 8 個角色都有事做，分成 3 個場景（含 3 人場景）。
 * 玩家只決定自己所在的場景，其他場景由規則決定，畫面會顯示「今天其他人」。
 * 共同狀態與期末版相同：供貨、交期、人力、信任。
 * ⚠ 所有內容皆為虛構模擬，尚待合作社校正。
 */
import type { SState } from './shared'

export type RoleId = 'farmer' | 'manager' | 'member' | 'consumer' | 'worker' | 'parent' | 'retiree' | 'student'

const f = (supply: number, delivery: number, labor: number, trust: number): SState => ({ supply, delivery, labor, trust })

export const day1Title = '第 1 天・共同購買需求增加'
export const day1Narration =
  '合作社收到 50 份蔬菜訂單，小農穩定只能供 30 份。今天十里方圓裡，8 個人各有各的處境，你只決定自己那一段。'

export const day1Intros: Record<RoleId, string> = {
  farmer: '你是在地小農。今天有 50 份蔬菜的訂單進來，田裡穩定的量只有 30 份。多收你會累，少收大家要等。',
  manager: '你是合作社經營者。訂單來了 50 份，小農穩定供應 30 份，人手又有限。你要在補貨、交期和信任之間取捨。',
  member: '你是合作社社員。工作之餘想幫忙，這次訂單比平常多，分裝和配送都缺人手，而你的時間有限。',
  consumer: '你是消費者，訂了合作社的蔬菜。聽說這次量不夠，你要想想，價格、等待時間和支持在地，哪個比較重要。',
  worker: '你是在竹科上班的上班族，常常加班。想吃得健康，卻只有下班後能取貨，看到「限量」有點急。',
  parent: '你是家長，一週的菜要顧到孩子。看到限量提示，要在預算、新鮮和等待之間取捨。',
  retiree: '你是住在社區多年的退休居民。每天去田邊散步，看到合作社忙成一團，也想幫上一點忙。',
  student: '你是大學生，正在做一份關於在地食物的報告。一天預算有限，也想知道合作社怎麼運作。',
}

export interface Scene {
  id: 'A' | 'B' | 'C'
  /** 場景背景 */
  backdrop: 'farm' | 'phone' | 'path'
  title: string
  place: string
  narration: string
  /** 這個場景的所有參與者 */
  roleIds: RoleId[]
  /** 玩家選的立場 0／1／2 在這個場景的共同影響（同一個立場，每個人的話不同） */
  effects: [SState, SState, SState]
  /** 立場的意思，給報告用 */
  stances: [string, string, string]
  /** 每位參與者的三個選項（玩家看到的文字） */
  options: Partial<Record<RoleId, [string, string, string]>>
  /** 立場決定後，每位參與者說的話 */
  reactions: [Partial<Record<RoleId, string>>, Partial<Record<RoleId, string>>, Partial<Record<RoleId, string>>]
}

export const scenes: Scene[] = [
  {
    id: 'A',
    backdrop: 'farm',
    title: '田邊協調',
    place: '田邊',
    narration: '群組跳出 50 份訂單。小農、經營者和社員在田邊碰頭，討論這一檔怎麼辦。',
    roleIds: ['farmer', 'manager', 'member'],
    stances: ['一起分擔', '自己多扛', '守住原本的量'],
    effects: [f(1, -1, 1, 2), f(1, 0, -2, 0), f(0, 1, 0, -1)],
    options: {
      farmer: ['我多收一些，但要有人來幫忙分裝。', '我再多收幾份，自己慢慢弄。', '我還是照 30 份，其餘先不接。'],
      manager: ['分兩批出貨，先把時間跟大家說清楚。', '我來調人手，盡量一次出完。', '只出 30 份，其餘請大家下次再訂。'],
      member: ['我週末來幫忙分裝，也找朋友一起。', '我可以來，但只有晚上有空。', '這週我比較忙，可能幫不上。'],
    },
    reactions: [
      {
        farmer: '好，我多收一些，週末一起分裝。',
        manager: '分兩批，我把時間公告給大家。',
        member: '我找了朋友，週六一起來。',
      },
      {
        farmer: '那我多收幾份，慢慢來，應該撐得住。',
        manager: '我來排人，盡量一次送完。',
        member: '晚上我能來，幫到哪就到哪。',
      },
      {
        farmer: '我只收顧得來的 30 份。',
        manager: '那我先通知超過的人，下次優先。',
        member: '這週先不排，下次再看。',
      },
    ],
  },
  {
    id: 'B',
    backdrop: 'phone',
    title: '訂購頁搶購',
    place: '訂購頁面',
    narration: '訂購頁跳出「限量」。消費者、上班族和家長同時在看，有人想搶，有人願意等。',
    roleIds: ['consumer', 'worker', 'parent'],
    stances: ['願意等', '先搶一部分', '改去別處'],
    effects: [f(0, 1, 0, 2), f(-1, 0, -1, 0), f(-1, -1, 0, -2)],
    options: {
      consumer: ['我願意等，下一批再領就好。', '我先搶一部分，其餘下次再說。', '這次先不訂，改去別處買。'],
      worker: ['我改週末取貨，讓早的給需要的人。', '我先搶一份，下班剛好能取。', '我沒時間等，改點外送。'],
      parent: ['我只拿孩子要吃的分量，其餘等下一批。', '我多訂一些，怕下次買不到。', '量不夠就算了，我去超市。'],
    },
    reactions: [
      {
        consumer: '我等下一批，沒關係。',
        worker: '週末取貨，把早的讓出來。',
        parent: '我先拿孩子的份，其他等。',
      },
      {
        consumer: '我先搶一部分，其餘再說。',
        worker: '我先下一份，晚上去拿。',
        parent: '我多訂一點，免得買不到。',
      },
      {
        consumer: '這次先去別處買。',
        worker: '趕時間，我點外送。',
        parent: '量不夠，我去超市。',
      },
    ],
  },
  {
    id: 'C',
    backdrop: 'path',
    title: '田邊散步',
    place: '田邊小路',
    narration: '田邊小路上，散步的退休居民遇到來做報告的大學生，看到合作社忙成一團。',
    roleIds: ['retiree', 'student'],
    stances: ['一起幫忙', '聊聊就好', '各忙各的'],
    effects: [f(0, 0, 1, 1), f(0, 0, 0, 1), f(0, 0, 1, -1)],
    options: {
      retiree: ['我跟你說以前怎麼互相換菜，你也來幫個忙吧。', '我聊聊以前的事，你記下來就好。', '我散步而已，不打擾你寫報告。'],
      student: ['我記下來，週末也來幫忙分裝。', '我先把報告寫完，之後再聊。', '我今天趕時間，下次再說。'],
    },
    reactions: [
      {
        retiree: '以前鄰居會互相換菜，你要不要來試試？',
        student: '我記下來了，週末我也來。',
      },
      {
        retiree: '我跟你說說以前的事。',
        student: '謝謝，我先記著，之後再整理。',
      },
      {
        retiree: '那你先忙，我再走走。',
        student: '不好意思，我趕著交報告。',
      },
    ],
  },
]

export const sceneOfRole = (roleId: RoleId): Scene => scenes.find((s) => s.roleIds.includes(roleId)) as Scene

/** 玩家不在這個場景時，由規則決定立場（0 一起分擔／1 中間／2 守住自己）。 */
export function computerStance(sceneId: Scene['id'], s: SState): 0 | 1 | 2 {
  if (sceneId === 'A') return s.trust >= 7 ? 0 : 1
  if (sceneId === 'B') return s.trust >= 8 ? 0 : s.trust <= 3 ? 2 : 1
  return s.labor <= 4 ? 0 : 1
}

/** 一天結束後的提醒，用最吃緊的一項帶到下一天。 */
export function dayNote(s: SState): { weakest: string; next: string } {
  const entries: [string, number, string][] = [
    ['供貨', s.supply, '貨還是不夠，下一天訂單可能要延後。'],
    ['交期', s.delivery, '有人要多等，下一天交期可能變慢。'],
    ['人力', s.labor, '人手吃緊，下一天要排班。'],
    ['信任', s.trust, '大家的信任在下降，下一天要把話說清楚。'],
  ]
  const [name, , next] = entries.reduce((a, b) => (b[1] < a[1] ? b : a))
  return { weakest: name, next }
}
