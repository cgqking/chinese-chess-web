export type {
  Board,
  GameState,
  GameStatus,
  MoveResult,
  Outcome,
  Piece,
  PieceType,
  Side,
  Square,
} from './types'
export { opposite, sqIndex, indexToSquare, inBounds, sameSquare, squareKey } from './types'
export { createInitialState, createInitialBoard, countPieces } from './initial'
export { getPiece, setPiece, emptyBoard, findKing, applyMove } from './board'
export { generatePseudoMoves, kingsFacing } from './generateMoves'
export { isInCheck } from './check'
export { getLegalMoves, tryMove, hasAnyLegalMove } from './tryMove'
export { getOutcome, evaluateAfterMove } from './outcome'
