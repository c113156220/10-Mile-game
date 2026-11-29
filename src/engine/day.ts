import { computerStance, scenes } from '../data/day1'
import type { RoleId, Scene } from '../data/day1'
import { applyEffect } from './shared'
import type { SState } from '../data/shared'

export interface SceneResult {
  scene: Scene
  stance: 0 | 1 | 2
  byPlayer: boolean
  effect: SState
}

/** 結算一個場景：玩家在這個場景就用玩家的立場，否則用規則。 */
export function resolveScene(state: SState, scene: Scene, playerRole: RoleId, playerStance?: 0 | 1 | 2): { state: SState; result: SceneResult } {
  const byPlayer = scene.roleIds.includes(playerRole)
  const stance = byPlayer ? (playerStance ?? 1) : computerStance(scene.id, state)
  const effect = scene.effects[stance]
  return { state: applyEffect(state, effect), result: { scene, stance, byPlayer, effect } }
}

export const sceneCount = scenes.length
