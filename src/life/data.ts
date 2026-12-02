/**
 * 新竹生活：三種玩法各一個範例事件。
 * ⚠ 所有情境、角色反應與數值都是我們編的，不代表合作社真的討論過；細節待合作社確認。
 */
import type { MState, RoleId } from '../data/shared'

const m = (balance: number, community: number, efficiency: number): MState => ({ balance, community, efficiency })

/** ───────── 投票：秋冬九降風，菜價要不要調 ───────── */
export interface Voter {
  id: RoleId
  /** 看到三個版本時的初始立場（-2 反對 … 0 棄權 … 2 贊成） */
  stance: [number, number, number]
  /** 哪種說服最有效／最反感：0 講道理、1 讓步交換、2 拉人幫忙 */
  best: 0 | 1 | 2
  worst: 0 | 1 | 2
  reason: string
  good: string
  mid: string
  bad: string
}

export const voteEvent = {
  id: 'vote-wind',
  title: '九降風來了，菜價要不要調？',
  protagonist: 'farmer' as RoleId,
  tagline: '你是小農，要在會內提案調價',
  narration:
    '新竹進入九降風的季節，風大、菜長得慢，小農的成本變高，產量也變少。你想在合作社的會內提案調價，要有過半（7 人中至少 4 人）贊成才會通過。',
  versions: [
    { label: '溫和', text: '調高 5%，先撐過這一季。', income: 5 },
    { label: '折衷', text: '調高一成，學生和長者有優惠價。', income: 6 },
    { label: '強勢', text: '調高 15%，反映真實成本。', income: 8 },
  ],
  voters: [
    { id: 'manager', stance: [1, 1, 0], best: 0, worst: 2, reason: '成本我懂，但要先看合作社的現金撐不撐得住。', good: '好，數字攤開來講，我可以支持。', mid: '我再想想，你的說法有一部分說得通。', bad: '一直這樣施壓，我反而不想支持。' },
    { id: 'consumer', stance: [0, -1, -2], best: 1, worst: 0, reason: '我願意支持在地，但漲太多我會猶豫。', good: '有給個交代，我願意多付一點。', mid: '嗯，我再看看。', bad: '光講道理，我的荷包還是會痛。' },
    { id: 'member', stance: [1, 0, -1], best: 2, worst: 1, reason: '我支持小農，但不想讓大家吵起來。', good: '好，有人一起說，我就更有底氣支持。', mid: '我會考慮，不想傷了和氣。', bad: '一直讓步，最後會變成誰都不開心。' },
    { id: 'worker', stance: [0, 0, -1], best: 0, worst: 2, reason: '我忙，沒時間研究，只想知道貴多少、值不值得。', good: '你講得清楚，我支持。', mid: '好像有道理，我再想想。', bad: '被人拉著表態，我反而不想參與。' },
    { id: 'parent', stance: [0, -1, -2], best: 1, worst: 0, reason: '孩子吃的菜我願意付，但預算有限。', good: '有條件我就能接受，孩子的菜我願意多付。', mid: '我先聽聽其他人怎麼說。', bad: '你只講大道理，我家的預算還是一樣緊。' },
    { id: 'student', stance: [-1, 1, -2], best: 1, worst: 2, reason: '學生預算有限，漲了就買不起。', good: '有學生價的話，我可以支持。', mid: '我再算算我的預算。', bad: '調這麼多，學生真的吃不消。' },
    { id: 'retiree', stance: [0, 1, -1], best: 2, worst: 1, reason: '我在這裡住很久，希望大家好好商量。', good: '大家一起商量，我就放心了，我贊成。', mid: '我聽聽大家的意見。', bad: '讓來讓去，我覺得沒有誠意。' },
  ] as Voter[],
  tactics: ['講道理', '讓步交換', '拉人幫忙'],
  tacticHints: ['拿出成本與數字說明', '給一點條件，換一票', '請已贊成的人幫忙說話'],
  rounds: 3,
}

