/**
 * 期末版共用型別與「共同購買」故事。
 * 主要數值為三項：生活餘裕、社群連結、資源效率（0–10）。
 * 「共同購買」故事另外追蹤供貨、交期、人力、信任四項細節（簡報第 8～10 頁），只在報告裡當說明。
 * 其他故事在 data/stories.ts。⚠ 所有內容皆為虛構模擬，尚待合作社校正。
 */
export type MKey = 'balance' | 'community' | 'efficiency'
export type MState = Record<MKey, number>
export const M_KEYS: MKey[] = ['balance', 'community', 'efficiency']
export const M_LABELS: Record<MKey, string> = { balance: '生活餘裕', community: '社群連結', efficiency: '資源效率' }
export const M_HINTS: Record<MKey, string> = { balance: '時間與心力夠不夠', community: '人與人的連結', efficiency: '東西有沒有用在對的地方' }
export const START_MAIN: MState = { balance: 5, community: 5, efficiency: 5 }

export type SKey = 'supply' | 'delivery' | 'labor' | 'trust'
export type SState = Record<SKey, number>

export const S_KEYS: SKey[] = ['supply', 'delivery', 'labor', 'trust']
export const S_LABELS: Record<SKey, string> = { supply: '供貨', delivery: '交期', labor: '人力', trust: '信任' }
export const S_HINTS: Record<SKey, string> = { supply: '貨夠不夠', delivery: '準不準時', labor: '手夠不夠', trust: '互相信任' }

/** 開局：訂單 50 份、穩定只能供 30 份，所以供貨偏低（只用在共同購買的細節）。 */
export const START_STATE: SState = { supply: 4, delivery: 5, labor: 5, trust: 5 }

const f = (supply: number, delivery: number, labor: number, trust: number): SState => ({ supply, delivery, labor, trust })
const m = (balance: number, community: number, efficiency: number): MState => ({ balance, community, efficiency })

/** 共同購買：寫成供貨／交期／人力／信任，主要數值由它換算（餘裕＝人力，連結＝信任，效率＝供貨與交期的合計打六折）。 */
const eff = (supply: number, delivery: number, labor: number, trust: number) => ({
  effect: m(labor, trust, Math.round((supply + delivery) * 0.6)),
  detail: f(supply, delivery, labor, trust),
})

export type RoleId = 'farmer' | 'manager' | 'consumer' | 'member' | 'worker' | 'parent' | 'retiree' | 'student'

/** 報告中角色出現的順序 */
export const ROLE_ORDER: RoleId[] = ['farmer', 'manager', 'consumer', 'member', 'worker', 'parent', 'retiree', 'student']

/** 同一輪裡的其他角色：他們也遇到這件事，可以選自己的做法（立場和主角的 A／B／C 對應，影響相同）。 */
export interface CoPart {
  prompt: string
  options: [string, string, string]
  /** 電腦角色在 A／B／C 立場下說的話 */
  reactions: [string, string, string]
}

export interface Round {
  /** 這一輪的主角（決定的人） */
  roleId: RoleId
  backdrop: 'farm' | 'phone' | 'path'
  /** 手機畫面的標題；有給就不顯示「限量」標籤（共同購買以外的故事用） */
  phoneTitle?: string
  /** 同輪的其他角色 */
  co?: Partial<Record<RoleId, CoPart>>
  title: string
  /** 這位角色在乎的事 */
  stake: string
  prompt: string
  options: [RoundOption, RoundOption, RoundOption]
}

export interface Story {
  id: string
  title: string
  tagline: string
  /** 對應簡報第 18 頁的真實服務名稱 */
  service: string
  eventTitle: string
  narration: string
  intros: Record<RoleId, string>
  rounds: Round[]
  /** 有細節數值的故事（共同購買）才有 */
  startDetail?: SState
}

export interface RoundOption {
  id: 'A' | 'B' | 'C'
  text: string
  result: string
  effect: MState
  /** 共同購買的細節（供貨／交期／人力／信任） */
  detail?: SState
}

