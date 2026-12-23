// 匿名遊玩次數統計：送到 Google 試算表（Apps Script）。
// 只送故事、角色、事件、結局；時間由接收端記錄。不含任何個人資料。
// 網址加上 ?test 時，整次遊玩都不送紀錄。

const ENDPOINT = 'https://script.google.com/macros/s/AKfycbzIs7DEMULscHrMcj_SqrAqkC18OOS2hwB49s7OjjEX7FisgB7BVDIqocN5tHNCvaeM/exec'

/** 目前只有一個故事；做第二個故事時，改成由呼叫端傳入故事代號。 */
const STORY_ID = 'typhoon'

const isTest = new URLSearchParams(window.location.search).has('test')

export type StatEvent = '開啟' | '開始' | '抽角色' | '說服' | '結果'

export function track(event: StatEvent, role = '', ending = '') {
  if (isTest) return
  // no-cors：讀不到回應，送出就好；失敗也不影響遊戲
  fetch(ENDPOINT, {
    method: 'POST',
    mode: 'no-cors',
    keepalive: true,
    body: JSON.stringify({ story: STORY_ID, role, event, ending }),
  }).catch(() => undefined)
}
