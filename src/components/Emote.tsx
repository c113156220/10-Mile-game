import type { Mood } from '../types'

type Px = [number, number, number, number, string]

const SHAPES: Partial<Record<Mood, Px[]>> = {
  worried: [[4, 0, 2, 1, '#6AA4CC'], [3, 1, 4, 2, '#6AA4CC'], [3, 3, 4, 2, '#6AA4CC'], [4, 5, 2, 1, '#6AA4CC']],
  angry: [[0, 0, 2, 2, '#C96B5E'], [2, 2, 2, 2, '#C96B5E'], [4, 4, 2, 2, '#C96B5E'], [4, 0, 2, 2, '#C96B5E'], [0, 4, 2, 2, '#C96B5E']],
  happy: [[1, 0, 2, 1, '#D9544F'], [5, 0, 2, 1, '#D9544F'], [0, 1, 4, 1, '#D9544F'], [4, 1, 4, 1, '#D9544F'], [0, 2, 8, 1, '#D9544F'], [1, 3, 6, 1, '#D9544F'], [2, 4, 4, 1, '#D9544F'], [3, 5, 2, 1, '#D9544F']],
  sad: [[1, 1, 6, 2, '#9AA3AE'], [2, 0, 4, 1, '#9AA3AE'], [2, 4, 1, 2, '#6AA4CC'], [5, 4, 1, 2, '#6AA4CC']],
  surprised: [[3, 0, 2, 5, '#E0A94B'], [3, 6, 2, 2, '#E0A94B']],
}

/** 頭上的像素情緒符號：汗滴、怒氣、愛心、烏雲、驚嘆號。 */
export default function Emote({ mood, size = 22 }: { mood: Mood; size?: number }) {
  const shape = SHAPES[mood]
  if (!shape) return null
  return (
    <svg className="emote" width={size} height={size} viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
      {shape.map(([x, y, w, h, c], i) => (
        <rect key={i} x={x} y={y} width={w} height={h} fill={c} />
      ))}
    </svg>
  )
}
