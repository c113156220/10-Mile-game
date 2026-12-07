import type { MState } from '../data/shared'
import { roles } from '../data/roles'
import type { Mood } from '../types'
import type { Group, Node, Person, ProtagonistStory } from './types'

const m = (balance: number, community: number, efficiency: number): MState => ({ balance, community, efficiency })
const look = (id: string) => roles.find((r) => r.id === id)!.look

/** 出場的人。小農、經營者不取名；店名是占位，使用前請確認有無重名。 */
export const PEOPLE: Record<string, Person> = {
  farmer: { id: 'farmer', name: '小農', group: 'farmer', look: look('farmer') },
  manager: { id: 'manager', name: '經營者', group: 'manager', look: look('manager') },
  xiaowen: { id: 'xiaowen', tag: '社員', name: '小雯', group: 'member', look: { shirt: '#A8B99A', pants: '#426B53', accessory: 'bag' } },
  abin: { id: 'abin', tag: '社員', name: '阿彬', group: 'member', look: { hat: 'cap', shirt: '#6A93B3', pants: '#3E2D28' } },
  laolin: { id: 'laolin', tag: '社員', name: '老林', group: 'member', look: { shirt: '#80634C', pants: '#3E2D28', accessory: 'tie' } },
  xiaoyu: { id: 'xiaoyu', tag: '大學生', name: '小宇', group: 'student', look: look('student') },
  cafe: { id: 'cafe', tag: '漂書站主人', name: '拾光咖啡館', group: 'cafe', look: { shirt: '#8B5E3C', pants: '#3E2D28', accessory: 'basket' } },
  akai: { id: 'akai', tag: '上班族', name: '阿凱', group: 'worker', look: look('worker') },
  amy: { id: 'amy', tag: '上班族', name: 'Amy', group: 'worker', look: { shirt: '#C9A0B4', pants: '#3E2D28', accessory: 'phone' } },
  mama: { id: 'mama', tag: '家長', name: '林媽媽', group: 'parent', look: look('parent') },
  ade: { id: 'ade', tag: '家長', name: '阿德', group: 'parent', look: { shirt: '#4F7A8A', pants: '#3E2D28', accessory: 'backpack' } },
  zhoubo: { id: 'zhoubo', tag: '退休居民', name: '周伯', group: 'retiree', look: look('retiree') },
  wang: { id: 'wang', tag: '退休居民', name: '王阿姨', group: 'retiree', look: { shirt: '#B98BA0', pants: '#3E2D28', accessory: 'bag' } },
}

/** 8 個群體。第一階段只有大學生與漂書站主人有完整故事。 */
export const GROUPS: Group[] = [
  { id: 'farmer', name: '小農', relation: '供應者', vote: false, person: 'farmer', playable: false },
  { id: 'manager', name: '合作社經營者', relation: '經理、理監事', vote: true, person: 'manager', playable: false },
  { id: 'member', name: '合作社社員', relation: '已入社的一般社員', vote: true, person: 'xiaowen', playable: false },
  { id: 'student', name: '大學生', relation: '清大學生，尚未入社', vote: false, person: 'xiaoyu', playable: true },
  { id: 'worker', name: '上班族', relation: '竹科或校內上班', vote: false, person: 'akai', playable: false },
  { id: 'parent', name: '家長', relation: '有孩子的家庭', vote: false, person: 'mama', playable: false },
  { id: 'retiree', name: '退休居民', relation: '住在附近的長者', vote: false, person: 'zhoubo', playable: false },
  { id: 'cafe', name: '漂書站主人', relation: '店家，合作夥伴', vote: false, person: 'cafe', playable: true },
]

/** 名字加角色，例如「小雯・社員」 */
export const labelOf = (id: string) => {
  const p = PEOPLE[id]
  return p ? (p.tag ? `${p.name}・${p.tag}` : p.name) : id
}

export const groupOf = (id: string) => GROUPS.find((g) => g.id === id)!

/** 聊聊現場多出來的一位：開場補一句話。 */
export const BYSTANDERS: { id: string; line: string }[] = [
  { id: 'akai', line: '我們公司有福委會快閃市集，也許能把這批米帶進去。' },
  { id: 'amy', line: '福委會那邊我可以幫忙問問看。' },
  { id: 'mama', line: '我家孩子也想來看稻田，不知道有沒有機會。' },
  { id: 'ade', line: '週末要是有活動，我可以幫忙顧小孩。' },
  { id: 'wang', line: '我買菜都是現金，這次是請鄰居幫我訂的。' },
  { id: 'zhoubo', line: '我老了，但搬箱子還行。' },
]