/** ───────── 資源分配：風災後的菜，24 份要分給誰 ───────── */
export const allocEvent = {
  id: 'alloc-supply',
  title: '風過之後，只剩 24 份菜',
  protagonist: 'manager' as RoleId,
  tagline: '你是經營者，要把有限的菜分出去',
  narration:
    '強風吹壞了一部分菜，這次取貨日只剩 24 份。等著取貨的人一共需要 32 份，你要決定每一組分到幾份。分得越平均，不代表越好；留著不分，菜也會壞掉。',
  supply: 24,
  groups: [
    { id: 'parent' as RoleId, name: '家長（孩子的菜）', need: 8 },
    { id: 'worker' as RoleId, name: '上班族（下班才能取）', need: 8 },
    { id: 'student' as RoleId, name: '大學生（預算有限）', need: 6 },
    { id: 'retiree' as RoleId, name: '退休居民（社區共餐）', need: 6 },
    { id: 'member' as RoleId, name: '志工社員（工作餐）', need: 4 },
  ],
  lines: {
    parent: ['孩子這週的菜有著落了。', '拿到一些，其他得再想辦法。', '孩子的菜不夠，我得去別的地方買。'],
    worker: ['下班順利拿到菜，今天不用外食。', '拿到一部分，剩下的靠外食。', '下班來了什麼都沒有，有點失望。'],
    student: ['這週的菜錢省下來了。', '拿到一些，先撐著。', '分不到，只好吃便宜的外食。'],
    retiree: ['共餐的菜夠了，大家都吃得到。', '菜比較少，共餐只能簡單做。', '共餐的菜不夠，可能得暫停一次。'],
    member: ['志工吃得飽，下次還願意來。', '志工的菜不多，大家勉強吃。', '志工沒分到菜，下次可能不想來。'],
  } as Record<string, [string, string, string]>,
}

/** ───────── 危機：梅雨，貨車被困 ───────── */
export interface Stage {
  title: string
  situation: string
  chat: { who: RoleId; text: string }[]
  options: [{ text: string; result: string; effect: MState }, { text: string; result: string; effect: MState }, { text: string; result: string; effect: MState }]
}

export const crisisEvent = {
  id: 'crisis-rain',
  title: '梅雨連下，貨車被困',
  protagonist: 'member' as RoleId,
  tagline: '你是社員，今天輪到你值班',
  narration:
    '梅雨連下一週，取貨日前一天晚上，載貨車被積水困在路上，40 份菜要晚到半天，而且已有 12 位預約的人準備下班來取貨。每一步都要在限時內決定，沒選的話會自動當成「再等等看」。',
  seconds: 12,
  stages: [
    {
      title: '貨車被困',
      situation: '司機傳來訊息：路被淹了，至少要等半天。你先做什麼？',
      chat: [
        { who: 'manager', text: '我在開會，你先處理，有需要再跟我說。' },
        { who: 'worker', text: '我下班大概七點到，貨到了嗎？' },
      ],
      options: [
        { text: '先通知所有預約的人，說明可能晚到。', result: '大家知道狀況，雖然失望，但心裡有底。', effect: m(-1, 2, 0) },
        { text: '找附近的社員幫忙接駁。', result: '你拉了兩位社員開車去接，貨有機會早一點到。', effect: m(-2, 1, 2) },
        { text: '再等等看，路況可能好轉。', result: '你想再等等，但時間一分一秒過去。', effect: m(1, -1, -1) },
      ],
    },
    {
      title: '群組開始吵了',
      situation: '半小時過去，貨車還是沒動，群組開始有人在問。',
      chat: [
        { who: 'parent', text: '孩子今天晚餐要用，到底會不會來？' },
        { who: 'consumer', text: '我特地請假來的，可以給個說法嗎？' },
      ],
      options: [
        { text: '公開回覆目前的狀況和預計時間。', result: '大家看到實況，埋怨少了，也有人說辛苦了。', effect: m(-1, 2, 0) },
        { text: '私訊幾位熟客安撫，順便問他們的急迫程度。', result: '你知道誰最急，有機會優先處理。', effect: m(-1, 1, 1) },
        { text: '先不回，等貨有消息再說。', result: '群組越來越吵，有人說「連個回覆都沒有」。', effect: m(1, -2, -1) },
      ],
    },
    {
      title: '貨到了，但很晚了',
      situation: '貨終於到了，已經超過取貨時間，一半的人先離開了。',
      chat: [
        { who: 'retiree', text: '我在這裡等了很久了，你們辛苦了。' },
        { who: 'student', text: '我晚一點才有空，還領得到嗎？' },
      ],
      options: [
        { text: '延長取貨，逐一聯絡沒領到的人。', result: '大部分人最後都領到了，你自己累壞了。', effect: m(-2, 2, 1) },
        { text: '改成隔天補領，附一份小贈品。', result: '大家接受了，有人說下次還想來。', effect: m(0, 1, 0) },
        { text: '照原定時間結束，沒領到的明天再說。', result: '你準時下班，但有人覺得被丟下。', effect: m(1, -2, -1) },
      ],
    },
  ] as Stage[],
  /** 超時沒選，自動當成這個選項 */
  defaultPick: 2 as 0 | 1 | 2,
}
