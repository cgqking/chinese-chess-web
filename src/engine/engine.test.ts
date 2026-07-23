import { describe, expect, it } from 'vitest'
import {
  applyMove,
  countPieces,
  createInitialState,
  emptyBoard,
  generatePseudoMoves,
  getLegalMoves,
  getOutcome,
  getPiece,
  isInCheck,
  kingsFacing,
  setPiece,
  tryMove,
  type GameState,
  type Piece,
  type Square,
} from './index'

function piece(side: Piece['side'], type: Piece['type'], id = 'p'): Piece {
  return { id, side, type }
}

function stateFrom(
  placements: Array<{ sq: Square; p: Piece }>,
  sideToMove: Piece['side'] = 'red',
): GameState {
  let board = emptyBoard()
  for (const { sq, p } of placements) {
    board = setPiece(board, sq, p)
  }
  return {
    board,
    sideToMove,
    status: 'playing',
    inCheck: isInCheck(board, sideToMove),
    moveCount: 0,
  }
}

describe('initial state', () => {
  it('places 32 pieces and red to move', () => {
    const s = createInitialState()
    expect(countPieces(s.board)).toBe(32)
    expect(s.sideToMove).toBe('red')
    expect(s.status).toBe('playing')
    expect(getPiece(s.board, { file: 4, rank: 0 })?.type).toBe('king')
    expect(getPiece(s.board, { file: 4, rank: 0 })?.side).toBe('red')
    expect(getPiece(s.board, { file: 4, rank: 9 })?.type).toBe('king')
    expect(getPiece(s.board, { file: 4, rank: 9 })?.side).toBe('black')
  })
})

describe('piece moves', () => {
  it('chariot moves orthogonally and is blocked', () => {
    const board = setPiece(emptyBoard(), { file: 4, rank: 4 }, piece('red', 'chariot'))
    const moves = generatePseudoMoves(board, { file: 4, rank: 4 })
    expect(moves).toContainEqual({ file: 4, rank: 0 })
    expect(moves).toContainEqual({ file: 0, rank: 4 })
    const blocked = setPiece(board, { file: 4, rank: 6 }, piece('red', 'soldier'))
    const blockedMoves = generatePseudoMoves(blocked, { file: 4, rank: 4 })
    expect(blockedMoves).not.toContainEqual({ file: 4, rank: 9 })
    expect(blockedMoves).not.toContainEqual({ file: 4, rank: 6 })
  })

  it('cannon needs a screen to capture', () => {
    let board = emptyBoard()
    board = setPiece(board, { file: 0, rank: 0 }, piece('red', 'cannon'))
    board = setPiece(board, { file: 0, rank: 3 }, piece('black', 'soldier'))
    board = setPiece(board, { file: 0, rank: 5 }, piece('black', 'horse'))
    const moves = generatePseudoMoves(board, { file: 0, rank: 0 })
    expect(moves).toContainEqual({ file: 0, rank: 5 })
    expect(moves).not.toContainEqual({ file: 0, rank: 3 })
    expect(moves).toContainEqual({ file: 0, rank: 1 })
  })

  it('horse is blocked by hobble leg', () => {
    let board = emptyBoard()
    board = setPiece(board, { file: 4, rank: 4 }, piece('red', 'horse'))
    board = setPiece(board, { file: 4, rank: 5 }, piece('black', 'soldier'))
    const moves = generatePseudoMoves(board, { file: 4, rank: 4 })
    expect(moves).not.toContainEqual({ file: 5, rank: 6 })
    expect(moves).not.toContainEqual({ file: 3, rank: 6 })
    expect(moves).toContainEqual({ file: 6, rank: 5 })
  })

  it('elephant cannot cross river and is blocked by eye', () => {
    let board = emptyBoard()
    board = setPiece(board, { file: 2, rank: 0 }, piece('red', 'elephant'))
    const moves = generatePseudoMoves(board, { file: 2, rank: 0 })
    expect(moves).toContainEqual({ file: 4, rank: 2 })
    expect(moves).toContainEqual({ file: 0, rank: 2 })
    board = setPiece(board, { file: 3, rank: 1 }, piece('black', 'soldier'))
    const blocked = generatePseudoMoves(board, { file: 2, rank: 0 })
    expect(blocked).not.toContainEqual({ file: 4, rank: 2 })
  })

  it('advisor stays in palace', () => {
    const board = setPiece(emptyBoard(), { file: 4, rank: 1 }, piece('red', 'advisor'))
    const moves = generatePseudoMoves(board, { file: 4, rank: 1 })
    expect(moves).toContainEqual({ file: 3, rank: 0 })
    expect(moves).toContainEqual({ file: 5, rank: 0 })
    expect(moves).toContainEqual({ file: 3, rank: 2 })
    expect(moves).toContainEqual({ file: 5, rank: 2 })
    expect(moves.every((m) => m.file >= 3 && m.file <= 5 && m.rank <= 2)).toBe(true)
  })

  it('king stays in palace', () => {
    const board = setPiece(emptyBoard(), { file: 4, rank: 1 }, piece('red', 'king'))
    const moves = generatePseudoMoves(board, { file: 4, rank: 1 })
    expect(moves).toContainEqual({ file: 4, rank: 0 })
    expect(moves).toContainEqual({ file: 4, rank: 2 })
    expect(moves).toContainEqual({ file: 3, rank: 1 })
    expect(moves).toContainEqual({ file: 5, rank: 1 })
    expect(moves).not.toContainEqual({ file: 4, rank: 3 })
  })

  it('soldier advances and gains lateral after crossing', () => {
    const before = setPiece(emptyBoard(), { file: 4, rank: 4 }, piece('red', 'soldier'))
    expect(generatePseudoMoves(before, { file: 4, rank: 4 })).toEqual([
      { file: 4, rank: 5 },
    ])
    const after = setPiece(emptyBoard(), { file: 4, rank: 5 }, piece('red', 'soldier'))
    const moves = generatePseudoMoves(after, { file: 4, rank: 5 })
    expect(moves).toContainEqual({ file: 4, rank: 6 })
    expect(moves).toContainEqual({ file: 3, rank: 5 })
    expect(moves).toContainEqual({ file: 5, rank: 5 })
  })

  it('cannot capture own piece', () => {
    let board = emptyBoard()
    board = setPiece(board, { file: 0, rank: 0 }, piece('red', 'chariot'))
    board = setPiece(board, { file: 0, rank: 3 }, piece('red', 'soldier'))
    const moves = generatePseudoMoves(board, { file: 0, rank: 0 })
    expect(moves).not.toContainEqual({ file: 0, rank: 3 })
  })
})

