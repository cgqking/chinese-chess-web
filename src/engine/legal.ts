import { applyMove, getPiece } from './board'
import { isInCheck } from './check'
import { generatePseudoMoves } from './generateMoves'
import type { Board, Side, Square } from './types'

export function hasAnyLegalMove(board: Board, side: Side): boolean {
  for (let rank = 0; rank < 10; rank++) {
    for (let file = 0; file < 9; file++) {
      const from: Square = { file, rank }
      const piece = getPiece(board, from)
      if (!piece || piece.side !== side) continue
      const pseudo = generatePseudoMoves(board, from)
      for (const to of pseudo) {
        const nextBoard = applyMove(board, from, to)
        if (!isInCheck(nextBoard, side)) return true
      }
    }
  }
  return false
}
