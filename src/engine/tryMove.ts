import { applyMove, getPiece } from './board'
import { isInCheck } from './check'
import { generatePseudoMoves } from './generateMoves'
import { evaluateAfterMove } from './outcome'
import { sameSquare } from './types'
import type { GameState, MoveResult, Square } from './types'

/** Legal destinations for the piece at `from` (filters self-check / facing). */
export function getLegalMoves(state: GameState, from: Square): Square[] {
  if (state.status !== 'playing') return []
  const piece = getPiece(state.board, from)
  if (!piece || piece.side !== state.sideToMove) return []

  const pseudo = generatePseudoMoves(state.board, from)
  return pseudo.filter((to) => {
    const nextBoard = applyMove(state.board, from, to)
    return !isInCheck(nextBoard, piece.side)
  })
}

export function tryMove(state: GameState, from: Square, to: Square): MoveResult {
  if (state.status !== 'playing') {
    return { ok: false, reason: 'game_over' }
  }
  const piece = getPiece(state.board, from)
  if (!piece) return { ok: false, reason: 'empty_from' }
  if (piece.side !== state.sideToMove) {
    return { ok: false, reason: 'wrong_side' }
  }

  const legal = getLegalMoves(state, from)
  if (!legal.some((s) => sameSquare(s, to))) {
    return { ok: false, reason: 'illegal' }
  }

  const nextBoard = applyMove(state.board, from, to)
  const nextSide = piece.side === 'red' ? 'black' : 'red'
  const evaluated = evaluateAfterMove(nextBoard, nextSide, state.moveCount + 1)
  return { ok: true, state: evaluated }
}

export { hasAnyLegalMove } from './legal'
