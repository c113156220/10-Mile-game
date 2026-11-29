/**
 * 所有故事共用的規則：電腦角色怎麼回應、共同結果、各角色在報告裡的處境、真實服務。
 * ⚠ 所有內容皆為虛構模擬，尚待合作社校正。
 */
import type { MKey, MState, RoleId } from './shared'

/** 電腦角色的回應規則：依目前的主要數值決定選哪個立場（0＝A、1＝B、2＝C）。 */
export function computerPick(roundIndex: number, s: MState): 0 | 1 | 2 {
  if (s.community >= 8) return 0
  if (s.community <= 3) return 2
  if (roundIndex === 1 && s.efficiency <= 3) return 0
  if (s.balance <= 3) return 2
  return 1
}

/** 每位角色在影響報告中的處境，由主要數值算出。 */
export const roleReport: Record<RoleId, { keys: [MKey, MKey]; stake: string; high: string; mid: string; low: string }> = {
  farmer: {
    keys: ['efficiency', 'balance'],
    stake: '產能與收入',
    high: '事情有做成，人也沒有太累。',
    mid: '勉強顧得過來。',
    low: '事情沒處理好，人也撐得很辛苦。',
  },
  manager: {
    keys: ['efficiency', 'balance'],
    stake: '成本與調度',
    high: '各方都調得開。',
    mid: '勉強調度，每一步都在趕。',
    low: '資源和人力都吃緊，哪邊都顧不好。',
  },
  consumer: {
    keys: ['efficiency', 'community'],
    stake: '預算與滿意度',
    high: '得到想要的，也覺得被當一回事。',
    mid: '有得到，但等得有點久。',
    low: '不太確定下次還要不要參與。',
  },
  member: {
    keys: ['balance', 'community'],
    stake: '時間與參與',
    high: '有幫上忙，也沒被壓垮。',
    mid: '幫了一些，時間有點緊。',
    low: '時間被擠壓，覺得參與很吃力。',
  },
  worker: {
    keys: ['balance', 'community'],
    stake: '時間與便利',
    high: '順利參與，時間也沒被擠壓。',
    mid: '參與了，但時間排得很緊。',
    low: '又累又趕，開始想改用別的方式。',
  },
  parent: {
    keys: ['efficiency', 'community'],
    stake: '預算與孩子的需要',
    high: '孩子的需要有著落，也放心繼續參與。',
    mid: '孩子的部分顧到了，其他得另外想辦法。',
    low: '需要沒被顧到，只好去別處找。',
  },
  retiree: {
    keys: ['community', 'balance'],
    stake: '資源流動與參與',
    high: '經驗和幫忙有人接手，也覺得被需要。',
    mid: '幫了一點忙，不確定有沒有幫上。',
    low: '想幫忙卻插不上手，只能在旁邊看。',
  },
  student: {
    keys: ['efficiency', 'community'],
    stake: '預算與學習',
    high: '看懂了合作社怎麼運作，也有收穫。',
    mid: '學到一些，但資料還不夠完整。',
    low: '收穫不多，關係也淡，報告的故事不好寫。',
  },
}

export interface Outcome {
  id: string
  title: string
  story: string
  test: (s: MState) => boolean
}

/** 共同結果：由上到下，第一個符合的就是結果。 */
export const outcomes: Outcome[] = [
  {
    id: 'split',
    title: '各自為政',
    story: '大家都在顧自己，事情做了，卻沒有人覺得被聽見。連結少了，下一次要合作會更難。',
    test: (s) => s.community <= 4,
  },
  {
    id: 'tired',
    title: '事成了，人累了',
    story: '事情有做完，但幫忙的人都累壞了。這樣的合作撐得過這一次，撐不了很多次。',
    test: (s) => s.balance <= 3,
  },
  {
    id: 'wait',
    title: '慢一點，但大家都在',
    story: '進度慢了一些，可是大家願意等，因為彼此信得過。',
    test: (s) => s.efficiency <= 5 && s.community >= 7,
  },
  {
    id: 'together',
    title: '一起把事做成',
    story: '時間、連結和資源都顧到了。每個人都退一步，事情就成了。',
    test: (s) => s.balance >= 5 && s.community >= 8 && s.efficiency >= 6,
  },
  {
    id: 'fast',
    title: '做得快，少了人情',
    story: '東西用得很有效率，可是大家各做各的，沒有太多交流。下一次可以多留一點時間聊聊。',
    test: (s) => s.efficiency >= 7 && s.community <= 5,
  },
  {
    id: 'barely',
    title: '勉強過關',
    story: '這件事做完了，但每一方都留下一點遺憾。下一次要更早開始協商。',
    test: () => true,
  },
]

/** 簡報第 18 頁：讓故事連結真實服務 */
export const services = [
  { name: '在地好物與共同購買', hint: '小農與消費者的需求如何被協調？' },
  { name: '拾理漂書', hint: '閒置書本如何產生新的使用價值？' },
  { name: '永續走走', hint: '親自走訪新竹地方與生產現場。' },
  { name: '永續聊聊', hint: '從不同觀點出發，展開地方交流。' },
]