/** 四輪，依簡報第 10 頁的順序：小農 → 經營者 → 消費者 → 社員。 */
const coPurchaseRounds: Round[] = [
  {
    roleId: 'farmer',
    backdrop: 'farm',
    co: {
      retiree: {
        prompt: '小農在煩惱要供多少。你想怎麼幫他？',
        options: ['我來幫忙一起採，讓他多收一些。', '我跟他說以前的做法，照穩定的量就好。', '我提醒他別太累，少收一點也沒關係。'],
        reactions: ['我來幫忙採，多收一些。', '照穩定的量就好，別硬撐。', '少收一點也沒關係，身體要緊。'],
      },
    },
    title: '決定供應數量',
    stake: '產能與收入',
    prompt: '50 份訂單，你穩定只有 30 份。要供應多少？',
    options: [
      { id: 'A', text: '多撐一點，我努力拉到 40 份。', result: '小農加班採收，貨多了，但人也累了。', ...eff(2, 0, -2, 0) },
      { id: 'B', text: '守住 30 份，穩穩出貨。', result: '小農照穩定的量出貨，大家知道能拿到什麼。', ...eff(1, 1, 0, 1) },
      { id: 'C', text: '先出 25 份，我需要留點力氣。', result: '小農少出一些，貨更緊，但他守住了自己的節奏。', ...eff(-1, 0, 1, -1) },
    ],
  },
  {
    roleId: 'manager',
    backdrop: 'farm',
    co: {
      student: {
        prompt: '經營者在找補貨的方法。你想怎麼幫忙？',
        options: ['我整理成表單，幫忙聯絡其他農友。', '我幫忙寫公告，向大家說明分批的時間。', '我先專心趕報告，這次幫不上忙。'],
        reactions: ['我整理了名單，幫忙聯絡農友。', '我來寫公告，把時間說清楚。', '我這週趕報告，先不幫忙。'],
      },
    },
    title: '協調其他供貨來源',
    stake: '成本與交期',
    prompt: '貨還是不夠，你要怎麼協調？',
    options: [
      { id: 'A', text: '聯絡鄰近農友補貨。', result: '經營者打了一輪電話，補到一些貨，但多花了時間和成本。', ...eff(2, -1, -1, 1) },
      { id: 'B', text: '分兩批出貨，請大家多等幾天。', result: '貨分批送到，有人要等，但每個人都拿得到。', ...eff(1, -1, 0, 1) },
      { id: 'C', text: '只出現有的量，其餘訂單先取消。', result: '交期守住了，但被取消的人很失望。', ...eff(-1, 2, 0, -2) },
    ],
  },
  {
    roleId: 'consumer',
    backdrop: 'phone',
    co: {
      worker: {
        prompt: '貨要晚一點才會齊。你要怎麼回應？',
        options: ['我改週末取貨，也接受小漲價。', '我只有下班能取，請準時送到。', '我沒時間等，這次先不訂。'],
        reactions: ['我改週末取貨，沒關係。', '我只有下班能取，請準時。', '趕時間，這次我先不訂。'],
      },
      parent: {
        prompt: '貨要晚一點才會齊。孩子的菜你怎麼安排？',
        options: ['孩子的份我先拿，其餘願意等。', '請準時送到，不然我得另外準備。', '量不夠，我去超市買。'],
        reactions: ['孩子的份先拿，其他等。', '請準時，不然我得另外準備孩子的菜。', '量不夠，我去超市。'],
      },
    },
    title: '依價格與等待時間回應',
    stake: '預算與滿意度',
    prompt: '貨可能要晚一點才會齊，你要怎麼回應？',
    options: [
      { id: 'A', text: '我願意等，也接受小漲價。', result: '消費者選擇等待，合作社鬆了一口氣。', ...eff(0, 0, 1, 2) },
      { id: 'B', text: '請準時送到，不然我就取消。', result: '消費者要求準時，大家的壓力變大。', ...eff(0, 1, -1, -1) },
      { id: 'C', text: '這次先不訂，改去別處買。', result: '消費者少訂一份，貨沒那麼緊，但關係淡了一點。', ...eff(1, 0, 1, -2) },
    ],
  },
  {
    roleId: 'member',
    backdrop: 'farm',
    title: '決定是否協助分裝配送',
    stake: '時間與參與',
    prompt: '分裝和配送缺人手，你要幫忙嗎？',
    options: [
      { id: 'A', text: '下班後我來幫忙分裝配送。', result: '社員留下來幫忙，貨準時多了。', ...eff(0, 1, 2, 1) },
      { id: 'B', text: '我只能幫一部分，其他請別人。', result: '社員幫了一些，剩下的靠大家分擔。', ...eff(0, 0, 1, 0) },
      { id: 'C', text: '這次沒空，下次再參與。', result: '社員這次沒能幫上忙，人手更吃緊。', ...eff(0, -1, -1, -1) },
    ],
  },
]

export const coPurchase: Story = {
  id: 'coPurchase',
  title: '共同購買需求增加',
  tagline: '訂單比供貨多，大家怎麼協商？',
  service: '在地好物與共同購買',
  eventTitle: '共同購買需求增加',
  narration:
    '合作社收到 50 份蔬菜訂單，但小農目前只能穩定供應 30 份。接下來四個階段會輪流做決定，每個決定都會改變生活餘裕、社群連結和資源效率。',
  intros: {
    farmer: '你是在地小農。今天有 50 份蔬菜的訂單進來，田裡穩定的量只有 30 份。多收你會累，少收大家要等。',
    manager: '你是合作社經營者。訂單來了 50 份，小農穩定供應 30 份，人手又有限。你要在補貨、交期和大家的信任之間取捨。',
    consumer: '你是消費者，訂了合作社的蔬菜。聽說這次的量不夠，你要想想，價格、等待時間和支持在地，哪一個比較重要。',
    member: '你是合作社社員。工作之餘想幫忙，這次訂單比平常多，分裝和配送都缺人手，而你的時間有限。',
    worker: '你是在竹科上班的上班族，常常加班。想吃得健康，卻只有下班後能取貨，聽說這次量不夠。',
    parent: '你是家長，一週的菜要顧到孩子。聽說這次量不夠，你要在預算、新鮮和等待之間取捨。',
    retiree: '你是住在社區多年的退休居民。每天去田邊散步，看到合作社忙成一團，也想幫上一點忙。',
    student: '你是大學生，正在做一份關於在地食物的報告。一天預算有限，也想知道合作社怎麼運作。',
  },
  rounds: coPurchaseRounds,
  startDetail: START_STATE,
}

