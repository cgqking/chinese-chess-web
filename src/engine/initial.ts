import { emptyBoard, setPiece } from './board'
import type { GameState, Piece, PieceType, Side, Square } from './types'

let idSeq = 0

function makePiece(side: Side, type: PieceType): Piece {
  idSeq += 1
  return { id: `${side}-${type}-${idSeq}`, side, type }
}

function place(
  board: ReturnType<typeof emptyBoard>,
  side: Side,
  type: PieceType,
  squares: Square[],
) {
  let b = board
  for (const sq of squares) {
    b = setPiece(b, sq, makePiece(side, type))
  }
  return b
}

/** Standard Chinese chess opening layout. Red at rank 0, Black at rank 9. */
export function createInitialBoard() {
  idSeq = 0
  let board = emptyBoard()

  const backRank = (side: Side, rank: number) => {
    board = place(board, side, 'chariot', [
      { file: 0, rank },
      { file: 8, rank },
    ])
    board = place(board, side, 'horse', [
      { file: 1, rank },
      { file: 7, rank },
    ])
    board = place(board, side, 'elephant', [
      { file: 2, rank },
      { file: 6, rank },
    ])
    board = place(board, side, 'advisor', [
      { file: 3, rank },
      { file: 5, rank },
    ])
    board = place(board, side, 'king', [{ file: 4, rank }])
  }

  backRank('red', 0)
  board = place(board, 'red', 'cannon', [
    { file: 1, rank: 3 },
    { file: 7, rank: 3 },
  ])
  board = place(board, 'red', 'soldier', [
    { file: 0, rank: 4 },
    { file: 2, rank: 4 },
    { file: 4, rank: 4 },
    { file: 6, rank: 4 },
    { file: 8, rank: 4 },
  ])

  backRank('black', 9)
  board = place(board, 'black', 'cannon', [
    { file: 1, rank: 6 },
    { file: 7, rank: 6 },
  ])
  board = place(board, 'black', 'soldier', [
    { file: 0, rank: 5 },
    { file: 2, rank: 5 },
    { file: 4, rank: 5 },
    { file: 6, rank: 5 },
    { file: 8, rank: 5 },
  ])

  return board
}

export function createInitialState(): GameState {
  return {
    board: createInitialBoard(),
    sideToMove: 'red',
    status: 'playing',
    inCheck: false,
    moveCount: 0,
  }
}

/** Count non-null pieces on the board. */
export function countPieces(board: ReturnType<typeof emptyBoard>): number {
  return board.filter(Boolean).length
}
