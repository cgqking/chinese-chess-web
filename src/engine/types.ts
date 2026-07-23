/**
 * Coordinate convention (documented once, used everywhere):
 * - file: 0..8 left → right from Red's perspective
 * - rank: 0..9 with Red's back rank = 0, Black's back rank = 9
 * River sits between ranks 4 and 5.
 */

export type Side = 'red' | 'black'

export type PieceType =
  | 'king'
  | 'advisor'
  | 'elephant'
  | 'horse'
  | 'chariot'
  | 'cannon'
  | 'soldier'

export interface Piece {
  id: string
  side: Side
  type: PieceType
}

export interface Square {
  file: number
  rank: number
}

/** 90-cell board indexed as rank * 9 + file; null = empty */
export type Board = (Piece | null)[]

export type GameStatus = 'playing' | 'checkmate' | 'stalemate'

export interface GameState {
  board: Board
  sideToMove: Side
  status: GameStatus
  winner?: Side
  inCheck: boolean
  /** Number of plies played (for new-game confirm UX) */
  moveCount: number
}

export type MoveResult =
  | { ok: true; state: GameState }
  | { ok: false; reason: string }

export type Outcome = 'playing' | 'check' | 'checkmate' | 'stalemate'

export const FILES = 9
export const RANKS = 10
export const BOARD_SIZE = FILES * RANKS

export function opposite(side: Side): Side {
  return side === 'red' ? 'black' : 'red'
}

export function sqIndex(file: number, rank: number): number {
  return rank * FILES + file
}

export function indexToSquare(index: number): Square {
  return { file: index % FILES, rank: Math.floor(index / FILES) }
}

export function inBounds(file: number, rank: number): boolean {
  return file >= 0 && file < FILES && rank >= 0 && rank < RANKS
}

export function sameSquare(a: Square, b: Square): boolean {
  return a.file === b.file && a.rank === b.rank
}

export function squareKey(s: Square): string {
  return `${s.file},${s.rank}`
}
