import { useCallback, useMemo, useState } from 'react'
import {
  createInitialState,
  getLegalMoves,
  getPiece,
  sameSquare,
  tryMove,
  type GameState,
  type Square,
} from '../engine'

export function useGame() {
  const [state, setState] = useState<GameState>(() => createInitialState())
  const [selected, setSelected] = useState<Square | null>(null)

  const legalTargets = useMemo(() => {
    if (!selected) return [] as Square[]
    return getLegalMoves(state, selected)
  }, [selected, state])

  const clearSelection = useCallback(() => setSelected(null), [])

  const selectOrMove = useCallback(
    (square: Square) => {
      if (state.status !== 'playing') return

      if (selected && sameSquare(selected, square)) {
        setSelected(null)
        return
      }

      if (selected) {
        const isTarget = legalTargets.some((t) => sameSquare(t, square))
        if (isTarget) {
          const result = tryMove(state, selected, square)
          if (result.ok) {
            setState(result.state)
            setSelected(null)
          }
          return
        }
      }

      const piece = getPiece(state.board, square)
      if (piece && piece.side === state.sideToMove) {
        setSelected(square)
      } else {
        setSelected(null)
      }
    },
    [legalTargets, selected, state],
  )

  const newGame = useCallback((confirmIfNeeded = true) => {
    const midGame = state.status === 'playing' && state.moveCount > 0
    if (confirmIfNeeded && midGame) {
      const ok = window.confirm('对局进行中，确定要新开一局吗？')
      if (!ok) return
    }
    setState(createInitialState())
    setSelected(null)
  }, [state.moveCount, state.status])

  return {
    state,
    selected,
    legalTargets,
    selectOrMove,
    clearSelection,
    newGame,
  }
}