describe('check, facing, checkmate, stalemate', () => {
  it('rejects move that leaves kings facing', () => {
    const s = stateFrom([
      { sq: { file: 4, rank: 0 }, p: piece('red', 'king', 'rk') },
      { sq: { file: 4, rank: 9 }, p: piece('black', 'king', 'bk') },
      { sq: { file: 4, rank: 5 }, p: piece('red', 'chariot', 'rc') },
    ])
    // Moving chariot off the file leaves kings facing — illegal
    const result = tryMove(s, { file: 4, rank: 5 }, { file: 5, rank: 5 })
    expect(result.ok).toBe(false)
  })

  it('rejects self-checking move (送将)', () => {
    const s = stateFrom([
      { sq: { file: 4, rank: 0 }, p: piece('red', 'king', 'rk') },
      { sq: { file: 4, rank: 9 }, p: piece('black', 'king', 'bk') },
      { sq: { file: 3, rank: 0 }, p: piece('red', 'advisor', 'ra') },
      { sq: { file: 0, rank: 0 }, p: piece('black', 'chariot', 'bc') },
    ])
    // Moving advisor away exposes king to chariot on rank 0
    const result = tryMove(s, { file: 3, rank: 0 }, { file: 4, rank: 1 })
    expect(result.ok).toBe(false)
  })

  it('flags check after a checking move', () => {
    const s = stateFrom([
      { sq: { file: 4, rank: 0 }, p: piece('red', 'king', 'rk') },
      { sq: { file: 4, rank: 9 }, p: piece('black', 'king', 'bk') },
      { sq: { file: 0, rank: 8 }, p: piece('red', 'chariot', 'rc') },
      { sq: { file: 3, rank: 9 }, p: piece('black', 'advisor', 'ba') },
      { sq: { file: 5, rank: 9 }, p: piece('black', 'advisor', 'ba2') },
    ])
    const result = tryMove(s, { file: 0, rank: 8 }, { file: 4, rank: 8 })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.state.inCheck).toBe(true)
      expect(result.state.status).toBe('playing')
    }
  })

  it('detects checkmate', () => {
    // Black king at 4,9 checked by chariot on file 4; side files covered by chariots.
    let b = emptyBoard()
    b = setPiece(b, { file: 3, rank: 0 }, piece('red', 'king', 'rk'))
    b = setPiece(b, { file: 4, rank: 9 }, piece('black', 'king', 'bk'))
    b = setPiece(b, { file: 4, rank: 7 }, piece('red', 'chariot', 'check'))
    b = setPiece(b, { file: 3, rank: 7 }, piece('red', 'chariot', 'left'))
    b = setPiece(b, { file: 5, rank: 7 }, piece('red', 'chariot', 'right'))

    expect(isInCheck(b, 'black')).toBe(true)
    expect(getOutcome(b, 'black')).toBe('checkmate')
  })

  it('detects stalemate (困毙)', () => {
    // Black king at 3,9 with no check but no legal moves.
    // Red king at 5,0 (not facing). Red chariot controls all escapes without checking.
    // Construct carefully:
    // Black king file 3 rank 9. Palace: 3-5, 7-9.
    // Possible king moves: (3,8),(4,9),(4,8) — (2,9) out of palace.
    // If red chariot on rank 8 covering 3,8 and 4,8, and another piece covering 4,9,
    // and king not in check...
    let b = emptyBoard()
    b = setPiece(b, { file: 5, rank: 0 }, piece('red', 'king', 'rk'))
    b = setPiece(b, { file: 3, rank: 9 }, piece('black', 'king', 'bk'))
    // Cover (3,8) and (4,8) with red chariot on rank 8 — but that would check king on 3,9 if path clear on file 3!
    // chariot at 0,8: attacks 3,8 and 4,8, not 3,9.
    b = setPiece(b, { file: 0, rank: 8 }, piece('red', 'chariot', 'rc1'))
    // Cover (4,9) with red chariot at 4,0 — path must not check 3,9. file 4 doesn't attack 3,9.
    // But (4,9) is adjacent — chariot from 4,5 attacks 4,9.
    b = setPiece(b, { file: 4, rank: 5 }, piece('red', 'chariot', 'rc2'))
    // Is black in check? Nothing attacks 3,9.
    // Legal moves from 3,9: (3,8) attacked by rc1, (4,9) attacked by rc2, (4,8) attacked by rc1.
    expect(isInCheck(b, 'black')).toBe(false)
    expect(getOutcome(b, 'black')).toBe('stalemate')
  })

  it('rejects moves after game over', () => {
    const s: GameState = {
      ...createInitialState(),
      status: 'checkmate',
      winner: 'red',
      inCheck: true,
    }
    const result = tryMove(s, { file: 0, rank: 0 }, { file: 0, rank: 1 })
    expect(result.ok).toBe(false)
  })
})

