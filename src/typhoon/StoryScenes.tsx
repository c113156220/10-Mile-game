import type { ReactNode } from 'react'

/** 選故事頁的像素插圖（30×19 格）。颱風過後用首頁原圖，其餘四張是示意圖。 */
const svgProps = {
  viewBox: '0 0 30 19',
  width: '100%',
  shapeRendering: 'crispEdges' as const,
  role: 'img' as const,
  style: { display: 'block', height: 'auto' },
}

function Rect({ x = 0, y = 0, w, h, c }: { x?: number; y?: number; w: number; h: number; c: string }) {
  return <rect x={x} y={y} width={w} height={h} fill={c} />
}

function Foodshare() {
  return (
    <svg {...svgProps} aria-label="市集收攤後剩下的幾箱蔬菜">
      <Rect w={30} h={19} c="#f3e6c8" />
      <Rect y={12} w={30} h={7} c="#c9a878" />
      {[2, 11, 20].map((x) => <Rect key={x} x={x} y={9} w={8} h={5} c="#a8743f" />)}
      <Rect x={4} y={5} w={5} h={4} c="#a8743f" />
      {[2, 11, 20].map((x) => <Rect key={x} x={x} y={12} w={8} h={1} c="#7a5230" />)}
      <Rect x={4} y={7} w={5} h={1} c="#7a5230" />
      <Rect x={3} y={9} w={6} h={2} c="#6a9a4f" />
      <Rect x={12} y={9} w={6} h={2} c="#e08a3c" />
      <Rect x={21} y={9} w={6} h={2} c="#c8503c" />
      <Rect x={5} y={5} w={3} h={2} c="#6a9a4f" />
      <g fill="#d9694f">
        <rect x={23} y={2} width={2} height={1} />
        <rect x={26} y={2} width={2} height={1} />
        <rect x={22} y={3} width={7} height={1} />
        <rect x={23} y={4} width={5} height={1} />
        <rect x={24} y={5} width={3} height={1} />
        <rect x={25} y={6} width={1} height={1} />
      </g>
    </svg>
  )
}

function Stall({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <Rect y={5} w={2} h={2} c="#e07a5f" />
      <Rect x={2} y={5} w={2} h={2} c="#fffdf5" />
      <Rect x={4} y={5} w={2} h={2} c="#e07a5f" />
      <Rect x={6} y={5} w={2} h={2} c="#fffdf5" />
      <Rect y={7} w={1} h={6} c="#80634c" />
      <Rect x={7} y={7} w={1} h={6} c="#80634c" />
      <Rect y={11} w={8} h={2} c="#a8743f" />
      <Rect x={1} y={10} w={2} h={1} c="#6a9a4f" />
      <Rect x={3} y={10} w={2} h={1} c="#e08a3c" />
      <Rect x={5} y={10} w={2} h={1} c="#c8503c" />
    </g>
  )
}

function Market() {
  const flags = [1, 5, 9, 13, 17, 21, 25]
  return (
    <svg {...svgProps} aria-label="三個擺滿農產品的市集攤位">
      <Rect w={30} h={19} c="#dfe9d5" />
      <Rect y={13} w={30} h={6} c="#cdb88e" />
      <Stall x={1} />
      <Stall x={11} />
      <Stall x={21} />
      {flags.map((x) => <Rect key={x} x={x} y={2} w={2} h={1} c="#dda36c" />)}
      {flags.map((x) => <Rect key={x} x={x + 2} y={2} w={2} h={1} c="#426b53" />)}
    </svg>
  )
}

function Digital() {
  return (
    <svg {...svgProps} aria-label="年輕人教長輩使用手機">
      <Rect w={30} h={19} c="#e8e2cc" />
      <Rect y={14} w={30} h={5} c="#c9b48a" />
      <Rect x={11} y={1} w={8} h={14} c="#4a3a30" />
      <Rect x={12} y={2} w={6} h={12} c="#fffdf5" />
      <Rect x={13} y={3} w={3} h={1} c="#a8b99a" />
      <Rect x={14} y={5} w={3} h={1} c="#426b53" />
      <Rect x={13} y={7} w={4} h={1} c="#a8b99a" />
      <Rect x={13} y={11} w={4} h={1} c="#dda36c" />
      <Rect x={4} y={8} w={4} h={1} c="#d8d8d8" />
      <Rect x={4} y={9} w={4} h={2} c="#f0c8a0" />
      <Rect x={4} y={9} w={1} h={1} c="#3b2a22" />
      <Rect x={7} y={9} w={1} h={1} c="#3b2a22" />
      <Rect x={3} y={11} w={6} h={3} c="#9a6f8a" />
      <Rect x={4} y={14} w={4} h={2} c="#5c4636" />
      <Rect x={22} y={8} w={4} h={1} c="#3b2a22" />
      <Rect x={22} y={9} w={4} h={2} c="#f0c8a0" />
      <Rect x={22} y={9} w={1} h={1} c="#3b2a22" />
      <Rect x={25} y={9} w={1} h={1} c="#3b2a22" />
      <Rect x={21} y={11} w={6} h={3} c="#6a93b3" />
      <Rect x={22} y={14} w={4} h={2} c="#3d6a9e" />
    </svg>
  )
}

function Tableware() {
  return (
    <svg {...svgProps} aria-label="三層可重複使用的餐盒，上面長出一棵小芽">
      <Rect w={30} h={19} c="#e6eedd" />
      <Rect y={14} w={30} h={5} c="#b9c99e" />
      <Rect x={8} y={11} w={14} h={3} c="#426b53" />
      <Rect x={8} y={11} w={14} h={1} c="#5d8a6f" />
      <Rect x={9} y={8} w={12} h={3} c="#dda36c" />
      <Rect x={9} y={8} w={12} h={1} c="#ebbf8f" />
      <Rect x={10} y={5} w={10} h={3} c="#fffdf5" />
      <Rect x={10} y={5} w={10} h={1} c="#d9d2bb" />
      <Rect x={15} y={3} w={1} h={2} c="#426b53" />
      <Rect x={13} y={2} w={2} h={1} c="#6a9a4f" />
      <Rect x={16} y={2} w={2} h={1} c="#6a9a4f" />
      <g fill="#426b53">
        <rect x={3} y={7} width={3} height={1} />
        <rect x={3} y={8} width={1} height={4} />
        <rect x={3} y={12} width={3} height={1} />
        <rect x={5} y={11} width={1} height={3} />
        <rect x={24} y={7} width={3} height={1} />
        <rect x={26} y={8} width={1} height={4} />
        <rect x={24} y={12} width={3} height={1} />
        <rect x={24} y={5} width={1} height={3} />
      </g>
    </svg>
  )
}

function Typhoon() {
  return (
    <img
      src="./typhoon-scene.png"
      alt="颱風過後的田邊"
      style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '1014 / 642', imageRendering: 'pixelated' }}
    />
  )
}

const SCENES: Record<string, () => ReactNode> = { typhoon: Typhoon, foodshare: Foodshare, market: Market, digital: Digital, tableware: Tableware }

export default function StoryScene({ id }: { id: string }) {
  const S = SCENES[id]
  return S ? <S /> : null
}
