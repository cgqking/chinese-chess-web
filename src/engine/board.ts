import {
  FILES,
  inBounds,
  sqIndex,
} from './types'
import type { Board, Piece, Square } from './types'

export function emptyBoard(): Board {
  return Array.from({ length: 90 }, () => null)
}

export function getPiece(board: Board, square: Square): Piece | null {
  if (!inBounds(square.file, square.rank)) return null
  return board[sqIndex(square.file, square.rank)] ?? null
}

export function setPiece(board: Board, square: Square, piece: Piece | null): Board {
  const next = board.slice()
  next[sqIndex(square.file, square.rank)] = piece
  return next
}

export function findKing(board: Board, side: Piece['side']): Square | null {
  for (let rank = 0; rank < 10; rank++) {
    for (let file = 0; file < FILES; file++) {
      const p = board[sqIndex(file, rank)]
      if (p && p.side === side && p.type === 'king') {
        return { file, rank }
      }
    }
  }
  return null
}

export function cloneBoard(board: Board): Board {
  return board.slice()
}

export function applyMove(board: Board, from: Square, to: Square): Board {
  const piece = getPiece(board, from)
  let next = setPiece(board, from, null)
  next = setPiece(next, to, piece)
  return next
}

/** Count pieces strictly between two squares on the same rank or file. */
export function piecesBetween(board: Board, a: Square, b: Square): number {
  if (a.file === b.file) {
    const file = a.file
    const lo = Math.min(a.rank, b.rank) + 1
    const hi = Math.max(a.rank, b.rank)
    let count = 0
    for (let rank = lo; rank < hi; rank++) {
      if (getPiece(board, { file, rank })) count++
    }
    return count
  }
  if (a.rank === b.rank) {
    const rank = a.rank
    const lo = Math.min(a.file, b.file) + 1
    const hi = Math.max(a.file, b.file)
    let count = 0
    for (let file = lo; file < hi; file++) {
      if (getPiece(board, { file, rank })) count++
    }
    return count
  }
  return -1
}

export function inPalace(side: Piece['side'], file: number, rank: number): boolean {
  if (file < 3 || file > 5) return false
  if (side === 'red') return rank >= 0 && rank <= 2
  return rank >= 7 && rank <= 9
}

export function onOwnSideOfRiver(side: Piece['side'], rank: number): boolean {
  return side === 'red' ? rank <= 4 : rank >= 5
}