describe('tryMove integration', () => {
  it('switches side after a legal opening move', () => {
    const s = createInitialState()
    // Red soldier (4,4) → (4,5)
    const result = tryMove(s, { file: 4, rank: 4 }, { file: 4, rank: 5 })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(result.state.sideToMove).toBe('black')
      expect(getPiece(result.state.board, { file: 4, rank: 5 })?.type).toBe('soldier')
      expect(getPiece(result.state.board, { file: 4, rank: 4 })).toBeNull()
      expect(result.state.moveCount).toBe(1)
    }
  })

  it('rejects moving opponent pieces', () => {
    const s = createInitialState()
    const result = tryMove(s, { file: 0, rank: 9 }, { file: 0, rank: 8 })
    expect(result.ok).toBe(false)
  })

  it('captures enemy piece', () => {
    let board = emptyBoard()
    board = setPiece(board, { file: 4, rank: 0 }, piece('red', 'king', 'rk'))
    board = setPiece(board, { file: 3, rank: 0 }, piece('red', 'advisor', 'ra'))
    board = setPiece(board, { file: 5, rank: 0 }, piece('red', 'advisor', 'ra2'))
    board = setPiece(board, { file: 8, rank: 9 }, piece('black', 'king', 'bk'))
    board = setPiece(board, { file: 0, rank: 4 }, piece('red', 'chariot', 'rc'))
    board = setPiece(board, { file: 0, rank: 7 }, piece('black', 'soldier', 'bs'))
    const s: GameState = {
      board,
      sideToMove: 'red',
      status: 'playing',
      inCheck: false,
      moveCount: 0,
    }
    const result = tryMove(s, { file: 0, rank: 4 }, { file: 0, rank: 7 })
    expect(result.ok).toBe(true)
    if (result.ok) {
      expect(getPiece(result.state.board, { file: 0, rank: 7 })?.side).toBe('red')
      expect(countPieces(result.state.board)).toBe(5)
    }
  })

  it('opening soldier has legal forward move', () => {
    const s = createInitialState()
    const moves = getLegalMoves(s, { file: 4, rank: 4 })
    expect(moves).toContainEqual({ file: 4, rank: 5 })
  })
})

describe('helpers', () => {
  it('applyMove moves piece', () => {
    let board = emptyBoard()
    board = setPiece(board, { file: 1, rank: 1 }, piece('red', 'horse'))
    board = applyMove(board, { file: 1, rank: 1 }, { file: 2, rank: 3 })
    expect(getPiece(board, { file: 1, rank: 1 })).toBeNull()
    expect(getPiece(board, { file: 2, rank: 3 })?.type).toBe('horse')
  })

  it('kingsFacing detects open file', () => {
    let board = emptyBoard()
    board = setPiece(board, { file: 4, rank: 0 }, piece('red', 'king'))
    board = setPiece(board, { file: 4, rank: 9 }, piece('black', 'king'))
    expect(kingsFacing(board)).toBe(true)
    board = setPiece(board, { file: 4, rank: 5 }, piece('red', 'soldier'))
    expect(kingsFacing(board)).toBe(false)
  })
})
