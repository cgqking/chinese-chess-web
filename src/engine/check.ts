import { findKing, getPiece } from './board'
import { generatePseudoMoves, kingsFacing } from './generateMoves'
import type { Board, Side, Square } from './types'

/** True if `side`'s king is attacked or kings are facing (illegal exposure). */
export function isInCheck(board: Board, side: Side): boolean {
  if (kingsFacing(board)) return true
  const king = findKing(board, side)
  if (!king) return true

  for (let rank = 0; rank < 10; rank++) {
    for (let file = 0; file < 9; file++) {
      const from: Square = { file, rank }
      const piece = getPiece(board, from)
      if (!piece || piece.side === side) continue
      const attacks = generatePseudoMoves(board, from)
      if (attacks.some((s) => s.file === king.file && s.rank === king.rank)) {
        return true
      }
    }
  }
  return false
}
