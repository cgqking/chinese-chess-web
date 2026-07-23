import { isInCheck } from './check'
import { hasAnyLegalMove } from './legal'
import { opposite } from './types'
import type { Board, GameState, Outcome, Side } from './types'

/**
 * Outcome from the perspective of the player about to move (`sideToMove`).
 */
export function getOutcome(board: Board, sideToMove: Side): Outcome {
  const inCheck = isInCheck(board, sideToMove)
  const anyMove = hasAnyLegalMove(board, sideToMove)
  if (!anyMove) {
    return inCheck ? 'checkmate' : 'stalemate'
  }
  return inCheck ? 'check' : 'playing'
}

export function evaluateAfterMove(
  board: Board,
  sideToMove: Side,
  moveCount: number,
): GameState {
  const outcome = getOutcome(board, sideToMove)
  if (outcome === 'checkmate') {
    return {
      board,
      sideToMove,
      status: 'checkmate',
      winner: opposite(sideToMove),
      inCheck: true,
      moveCount,
    }
  }
  if (outcome === 'stalemate') {
    return {
      board,
      sideToMove,
      status: 'stalemate',
      winner: opposite(sideToMove),
      inCheck: false,
      moveCount,
    }
  }
  return {
    board,
    sideToMove,
    status: 'playing',
    inCheck: outcome === 'check',
    moveCount,
  }
}