const S = (text: string): Node => ({ k: 'say', text })
const W = (who: string, text: string, mood?: Mood): Node => ({ k: 'say', who, text, mood })

/** 兩條故事共用的開場：字卡、颱風夜、田邊、群組公告。 */
export const TRUNK: Node[] = [
  { k: 'title', lines: ['某年九月', '一個颱風過境新竹的週末', '這是十里方圓合作社的一段日子'] },
  { k: 'bg', bg: 'night', cast: [] },
  S('颱風在深夜登陸新竹。風從窗縫鑽進來，像哨子一樣，雨打在鐵皮屋頂上，一陣緊過一陣。'),
  S('遠處的路燈閃了兩下，熄了。'),
  { k: 'bg', bg: 'field', cast: ['farmer'] },
  S('天亮了，雲散得很快，天空藍得有些刺眼。'),
  W('farmer', '……', 'worried'),
  S('小農踩著泥濘走到田邊，腳步越來越慢。稻穗一整片被壓彎，有的已經泡進水裡。'),
  {
    k: 'tap',
    prompt: '點點看田裡的東西',
    items: [
      { label: '稻穗', x: 28, y: 74, then: [S('米粒還青著。被泥水泡過的稻穗，有一半以上沒辦法收了。')] },
      { label: '棚架', x: 72, y: 58, then: [S('棚架斷了兩根柱子，修繕費又要多一筆。')] },
    ],
  },
  W('farmer', '這批……只剩一半了。', 'sad'),
  {
    k: 'chat',
    title: '十里方圓・大家的群組',
    msgs: [
      { who: 'farmer', text: '這批稻子倒了一半，原本答應的量，可能湊不齊。', mood: 'sad' },
      { who: 'manager', text: '收到，你先顧自己，我們來想辦法。' },
      { who: 'xiaowen', text: '要不要發共購？像之前那樣。' },
      { who: 'manager', text: '好，今天就發。', mood: 'happy' },
      {
        who: 'manager',
        post: {
          title: '《風雨過後，更需要彼此》',
          lines: ['本月每月共同購買・新竹米', '社員價，附免稅發票', '不設成團門檻'],
          badge: '社員專屬共購',
        },
      },
    ],
  },
]

export const talkOpening = (bystander: (typeof BYSTANDERS)[number]): Node[] => [
  S('週四晚上，水木書苑的咖啡廳亮著燈。椅子圍成一圈，桌上放著熱茶，窗外的風又起來了，但沒有雨。'),
  W('xiaowen', '謝謝大家來。這次共購很多人下單，我想聊聊：下次風來的時候，我們能不能做得更好？', 'happy'),
  W('farmer', '我很感謝大家。可是我在想，是不是永遠只有同一批人在幫忙？', 'sad'),
  W(bystander.id, bystander.line),
  W('manager', '說到這個……這次訂單一進來，我們一下子忙不過來，人力真的吃緊。', 'worried'),
]


