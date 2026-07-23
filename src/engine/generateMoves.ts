import {
  getPiece,
  inPalace,
  onOwnSideOfRiver,
  piecesBetween,
} from './board'
import { inBounds, sameSquare } from './types'
import type { Board, Side, Square } from './types'

function canLand(board: Board, side: Side, to: Square): boolean {
  const target = getPiece(board, to)
  return !target || target.side !== side
}

function addIfLand(
  board: Board,
  side: Side,
  to: Square,
  out: Square[],
): void {
  if (!inBounds(to.file, to.rank)) return
  if (canLand(board, side, to)) out.push(to)
}

function generateKingMoves(board: Board, from: Square, side: Side): Square[] {
  const deltas = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ] as const
  const out: Square[] = []
  for (const [df, dr] of deltas) {
    const to = { file: from.file + df, rank: from.rank + dr }
    if (!inPalace(side, to.file, to.rank)) continue
    addIfLand(board, side, to, out)
  }
  return out
}

function generateAdvisorMoves(board: Board, from: Square, side: Side): Square[] {
  const deltas = [
    [1, 1],
    [1, -1],
    [-1, 1],
    [-1, -1],
  ] as const
  const out: Square[] = []
  for (const [df, dr] of deltas) {
    const to = { file: from.file + df, rank: from.rank + dr }
    if (!inPalace(side, to.file, to.rank)) continue
    addIfLand(board, side, to, out)
  }
  return out
}

function generateElephantMoves(board: Board, from: Square, side: Side): Square[] {
  const deltas = [
    [2, 2],
    [2, -2],
    [-2, 2],
    [-2, -2],
  ] as const
  const out: Square[] = []
  for (const [df, dr] of deltas) {
    const to = { file: from.file + df, rank: from.rank + dr }
    if (!inBounds(to.file, to.rank)) continue
    if (!onOwnSideOfRiver(side, to.rank)) continue
    const eye = { file: from.file + df / 2, rank: from.rank + dr / 2 }
    if (getPiece(board, eye)) continue
    addIfLand(board, side, to, out)
  }
  return out
}

function generateHorseMoves(board: Board, from: Square, side: Side): Square[] {
  const hops: Array<{ to: Square; leg: Square }> = [
    { to: { file: from.file + 1, rank: from.rank + 2 }, leg: { file: from.file, rank: from.rank + 1 } },
    { to: { file: from.file - 1, rank: from.rank + 2 }, leg: { file: from.file, rank: from.rank + 1 } },
    { to: { file: from.file + 1, rank: from.rank - 2 }, leg: { file: from.file, rank: from.rank - 1 } },
    { to: { file: from.file - 1, rank: from.rank - 2 }, leg: { file: from.file, rank: from.rank - 1 } },
    { to: { file: from.file + 2, rank: from.rank + 1 }, leg: { file: from.file + 1, rank: from.rank } },
    { to: { file: from.file + 2, rank: from.rank - 1 }, leg: { file: from.file + 1, rank: from.rank } },
    { to: { file: from.file - 2, rank: from.rank + 1 }, leg: { file: from.file - 1, rank: from.rank } },
    { to: { file: from.file - 2, rank: from.rank - 1 }, leg: { file: from.file - 1, rank: from.rank } },
  ]
  const out: Square[] = []
  for (const { to, leg } of hops) {
    if (!inBounds(to.file, to.rank)) continue
    if (getPiece(board, leg)) continue
    addIfLand(board, side, to, out)
  }
  return out
}

function generateRayMoves(
  board: Board,
  from: Square,
  side: Side,
  deltas: ReadonlyArray<readonly [number, number]>,
  mode: 'chariot' | 'cannon',
): Square[] {
  const out: Square[] = []
  for (const [df, dr] of deltas) {
    let file = from.file + df
    let rank = from.rank + dr
    let jumped = false
    while (inBounds(file, rank)) {
      const target = getPiece(board, { file, rank })
      if (mode === 'chariot') {
        if (!target) {
          out.push({ file, rank })
        } else {
          if (target.side !== side) out.push({ file, rank })
          break
        }
      } else {
        // cannon
        if (!jumped) {
          if (!target) {
            out.push({ file, rank })
          } else {
            jumped = true
          }
        } else {
          if (target) {
            if (target.side !== side) out.push({ file, rank })
            break
          }
        }
      }
      file += df
      rank += dr
    }
  }
  return out
}

const ORTHO = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
] as const

function generateSoldierMoves(board: Board, from: Square, side: Side): Square[] {
  const out: Square[] = []
  const forward = side === 'red' ? 1 : -1
  addIfLand(board, side, { file: from.file, rank: from.rank + forward }, out)

  const crossed =
    side === 'red' ? from.rank >= 5 : from.rank <= 4
  if (crossed) {
    addIfLand(board, side, { file: from.file + 1, rank: from.rank }, out)
    addIfLand(board, side, { file: from.file - 1, rank: from.rank }, out)
  }
  return out
}

/** Pseudo-legal moves for a piece at `from` (includes captures of enemy; excludes own). */
export function generatePseudoMoves(board: Board, from: Square): Square[] {
  const piece = getPiece(board, from)
  if (!piece) return []
  switch (piece.type) {
    case 'king':
      return generateKingMoves(board, from, piece.side)
    case 'advisor':
      return generateAdvisorMoves(board, from, piece.side)
    case 'elephant':
      return generateElephantMoves(board, from, piece.side)
    case 'horse':
      return generateHorseMoves(board, from, piece.side)
    case 'chariot':
      return generateRayMoves(board, from, piece.side, ORTHO, 'chariot')
    case 'cannon':
      return generateRayMoves(board, from, piece.side, ORTHO, 'cannon')
    case 'soldier':
      return generateSoldierMoves(board, from, piece.side)
    default:
      return []
  }
}

export function generatePseudoMovesForSide(board: Board, side: Side): Square[] {
  const all: Square[] = []
  for (let rank = 0; rank < 10; rank++) {
    for (let file = 0; file < 9; file++) {
      const from = { file, rank }
      const piece = getPiece(board, from)
      if (!piece || piece.side !== side) continue
      for (const to of generatePseudoMoves(board, from)) {
        all.push(to)
      }
    }
  }
  return all
}

export function pieceAttacksSquare(
  board: Board,
  from: Square,
  target: Square,
): boolean {
  return generatePseudoMoves(board, from).some((s) => sameSquare(s, target))
}

export function kingsFacing(board: Board): boolean {
  let red: Square | null = null
  let black: Square | null = null
  for (let rank = 0; rank < 10; rank++) {
    for (let file = 0; file < 9; file++) {
      const p = getPiece(board, { file, rank })
      if (p?.type === 'king') {
        if (p.side === 'red') red = { file, rank }
        else black = { file, rank }
      }
    }
  }
  if (!red || !black) return false
  if (red.file !== black.file) return false
  return piecesBetween(board, red, black) === 0
}

export type { Piece } from './types'
