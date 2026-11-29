import type { ReactNode } from 'react'

export type Backdrop = 'field' | 'farm' | 'phone' | 'path'

/**
 * 簡單的像素風場景（純 CSS 色塊）。日後可替換成正式的新竹場景素材。
 * backdrop：field 田野（預設）、farm 田邊＋合作社的箱子、phone 訂購頁手機畫面、path 田邊小路。
 */
export default function Scene({
  children,
  tall = false,
  backdrop = 'field',
  phoneTitle,
}: {
  children?: ReactNode
  tall?: boolean
  backdrop?: Backdrop
  /** 手機畫面的標題；有給就不顯示「限量」標籤 */
  phoneTitle?: string
}) {
  return (
    <div className={`scene bd-${backdrop}${tall ? ' scene-tall' : ''}`} aria-hidden="true">
      {backdrop === 'phone' ? (
        <>
          <div className="phone">
            <div className="phone-bar">{phoneTitle ?? '十里方圓・共同購買'}</div>
            <div className="phone-row"><b /><span />{!phoneTitle && <em>限量</em>}</div>
            <div className="phone-row"><b /><span />{!phoneTitle && <em>限量</em>}</div>
            <div className="phone-row"><b /><span /></div>
          </div>
          <div className="scene-floor" />
        </>
      ) : (
        <>
          <div className="scene-sun" />
          <div className="scene-cloud c1" />
          <div className="scene-cloud c2" />
          <div className="scene-hills" />
          <div className="scene-field">
            <i /><i /><i /><i /><i /><i />
          </div>
          {backdrop === 'farm' && (
            <>
              <div className="crate k1" />
              <div className="crate k2" />
              <div className="crate k3" />
              <div className="signpost"><span>30</span></div>
            </>
          )}
          {backdrop === 'path' && (
            <>
              <div className="trail" />
              <div className="tree t1" />
              <div className="tree t2" />
              <div className="bench" />
            </>
          )}
        </>
      )}
      <div className="scene-actor">{children}</div>
    </div>
  )
}