export const STORIES: Record<'student' | 'cafe', ProtagonistStory> = {
  student: {
    group: 'student',
    title: '第一次，怎麼加入',
    tagline: '想幫忙，卻不知道從哪裡開始。',
    castExtra: ['cafe'],
    nodes: [
      { k: 'bg', bg: 'phone', cast: [], phoneTitle: '十里方圓', view: 'shop' },
      S('小宇用 LINE 登入網站，找到那批新竹米。'),
      {
        k: 'tap',
        prompt: '點點看手機畫面',
        items: [
          {
            label: '購買',
            x: 50,
            y: 69,
            then: [{ k: 'toast', text: '這是社員專屬的共同購買' }, W('xiaoyu', '……咦？原來要先成為社員。', 'surprised')],
          },
          {
            label: '入社說明',
            x: 50,
            y: 82,
            then: [
              { k: 'toast' },
              S('入社要先讀「合作社十講」，通過線上小測驗，才會成為社員。小宇看了一會兒，不太確定自己該從哪裡開始。'),
              W('xiaoyu', '我想幫忙，可是……要怎麼開始？', 'worried'),
            ],
          },
        ],
      },
      {
        k: 'pick',
        prompt: '小宇要怎麼辦？',
        opts: [
          {
            text: '先去讀十講，認識一下合作社。',
            then: [S('他在手機上點開十講，一題一題讀。原來合作社是這樣一群人一起做事的。')],
            stance: { laolin: 1, abin: 1 },
          },
          {
            text: '去問群組，有沒有別的辦法。',
            then: [
              {
                k: 'chat',
                title: '十里方圓・大家的群組',
                msgs: [
                  { who: 'xiaoyu', text: '請問……非社員可以怎麼幫忙這次的共購嗎？' },
                  { who: 'xiaowen', text: '歡迎！週四有永續聊聊，你可以來跟大家說說看。', mood: 'happy' },
                ],
              },
            ],
            stance: { xiaowen: 1 },
          },
          {
            text: '先放棄，改買一般商品。',
            then: [S('他改買一般商品裡的米，結帳完成。至少，是同一片田種的。')],
          },
        ],
      },
      {
        k: 'chat',
        title: '十里方圓・大家的群組',
        msgs: [
          {
            who: 'xiaowen',
            post: { title: '永續聊聊・報名中', lines: ['週四晚上・水木書苑', '主題：颱風之後，我們能做什麼？'], badge: '非社員也可以來' },
          },
        ],
      },
      W('xiaoyu', '……去看看吧。', 'normal'),
    ],
    speak: [
      S('小宇坐在角落，手心有點冒汗。'),
      {
        k: 'pick',
        prompt: '要怎麼開口？',
        opts: [
          {
            text: '直接說出自己的處境。',
            then: [W('xiaoyu', '我看到這次共購很想幫忙，但我不知道非社員能做什麼，也不知道從哪裡開始。我身邊還有幾位同學也是。', 'worried')],
            stance: { xiaowen: 1 },
          },
          {
            text: '先問大家有沒有遇過一樣的事。',
            then: [W('xiaoyu', '請問，有沒有人第一次來合作社的時候，也不知道該從哪裡開始？', 'worried')],
            stance: { abin: 1 },
          },
        ],
      },
      W('xiaoyu', '我想提議，聊聊之後能不能多一個「新朋友入口」：像是一場新手導覽，或是一張入社說明桌。', 'normal'),
      S('圈裡安靜了一下，有人點頭，有人在想。'),
    ],
    voters: [
      {
        id: 'manager',
        start: -1,
        concern: '我們很歡迎新朋友。可是辦導覽或擺說明桌，就要有人顧，現在人力很吃緊，我也怕辦了沒人來。',
        options: [
          { text: '導覽讓我們學生自己來辦，你們只要提供資料和場地。', delta: 2, reply: '學生自己辦的話，我可以支持，資料我來給。' },
          { text: '先試辦一次，看看有多少人來。', delta: 1, reply: '試辦一次可以，不過要先約好時間。' },
          { text: '那就等人力夠了再說。', delta: -1, reply: '（他點點頭，這件事就這樣被放著。）' },
        ],
      },
      {
        id: 'abin',
        start: -1,
        concern: '新朋友來了，會不會只是看看，後面沒有真的參與？',
        options: [
          { text: '導覽之後接著讀十講，讓大家先認識合作社，再決定要不要加入。', delta: 2, reply: '先導覽再十講，這樣循序漸進，我比較放心。' },
          { text: '我會先帶幾位熟的同學來，從身邊的人開始。', delta: 1, reply: '從熟的人開始也行，希望他們之後常來。' },
          { text: '你憑什麼說學生不會參與？', delta: -1, reply: '（他皺眉）我只是問問，你不用這麼激動。' },
        ],
      },
      {
        id: 'laolin',
        start: 0,
        concern: '辦活動要由社員發起，還要管理員審核，程序要走對。',
        options: [
          { text: '我會找社員一起發起，照審核流程送件。', delta: 2, reply: '好，肯照流程來的人，我願意幫忙看企劃。' },
          { text: '我先寫一份簡單的活動企劃，請你看看。', delta: 1, reply: '企劃拿來，我先看看。' },
          { text: '程序太慢了，先辦再說。', delta: -1, reply: '活動不是這樣辦的。' },
        ],
      },
      {
        id: 'xiaowen',
        start: 0,
        concern: '我去年剛入社，我懂第一次來的陌生感。可是我要把這件事帶出去，也想知道你願意做什麼。',
        options: [
          { text: '你願意當發起人嗎？企劃我來準備，活動當天我也到場幫忙。', delta: 2, reply: '好，我來發起，你來幫忙。' },
          { text: '那你先幫我跟其他社員聊聊？', delta: 1, reply: '我試試看。' },
          { text: '沒關係，我自己去提。', delta: -1, reply: '非社員沒辦法發起，要有社員帶才行。' },
        ],
      },
    ],
    ally: {
      id: 'farmer',
      label: '請小農幫腔',
      line: '我沒有票，但我很樂意讓新朋友來田裡看看。這批米多一些人認識，我也比較安心。',
    },
    outcomes: {
      carry: {
        id: 'carry',
        title: '有人接手',
        story: '小雯追出來：「我來發起，下次聊聊後加一場新手導覽，你來幫忙，好嗎？」兩人站在門口，把手機的備忘錄打開，寫下活動的名字。小農遠遠地看著，笑了一下。',
        state: m(6, 8, 6),
      },
      study: {
        id: 'study',
        title: '再研議',
        story: '經營者說：「新朋友入口的事，我們內部再討論看看。」小宇點頭。事情沒有立刻成真，但已經被大家聽見了。',
        state: m(5, 7, 5),
      },
      alone: {
        id: 'alone',
        title: '沒人接，但有人陪',
        story: '這次沒有人願意發起。小農走過來拍拍他的肩：「週末來田裡看看吧，我帶你認識這批米。」小宇用力點了一下頭。',
        state: m(5, 6, 5),
      },
    },
    reactions: {
      manager: ['學生自己辦的話，我可以支持，資料我來給。', '辦導覽的人力我還在想，不過我會記得你今天說的。'],
      abin: ['先導覽再十講，我比較放心了。', '我再想想，希望之後看到你常常來。'],
      laolin: ['流程你願意走，我就幫你看企劃。', '程序沒走對之前，我沒辦法答應。'],
      xiaowen: ['我來發起這場導覽。', '我想幫你，但還需要多一點人支持。'],
    },
  },

  cafe: {
    group: 'cafe',
    title: '店裡的入口',
    tagline: '客人想幫忙，卻沒有入口。',
    castExtra: ['xiaoyu'],
    nodes: [
      { k: 'bg', bg: 'cafe', cast: ['cafe'] },
      S('拾光咖啡館的門口，漂書櫃上有幾本書被潮氣泡軟了。店主一本一本攤開，用夾子夾在繩子上晾著。'),
      {
        k: 'tap',
        prompt: '點點看店裡的東西',
        items: [
          { label: '漂書櫃', x: 24, y: 62, then: [S('櫃子上貼著店主自己訂的規矩：每人每次最多拿 3 本，不收 18 禁。')] },
          { label: '櫃檯', x: 74, y: 66, then: [S('櫃檯上擺著幾張小卡。客人大多是附近居民和學生，沒有一位是社員。')] },
        ],
      },
      { k: 'bg', bg: 'phone', cast: [], phoneTitle: '十里方圓', view: 'shop', toast: '這是社員專屬的共同購買' },
      S('店主想把新竹米擺在櫃檯，讓客人看看。可是點進去，畫面上寫著：「這是社員專屬的共同購買」。'),
      W('cafe', '我的客人，大多不是社員啊……', 'worried'),
      { k: 'bg', bg: 'cafe', cast: ['cafe'] },
      {
        k: 'pick',
        prompt: '店主要怎麼辦？',
        opts: [
          {
            text: '帶著這個問題去聊聊。',
            then: [
              {
                k: 'chat',
                title: '十里方圓・大家的群組',
                msgs: [
                  {
        who: 'xiaowen',
        post: { title: '永續聊聊・報名中', lines: ['週四晚上・水木書苑', '主題：颱風之後，我們能做什麼？'], badge: '非社員也可以來' },
      },
                ],
              },
              S('店主按下報名。'),
            ],
            stance: { xiaowen: 1 },
          },
          {
            text: '先去問經營者，咖啡館能不能當取貨點。',
            then: [
              {
                k: 'chat',
                title: '經營者',
                msgs: [
                  { who: 'cafe', text: '請問咖啡館可以當共購的取貨點嗎？' },
                  { who: 'manager', text: '取貨點？我們現在都在清大校內，外面沒有先例。你週四來聊聊，大家一起想。', mood: 'worried' },
                ],
              },
            ],
            stance: { manager: 1 },
          },
          {
            text: '先把書晾好，到時候再說。',
            then: [S('他一邊晾書，一邊盤算著要怎麼說。到了週四，還是出門了。')],
          },
        ],
      },
    ],
        speak: [
      S('店主坐在圈邊，手上握著還沒喝的熱茶。'),
      {
        k: 'pick',
        prompt: '要怎麼開口？',
        opts: [
          {
            text: '說出店裡客人的處境。',
            then: [W('cafe', '我是拾光咖啡館的店主。我店裡的客人大多不是社員，這次想幫忙擺米，卻發現沒有入口。', 'worried')],
            stance: { xiaowen: 1 },
          },
          {
            text: '先說我能出什麼：場地。',
            then: [W('cafe', '我是拾光咖啡館的店主。我可以出場地，讓共購多一個取貨的地方，但我的客人大多不是社員，要怎麼參加？', 'normal')],
            stance: { manager: 1 },
          },
        ],
      },
      S('圈裡安靜了一下，有人點頭，有人皺眉。'),
    ],
    voters: [
      {
        id: 'manager',
        start: -1,
        concern: '取貨點目前都在清大校內，外面還沒有先例。多一個點，就要多顧一個地方。',
        options: [
          { text: '取貨只收線上完成的訂單，咖啡館不收現金，不會增加你們的工作。', delta: 2, reply: '只領貨、不收錢……這樣確實不會多出工作。' },
          { text: '先試辦一個月，不行就停。', delta: 1, reply: '試辦的話，我可以跟理事會提。' },
          { text: '你們多派人手來幫忙就好。', delta: -1, reply: '人手要是夠，我早就派了。' },
        ],
      },
      {
        id: 'abin',
        start: -1,
        concern: '如果非社員也有入口，大家都不用入社了，那社員的意義是什麼？',
        options: [
          { text: '入口只開一般商品，每月共購還是限社員，店裡再放入社說明。', delta: 2, reply: '喔，這樣社員的好處還在，也讓人認識我們。' },
          { text: '至少讓客人先認識合作社，再決定要不要入社。', delta: 1, reply: '嗯，先認識再入社，說得通。' },
          { text: '社員身分本來就不重要吧。', delta: -1, reply: '（他放下茶杯）那我們這些社員在做什麼？' },
        ],
      },
      {
        id: 'laolin',
        start: 0,
        concern: '取貨點和入口，會不會要改章程？程序要走對。',
        options: [
          { text: '取貨點只是合作店家，不用改章程；入口是一般商品頁面，也不動社員資格。', delta: 2, reply: '不碰章程，那我就沒意見了。' },
          { text: '那先寫成合作備忘，不寫進章程。', delta: 1, reply: '備忘可以，但要有人負責簽。' },
          { text: '章程本來就該改了。', delta: -1, reply: '章程不是你說改就改。' },
        ],
      },
      {
        id: 'xiaowen',
        start: 0,
        concern: '我很想幫你，可是我要說服其他人，你能給我什麼材料？',
        options: [
          { text: '我準備一頁說明：店裡客人有多少、取貨流程怎麼走，你帶去理事會。', delta: 2, reply: '有一頁說明就好說，我來帶。' },
          { text: '我先讓店員帶你看一次流程。', delta: 1, reply: '好，我過去看看。' },
          { text: '你直接跟他們說就好。', delta: -1, reply: '我手上什麼都沒有，要怎麼說？' },
        ],
      },
    ],
    ally: {
      id: 'zhoubo',
      label: '請周伯幫腔',
      line: '我是漂書站的巡迴志工，常常搬書到各個站。取貨我也可以順便幫忙，大家都認得我。',
    },
    outcomes: {
      carry: {
        id: 'carry',
        title: '成為取貨點',
        story: '下個月的共購，拾光咖啡館的櫃檯多了一張桌子，上面放著新竹米的樣品和一張入社說明。有人推開門問：「這邊也能領？」',
        state: m(6, 8, 6),
      },
      study: {
        id: 'study',
        title: '先試辦',
        story: '經營者說先試辦一個月。店主把櫃檯留出一張空桌，在上面放了一盞小燈。',
        state: m(5, 7, 5),
      },
      alone: {
        id: 'alone',
        title: '沒談成',
        story: '沒有人接手。店主回店裡繼續晾書，手機沒有再亮。他心想：下次，我會準備更完整一點。',
        state: m(4, 4, 5),
      },
    },
    reactions: {
      manager: ['取貨點的事，我會帶去理事會。', '外面沒有先例，我還需要多想想。'],
      abin: ['只要社員的好處還在，我可以接受。', '我還是擔心社員的意義被稀釋。'],
      laolin: ['不改章程的話，我沒意見。', '程序沒講清楚前，我沒辦法答應。'],
      xiaowen: ['這份說明我拿去用，我來幫你說。', '我手上還缺材料，沒辦法保證。'],
    },
  },
}
